import {build} from 'esbuild';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {createRequire} from 'node:module';
const localFiles={name:'portable-local-files',setup(b){b.onResolve({filter:/.*/},async a=>{let p;if(a.kind==='entry-point')p=a.path;else if(a.path.endsWith('.css'))return {path:a.path,namespace:'empty'};else if(a.path.startsWith('.')){p=path.resolve(path.dirname(a.importer),a.path);for(const ext of ['','.ts','.tsx','.js','.json']){try{if((await fs.stat(p+ext)).isFile()){p+=ext;break}}catch{}}}else p=createRequire(a.importer).resolve(a.path);return {path:p,namespace:'local'}});b.onLoad({filter:/.*/,namespace:'empty'},()=>({contents:'',loader:'js'}));b.onLoad({filter:/.*/,namespace:'local'},async a=>({contents:await fs.readFile(a.path,'utf8'),loader:a.path.endsWith('.tsx')?'tsx':a.path.endsWith('.ts')?'ts':a.path.endsWith('.json')?'json':'js'}))}};
const pagesMode=process.argv.includes('--pages');
const pagesBase=pagesMode?'/fb-primary-school':'';
const common={plugins:[localFiles],tsconfigRaw:{compilerOptions:{jsx:'react-jsx'}},bundle:true,write:false,minify:true};
await fs.mkdir('dist/server',{recursive:true});
await fs.mkdir('dist/.openai',{recursive:true});
execFileSync(process.execPath,['node_modules/@tailwindcss/cli/dist/index.mjs','-i','src/style.css','-o','dist/style.css','--minify'],{stdio:'inherit'});
const app=await build({...common,entryPoints:[path.resolve('src/App.tsx')],format:'iife',define:{'process.env.NODE_ENV':'"production"',__PAGES_BASE__:JSON.stringify(pagesBase)}});
const css=await fs.readFile('dist/style.css','utf8');
const html=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#563923"><title>FB Primary School | Grade 1–7 · Mutare</title><meta name="description" content="Welcome to FB Primary School in Mutare, Zimbabwe. A strong foundation for Grade 1–7 learners. Explore our school and enquire about admissions."><link rel="preconnect" href="https://images.unsplash.com"><style>${css}</style></head><body><div id="root"></div><noscript>Please enable JavaScript to explore FB Primary School’s Grade 1–7 website. Official school contact details are awaiting confirmation.</noscript><script>${app.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`;
if(pagesMode){
 const output='dist/pages';
 await fs.mkdir(output,{recursive:true});
 for(const route of ['', 'about','academics','admissions','our-school','news','gallery','contact','privacy','terms']){await fs.mkdir(path.join(output,route),{recursive:true});await fs.writeFile(path.join(output,route,'index.html'),html)} 
 await fs.writeFile(output+'/404.html',html);
 await fs.writeFile(output+'/.nojekyll','');
 console.log('Built public GitHub Pages website.');
}else{
const worker=await build({...common,entryPoints:[path.resolve('src/worker.ts')],format:'esm',platform:'browser',target:'es2022',define:{SITE_HTML:JSON.stringify(html)}});
await fs.writeFile('dist/server/index.js',worker.outputFiles[0].text);
await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built self-contained Worker with React UI and secure enquiry endpoint.');

}
