const C=require('node:crypto'),L=require('./league'),R=L.redis,F=require('./fan'),{promisify}=require('node:util'),derive=promisify(C.scrypt);
const P='wemby:password:v1:',random=()=>C.randomBytes(32).toString('hex'),valid=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
const cookie=(req,n)=>String(req.headers.cookie||'').match(new RegExp('(?:^|;\\s*)'+n+'=([a-f0-9]{64})(?:;|$)'))?.[1]||'';
function set(res,n,v,age){const old=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...(Array.isArray(old)?old:[old]),n+'='+v+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age]);}
async function limit(k,n){return Number(await R(['EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],900) end; return n",1,P+k]))<=n;}
async function session(req){const t=cookie(req,'wemby_account');if(!t)return null;const raw=await R(['GET',P+'session:'+L.id(t)]);if(!raw)return null;const v=JSON.parse(raw);return v.fan===L.id(F.token(req))?v:null;}
async function hash(p,s){return (await derive(p,Buffer.from(s,'hex'),64,{N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex');}
const register="if redis.call('EXISTS',KEYS[1])==1 then return 0 end; if redis.call('EXISTS',KEYS[2])==1 then return -1 end; redis.call('SET',KEYS[1],ARGV[1]); redis.call('SET',KEYS[2],ARGV[2]); return 1";
module.exports=async(req,res,send,mode)=>{
res.setHeader('Cache-Control','private, no-store');
const f=F.ensure(req,res),current=await session(req);
if(mode==='account-status'&&req.method==='GET')return send(200,{available:true,signedIn:!!current,name:current?.username||f.name});
const host=String(req.headers.host||''),origin='https://'+host;
if(req.method!=='POST'||req.headers.origin!==origin||!(host==='iswembyplayingtonight.com'||host==='www.iswembyplayingtonight.com'||host===process.env.VERCEL_URL)||String(req.headers['content-type']||'').split(';')[0]!=='application/json')return send(403,{error:'Request not permitted'});
if(mode==='account-logout'){const t=cookie(req,'wemby_account');if(t)await R(['DEL',P+'session:'+L.id(t)]);set(res,'wemby_account','',0);set(res,'wemby_fan',valid(current?.restore)?current.restore:random(),31536000);return send(200,{ok:true});}
if(current)return send(409,{error:'Sign out first.'});
let b=req.body||{};if(typeof b==='string'){if(b.length>2048)return send(400,{error:'Invalid request'});try{b=JSON.parse(b)}catch{return send(400,{error:'Invalid request'});}}
const username=typeof b?.username==='string'?b.username.trim():'',u=username.toLowerCase(),p=b?.password;
if(!/^[a-z][a-z0-9_]{2,19}$/.test(u)||typeof p!=='string'||p.length<10||Buffer.byteLength(p)>256)return send(400,{error:'Use a 3–20 character username and a password of at least 10 characters.'});
const ip=L.id(String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0]);
if(!await limit('ip:'+ip,20)||!await limit('user:'+u,10))return send(429,{error:'Too many attempts. Try again in 15 minutes.'});
let linked,display=username;
if(mode==='account-register'){
const err=L.nameError(username);if(err)return send(400,{error:err});
const salt=random(),digest=await hash(p,salt),record=JSON.stringify({salt,digest,token:f.token,username});
const ok=Number(await R(['EVAL',register,2,P+'user:'+u,P+'owner:'+f.id,record,u]));
if(ok!==1)return send(409,{error:ok===-1?'This fan identity is already registered. Sign in instead.':'Username unavailable.'});linked=f.token;
}else if(mode==='account-login'){
const raw=await R(['GET',P+'user:'+u]),v=raw?JSON.parse(raw):null;
const digest=await hash(p,v?.salt||'0'.repeat(64));
if(!v||!C.timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(v.digest,'hex')))return send(401,{error:'Incorrect username or password.'});
linked=v.token;display=v.username;
}else return send(404,{error:'Unknown action'});
if(!valid(linked))throw Error('Invalid account identity');
const sid=random();await R(['SET',P+'session:'+L.id(sid),JSON.stringify({fan:L.id(linked),username:display,restore:linked!==f.token?f.token:null}),'EX',2592000]);
set(res,'wemby_fan',linked,2592000);set(res,'wemby_account',sid,2592000);return send(200,{ok:true});
};