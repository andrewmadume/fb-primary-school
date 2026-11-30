import {school} from './config';
import {validate,fields} from './contact';
type Env={SCHOOL_EMAIL?:string;RESEND_API_KEY?:string;EMAIL_FROM?:string;TURNSTILE_SECRET_KEY?:string;TURNSTILE_SITE_KEY?:string};
declare const SITE_HTML:string;
function json(message:string,status=200){return Response.json({message},{status,headers:{'Cache-Control':'no-store'}})}
export async function contact(request:Request,env:Env):Promise<Response>{
 if(request.method!=='POST')return json('Method not allowed.',405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return json('This request could not be verified.',403);
 if(!request.headers.get('Content-Type')?.includes('application/json'))return json('JSON content is required.',415);
 if(Number(request.headers.get('Content-Length')||0)>20000)return json('Your enquiry is too large.',413);
 let data:Record<string,unknown>;try{const body=await request.text();if(body.length>20000)return json('Your enquiry is too large.',413);data=JSON.parse(body);if(!data||typeof data!=='object'||Array.isArray(data))throw Error()}catch{return json('Invalid enquiry format.',400)}
 if(data.website)return json('Unable to process this enquiry.',400);
 const error=validate(data);if(error)return json(error,400);
 const email=env.SCHOOL_EMAIL||school.email;
 if(email==='EMAIL_TO_BE_PROVIDED'||!env.RESEND_API_KEY||!env.EMAIL_FROM||!env.TURNSTILE_SECRET_KEY||!env.TURNSTILE_SITE_KEY)return json('Email enquiries are not available yet. The school’s official address, delivery service and spam protection must be configured. Your enquiry has not been sent.',503);
 if(typeof data.started!=='number'||Date.now()-data.started<3000||typeof data.token!=='string'||!data.token)return json('Please complete the security check and try again.',400);
 try{
  const challenge=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:data.token}),signal:AbortSignal.timeout(10000)});
  const result=await challenge.json() as {success:boolean;hostname:string};if(!result.success||result.hostname!==new URL(request.url).hostname)return json('Security check failed. Please try again.',400);
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],reply_to:data.email,subject:`School enquiry: ${String(data.subject).replace(/[\r\n]/g,' ')}`,text:fields.map(k=>`${k.toUpperCase()}: ${data[k]}`).join('\n\n')}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)return json('The email service could not accept your enquiry. It has not been confirmed as sent. Please try again later.',502);
  const accepted=await response.json() as {id?:string};if(!accepted.id)return json('The email service did not confirm acceptance. Please try again later.',502);
  return json('Your enquiry was accepted by the email service for delivery to the school. Thank you.');
 }catch{return json('Unable to confirm email delivery. Please try again later.',502)}
}
export default {async fetch(request:Request,env:Env){const url=new URL(request.url);if(url.pathname==='/api/contact')return contact(request,env);if(url.pathname==='/api/config')return Response.json({turnstileSiteKey:env.TURNSTILE_SITE_KEY||''},{headers:{'Cache-Control':'no-store'}});if(url.pathname.startsWith('/api/'))return json('Not found.',404);const known=['/','/about','/academics','/admissions','/our-school','/news','/gallery','/contact','/privacy','/terms'];const path=url.pathname.replace(/\/$/,'')||'/';return new Response(request.method==='HEAD'?null:SITE_HTML,{status:known.includes(path)?200:404,headers:{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://images.unsplash.com; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; object-src 'none'"}})}};
