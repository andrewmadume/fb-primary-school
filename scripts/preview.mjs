import {createServer} from 'node:http';
import fs from 'node:fs/promises';
const {default:worker}=await import('../dist/server/index.js?time='+Date.now());
const server=createServer(async(req,res)=>{try{const body=[];for await(const chunk of req)body.push(chunk);const request=new Request(`http://${req.headers.host}${req.url}`,{method:req.method,headers:req.headers,...(req.method!=='GET'&&req.method!=='HEAD'?{body:Buffer.concat(body),duplex:'half'}:{})});const response=await worker.fetch(request,{});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch{res.writeHead(500);res.end('Preview error')}});server.listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));
