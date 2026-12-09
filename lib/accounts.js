const crypto=require('node:crypto'),L=require('./league'),R=L.redis,F=require('./fan');
const P='wemby:accounts:v1:',hex=n=>crypto.randomBytes(n).toString('hex'),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function cookie(req,name){return String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''}
function set(res,name,value,age){const old=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...(Array.isArray(old)?old:[old]),name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age])}
function config(){const {GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret,ACCOUNT_ENCRYPTION_KEY:key,ACCOUNT_ORIGIN:origin}=process.env;if(!id||!secret||!valid(key)||!origin)return null;try{const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)return null;return {id,secret,key:Buffer.from(key,'hex'),origin,redirect:origin+'/api/account/callback'}}catch{return null}}
function seal(value,key){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv),out=Buffer.concat([c.update(value,'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),out]).toString('base64url')}
function open(value,key){const b=Buffer.from(value,'base64url'),d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8')}
function redirect(res,path){res.statusCode=303;res.setHeader('Location',path);res.end()}
async function session(req){const t=cookie(req,'wemby_account');if(!valid(t))return null;const raw=await R(['GET',P+'session:'+hash(t)]);if(!raw)return null;const s=JSON.parse(raw);return s.fan===L.id(F.token(req)||'')?s:null}
const bind="local existing=redis.call('GET',KEYS[1]); if existing then return existing end; local owner=redis.call('GET',KEYS[2]); if owner and owner~=ARGV[1] then return '' end; redis.call('SET',KEYS[1],ARGV[2]); redis.call('SET',KEYS[2],ARGV[1]); return ARGV[2]";
module.exports=async(req,res,send,mode)=>{
 res.setHeader('Cache-Control','private, no-store');
 const c=config(),method=req.method,host='https://'+req.headers.host;
 if(mode==='account-status'&&method==='GET'){const f=F.ensure(req,res);const s=await session(req);return send(200,{available:!!c&&host===c.origin,signedIn:!!s,name:f.name})}
 if(!c||host!==c.origin)return send(503,{error:'Account sign-in is not configured on this deployment.'});
 if(mode==='account-callback'&&method==='GET'){
  const u=new URL(req.url,c.origin),state=u.searchParams.get('state')||'',code=u.searchParams.get('code')||'';
  if(!valid(state)||state!==cookie(req,'wemby_oauth')||!code||code.length>2048)return redirect(res,'/account?result=cancelled');
  set(res,'wemby_oauth','',0);
  const raw=await R(['GETDEL',P+'oauth:'+hash(state)]);if(!raw)return redirect(res,'/account?result=expired');
  const flow=JSON.parse(raw);if(!valid(flow.fan)||F.token(req)!==flow.fan)return redirect(res,'/account?result=expired');
  try{
   const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:c.id,client_secret:c.secret,code,code_verifier:flow.verifier,redirect_uri:c.redirect,grant_type:'authorization_code'}),signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw Error('Token exchange failed');const t=await response.json();if(typeof t.access_token!=='string')throw Error('Missing access token');
   const user=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+t.access_token},signal:AbortSignal.timeout(8000)});if(!user.ok)throw Error('Identity unavailable');const profile=await user.json();if(typeof profile.sub!=='string'||!profile.sub||profile.sub.length>255)throw Error('Invalid identity');
   const subject=hash('google:'+profile.sub),fan=flow.fan,owner=await R(['GET',P+'owner:'+L.id(fan)]);
   if(owner&&owner!==subject)return redirect(res,'/account?result=conflict');
   const encrypted=await R(['EVAL',bind,2,P+'google:'+subject,P+'owner:'+L.id(fan),subject,seal(fan,c.key)]);
   if(!encrypted)return redirect(res,'/account?result=conflict');
   const linked=open(encrypted,c.key);if(!valid(linked))throw Error('Account identity invalid');
   const existing=cookie(req,'wemby_account');if(valid(existing))await R(['DEL',P+'session:'+hash(existing)]);
   const sid=hex(32),restore=linked!==fan&&!owner?seal(fan,c.key):null;
   await R(['SET',P+'session:'+hash(sid),JSON.stringify({fan:L.id(linked),subject,restore}),'EX',2592000]);
   set(res,'wemby_fan',linked,31536000);set(res,'wemby_account',sid,2592000);
   return redirect(res,'/account?result='+(restore?'switched':'success'));
  }catch{return redirect(res,'/account?result=error')}
 }
 if(method!=='POST'||req.headers.origin!==c.origin||String(req.headers['content-type']||'').split(';')[0]!=='application/json')return send(403,{error:'Request not permitted'});
 if(mode==='account-start'){
  if(await session(req))return send(409,{error:'Sign out before switching accounts.'});
  const f=F.ensure(req,res),rate=P+'rate:'+f.id;const n=await R(['EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n",1,rate]);if(n>10)return send(429,{error:'Too many sign-in attempts.'});
  const state=hex(32),verifier=crypto.randomBytes(48).toString('base64url');
  await R(['SET',P+'oauth:'+hash(state),JSON.stringify({fan:f.token,verifier}),'EX',600]);set(res,'wemby_oauth',state,600);
  const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');url.search=new URLSearchParams({client_id:c.id,redirect_uri:c.redirect,response_type:'code',scope:'openid',state,code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',prompt:'select_account'}).toString();return send(200,{url:url.href});
 }
 if(mode==='account-logout'){const s=await session(req),sid=cookie(req,'wemby_account');if(valid(sid))await R(['DEL',P+'session:'+hash(sid)]);let guest='';if(s?.restore)try{guest=open(s.restore,c.key)}catch{}set(res,'wemby_account','',0);set(res,'wemby_fan',valid(guest)?guest:hex(32),31536000);return send(200,{ok:true})}
 return send(404,{error:'Unknown account action'});
};
