import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist/pages');
createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/fb-primary-school/')){res.writeHead(302,{Location:'/fb-primary-school/'});res.end();return}const route=decodeURIComponent(url.pathname.slice('/fb-primary-school/'.length));const file=path.resolve(root,route,route.endsWith('.html')?'':'index.html');if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{const body=await fs.readFile(file);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(body)}catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await fs.readFile(path.join(root,'404.html')))}}).listen(4174,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4174/fb-primary-school/'));
