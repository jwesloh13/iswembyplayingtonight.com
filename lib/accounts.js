const crypto=require('node:crypto'),L=require('./league'),R=L.redis,F=require('./fan');
const P='wemby:accounts:v2:',hex=n=>crypto.randomBytes(n).toString('hex'),hash=x=>crypto.createHash('sha256').update(x).digest('hex'),valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const mac=(key,x)=>crypto.createHmac('sha256',key).update(x).digest('hex');
function cookie(req,name){return String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''}
function set(res,name,value,age){const old=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...(Array.isArray(old)?old:[old]),name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age])}
function config(){const {SMTP_PASSWORD:password,ACCOUNT_FROM_EMAIL:from,ACCOUNT_ENCRYPTION_KEY:key,ACCOUNT_ORIGIN:origin}=process.env;if(!password||!from||!valid(key)||!origin)return null;try{const u=new URL(origin==='preview'?'https://'+process.env.VERCEL_URL:origin);if(u.protocol!=='https:'||(origin!=='preview'&&u.origin!==origin))return null;return {password,from,key:Buffer.from(key,'hex'),origin:u.origin}}catch{return null}}
function seal(value,key){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv),out=Buffer.concat([c.update(value,'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),out]).toString('base64url')}
function open(value,key){const b=Buffer.from(value,'base64url'),d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8')}
async function session(req){const t=cookie(req,'wemby_account');if(!valid(t))return null;const raw=await R(['GET',P+'session:'+hash(t)]);if(!raw)return null;const s=JSON.parse(raw);return s.fan===L.id(F.token(req)||'')?s:null}
async function limit(key,ttl,max){return Number(await R(['EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",1,key,ttl]))<=max}
const bind="local owner=redis.call('GET',KEYS[2]); if owner and owner~=ARGV[1] then return '' end; local existing=redis.call('GET',KEYS[1]); if existing then return existing end; redis.call('SET',KEYS[1],ARGV[2]); redis.call('SET',KEYS[2],ARGV[1]); return ARGV[2]";
const check="local raw=redis.call('GET',KEYS[1]); if not raw then return 0 end; local v=cjson.decode(raw); if v.fan~=ARGV[1] then return 0 end; if v.digest==ARGV[2] then redis.call('DEL',KEYS[1]); return 1 end; v.attempts=v.attempts+1; if v.attempts>=5 then redis.call('DEL',KEYS[1]); else redis.call('SET',KEYS[1],cjson.encode(v),'KEEPTTL'); end; return 0";
module.exports=async(req,res,send,mode)=>{
 res.setHeader('Cache-Control','private, no-store');const c=config(),host='https://'+req.headers.host;
 if(mode==='account-status'&&req.method==='GET'){const f=F.ensure(req,res);const s=await session(req);return send(200,{available:!!c&&host===c.origin,signedIn:!!s,name:f.name})}
 if(!c||host!==c.origin)return send(503,{error:'Email sign-in is not configured on this deployment.'});
 if(req.method!=='POST'||req.headers.origin!==c.origin||String(req.headers['content-type']||'').split(';')[0]!=='application/json')return send(403,{error:'Request not permitted'});
 let b=req.body||{};if(typeof b==='string'){if(b.length>2048)return send(400,{error:'Invalid request'});try{b=JSON.parse(b)}catch{return send(400,{error:'Invalid request'})}}
 if(mode==='account-logout'){const s=await session(req),sid=cookie(req,'wemby_account');if(valid(sid))await R(['DEL',P+'session:'+hash(sid)]);let guest='';if(s?.restore)try{guest=open(s.restore,c.key)}catch{}set(res,'wemby_account','',0);set(res,'wemby_fan',valid(guest)?guest:hex(32),31536000);return send(200,{ok:true})}
 if(await session(req))return send(409,{error:'Sign out before switching accounts.'});
 const email=typeof b?.email==='string'?b.email.trim().toLowerCase():'';if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400,{error:'Enter a valid email address.'});
 const f=F.ensure(req,res),subject=mac(c.key,'email:'+email),ip=mac(c.key,'ip:'+String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0]),key=P+'otp:'+subject;
 if(mode==='account-start'){
  if(!await limit(P+'send-ip:'+ip,3600,12)||!await limit(P+'send-email:'+subject,3600,5)||!await limit(P+'send-global',86400,80))return send(429,{error:'Too many code requests. Try again later.'});
  if(await R(['SET',P+'cooldown:'+subject,'1','NX','EX',60])!=='OK')return send(429,{error:'Wait 60 seconds before requesting another code.'});
  const code=String(crypto.randomInt(0,1000000)).padStart(6,'0'),digest=mac(c.key,subject+':'+code);
  await R(['SET',key,JSON.stringify({fan:f.id,digest,attempts:0}),'EX',600]);
  try{const transport=require('nodemailer').createTransport({host:'netsol-smtp-oxcs.hostingplatform.com',port:587,secure:false,requireTLS:true,auth:{user:'contact@iswembyplayingtonight.com',pass:c.password},connectionTimeout:7000,greetingTimeout:7000,socketTimeout:10000});try{await transport.sendMail({from:c.from,to:email,subject:'Your Wemby Club login code',text:'Your Wemby Club login code is '+code+'. It expires in 10 minutes. If you did not request this code, ignore this email.'});}finally{transport.close();}}catch(e){console.warn('Wemby SMTP delivery failed',JSON.stringify({code:String(e?.code||'UNKNOWN').slice(0,40),responseCode:Number(e?.responseCode)||null,command:String(e?.command||'').slice(0,40)}));await R(['DEL',key,P+'cooldown:'+subject]);return send(503,{error:'Unable to send a code right now. Email delivery failed; no resend cooldown applied.'})}return send(200,{ok:true});
 }
 if(mode==='account-verify'){
  if(typeof b.code!=='string'||!/^\d{6}$/.test(b.code))return send(400,{error:'Enter the six-digit code.'});
  if(!await limit(P+'verify-ip:'+ip,600,30)||!await limit(P+'verify-email:'+subject,600,15))return send(429,{error:'Too many attempts. Try again later.'});
  if(Number(await R(['EVAL',check,1,key,f.id,mac(c.key,subject+':'+b.code)]))!==1)return send(400,{error:'Invalid or expired code. Request a new one if needed.'});
  const encrypted=await R(['EVAL',bind,2,P+'email:'+subject,P+'owner:'+f.id,subject,seal(f.token,c.key)]);
  if(!encrypted)return send(409,{error:'This browser identity belongs to another account. Sign out first.'});
  const linked=open(encrypted,c.key);if(!valid(linked))throw Error('Account identity invalid');
  const sid=hex(32),restore=linked!==f.token?seal(f.token,c.key):null;
  await R(['SET',P+'session:'+hash(sid),JSON.stringify({fan:L.id(linked),subject,restore}),'EX',2592000]);
  set(res,'wemby_fan',linked,2592000);set(res,'wemby_account',sid,2592000);return send(200,{ok:true,switched:!!restore});
 }
 return send(404,{error:'Unknown account action'});
};
