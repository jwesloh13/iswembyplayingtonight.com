const security=require('./security');
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const choices=['yes','no','off','questionable'];
const file=path.join(process.cwd(),'.status.json');
const key='wemby:status';
async function redis(command){const r=await fetch(process.env.KV_REST_API_URL,{method:'POST',headers:{Authorization:`Bearer ${process.env.KV_REST_API_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify(command)});if(!r.ok)throw Error('Storage unavailable');const j=await r.json();if(j.error)throw Error('Storage unavailable');return j.result;}
function remote(){if(process.env.KV_REST_API_URL&&process.env.KV_REST_API_TOKEN)return true;if(process.env.VERCEL)throw Error('Configure durable Redis storage');return false;}
async function read(){let raw;if(remote())raw=await redis(['GET',key]);else {try{raw=await fs.readFile(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;}}return raw?JSON.parse(raw):{status:null,updatedAt:null};}
async function write(status){const data={status,updatedAt:new Date().toISOString()};if(remote())await redis(['SET',key,JSON.stringify(data)]);else {const temp=file+'.'+crypto.randomUUID();await fs.writeFile(temp,JSON.stringify(data));await fs.rename(temp,file);}return data;}
module.exports=async function handler(req,res){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');const send=(code,data)=>{res.statusCode=code;res.end(JSON.stringify(data));};try{if(req.method==='GET')return send(200,{...await read(),contactEmail:process.env.CONTACT_EMAIL||null});if(req.method!=='POST')return send(405,{error:'Method not allowed'});if(!await security.guard(req,res))return;let body=req.body;if(body===undefined){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096)return send(413,{error:'Request too large'});}body=raw;}if(typeof body==='string'){try{body=JSON.parse(body)}catch{return send(400,{error:'Invalid JSON'});}}if(!choices.includes(body?.status))return send(400,{error:'Invalid status'});const saved=await write(body.status);security.audit(req,'admin_status_updated');await notifyIndexNow();return send(200,saved);}catch(e){return send(503,{error:'Status storage unavailable. Check server configuration.'});}};

module.exports.read=read;
async function notifyIndexNow(){if(!process.env.VERCEL||process.env.VERCEL_ENV!=='production')return;try{const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:'iswembyplayingtonight.com',key:'b8217d2247f876ca46222acf765177e733',keyLocation:'https://iswembyplayingtonight.com/b8217d2247f876ca46222acf765177e733.txt',urlList:['https://iswembyplayingtonight.com/']}),signal:AbortSignal.timeout(2500)});if(!r.ok)console.warn('IndexNow submission returned',r.status);}catch{console.warn('IndexNow notification unavailable');}}
