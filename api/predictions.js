const league=require('../lib/league');
const crypto=require('node:crypto');const {automatic}=require('../lib/automatic');
const fields={PTS:150,REB:70,AST:50,BLK:40,STL:40};
async function redis(command){if(!process.env.UPSTASH_REDIS_REST_URL||!process.env.UPSTASH_REDIS_REST_TOKEN)throw Error('Storage unavailable');const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('Storage unavailable');const j=await r.json();if(j.error)throw Error('Storage unavailable');return j.result;}
function cookie(req){return String(req.headers.cookie||'').match(/(?:^|;\s*)wemby_guess=([a-f0-9]{64})(?:;|$)/)?.[1]||'';}
function identity(token){return crypto.createHash('sha256').update(token).digest('hex');}
function sameOrigin(req){try{const u=new URL(req.headers.origin);return u.origin===req.headers.origin&&u.host===req.headers.host&&(!process.env.VERCEL||u.protocol==='https:')&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin')&&String(req.headers['content-type']||'').split(';')[0].trim()==='application/json';}catch{return false;}}
async function readBody(req){let b=req.body;if(b===undefined){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>2048)throw Error();}b=raw;}if(typeof b==='string'){if(b.length>2048)throw Error();b=JSON.parse(b);}return b;}
module.exports=async(req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store');const send=(code,data)=>{res.statusCode=code;res.end(JSON.stringify(data));};
 if(!['GET','POST'].includes(req.method))return send(405,{error:'Method not allowed'});
 if(req.method==='POST'&&!sameOrigin(req))return send(403,{error:'Request not permitted'});
 try{
 const status=await require('../lib/status').read(),game=status.game||(status.source==='manual'&&!['off','no'].includes(status.status)?(await automatic(new Date(),redis)).game:null);
 if(['off','no'].includes(status.status)||!game||!/^[0-9]+$/.test(String(game.id))||!Number.isFinite(Date.parse(game.date)))return send(req.method==='GET'?200:409,{game:null,open:false,error:status.reason||'No confirmed game today.'});
 const cutoff=Date.parse(game.date)-900000,open=game.state==='pre'&&!['off','no'].includes(status.status)&&Date.now()<cutoff;
 const info={game:{id:String(game.id),opponent:game.opponent,date:game.date},cutoff:new Date(cutoff).toISOString(),open,serverTime:Date.now()};
 let token=cookie(req);
 const key='wemby:predictions:v1:'+game.id;
 if(req.method==='GET'){const saved=token?await redis(['HGET',key,identity(token)]):null;return send(200,{...info,entry:saved?JSON.parse(saved).stats:null,username:saved?JSON.parse(saved).username||null:null,profile:token?await redis(['HGET','wemby:league:names',identity(token)]):null});}
 if(!open)return send(409,{error:'Predictions are closed.'});
 let data;try{data=await readBody(req);}catch{return send(400,{error:'Invalid prediction.'});}
 if(String(data?.gameId)!==String(game.id)||!data?.stats||Object.keys(data.stats).length!==5||Object.entries(fields).some(([k,max])=>!Number.isInteger(data.stats[k])||data.stats[k]<0||data.stats[k]>max))return send(400,{error:'Enter a valid whole number for each stat.'});
 const existingName=token?await redis(['HGET','wemby:league:names',identity(token)]):null;const nameError=existingName===data.username&&existingName?null:league.nameError(data.username);if(nameError)return send(400,{error:nameError});if(!token)token=crypto.randomBytes(32).toString('hex');
 const stats=Object.fromEntries(Object.keys(fields).map(k=>[k,data.stats[k]]));
 // Redis server time enforces the deadline atomically, including concurrent requests.
 const lua="local t=redis.call('TIME'); local now=tonumber(t[1])*1000+math.floor(tonumber(t[2])/1000); if now>=tonumber(ARGV[1]) then return 0 end; local old=redis.call('HGET',KEYS[2],ARGV[2]); if old and old~=ARGV[4] then return -2 end; if redis.call('EXISTS',KEYS[6])==0 then local entries=redis.call('HGETALL',KEYS[3]); for i=1,#entries,2 do redis.call('HSETNX',KEYS[5],string.lower(entries[i]),entries[i+1]); end; redis.call('SET',KEYS[6],'1'); end; local normalized=string.lower(ARGV[4]); local owner=redis.call('HGET',KEYS[5],normalized); if not old and owner and owner~=ARGV[2] then return -1 end; redis.call('HSETNX',KEYS[5],normalized,ARGV[2]); redis.call('HSET',KEYS[2],ARGV[2],ARGV[4]); redis.call('HSET',KEYS[3],ARGV[4],ARGV[2]); redis.call('HSET',KEYS[1],ARGV[2],ARGV[3]); redis.call('EXPIRE',KEYS[1],31536000); redis.call('ZADD',KEYS[4],ARGV[5],ARGV[6]); return 1";
 const saved=await redis(['EVAL',lua,6,key,'wemby:league:names','wemby:league:owners','wemby:league:pending','wemby:league:owners:lower','wemby:league:owners:lower:ready',String(cutoff),identity(token),JSON.stringify({stats,username:data.username,submittedAt:new Date().toISOString()}),data.username,String(Date.parse(game.date)),String(game.id)]);
 if(Number(saved)===-1)return send(409,{error:'Username taken. Choose another number or name.'});if(Number(saved)===-2)return send(400,{error:'Use your existing username.'});if(Number(saved)!==1)return send(409,{error:'Predictions are closed.'});
 res.setHeader('Set-Cookie','wemby_guess='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000'+(process.env.VERCEL?'; Secure':''));
 return send(200,{...info,entry:stats,username:data.username,profile:data.username});
 }catch{return send(503,{error:'Predictions temporarily unavailable.'});}
};
