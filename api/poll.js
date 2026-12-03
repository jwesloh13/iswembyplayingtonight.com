const crypto=require('node:crypto'),{redis:R}=require('../lib/league');
const key='wemby:poll:mvp:2026-27',options=['yes','maybe','no'];
const lua="if redis.call('HSETNX',KEYS[1],ARGV[1],ARGV[2])==1 then redis.call('HINCRBY',KEYS[2],ARGV[2],1) end; return redis.call('HGET',KEYS[1],ARGV[1])";
module.exports=async(req,res)=>{
res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('CDN-Cache-Control','no-store');res.setHeader('Vercel-CDN-Cache-Control','no-store');res.setHeader('Vary','Cookie');
const send=(code,data)=>{res.statusCode=code;res.end(JSON.stringify(data));};
if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
let token=String(req.headers.cookie||'').match(/(?:^|;\s*)wemby_poll=([a-f0-9]{64})(?:;|$)/)?.[1];
try{
if(req.method==='POST'){if(req.headers.origin!=='https://'+req.headers.host||String(req.headers['content-type']||'').split(';')[0]!=='application/json')return send(403,{error:'Request not permitted'});let body=req.body;if(typeof body==='string')body=JSON.parse(body);if(!options.includes(body?.vote))return send(400,{error:'Invalid vote'});}
if(!token&&req.method==='POST'){token=crypto.randomBytes(32).toString('hex');res.setHeader('Set-Cookie','wemby_poll='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000');}
const id=token?crypto.createHash('sha256').update(token).digest('hex'):null;
let vote;if(req.method==='POST'){let body=req.body;if(typeof body==='string')body=JSON.parse(body);vote=await R(['EVAL',lua,2,key+':voters',key+':counts',id,body.vote]);}else vote=id?await R(['HGET',key+':voters',id]):null;
if(!options.includes(vote))vote=null;
const counts=await R(['HMGET',key+':counts',...options]);const results=Object.fromEntries(options.map((k,i)=>[k,Number(counts[i]||0)]));return send(200,{vote,results,total:Object.values(results).reduce((a,b)=>a+b,0)});
}catch{return send(503,{error:'Poll temporarily unavailable'});}
};
