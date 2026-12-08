const P='wemby:wrapped:analytics:2026:';
module.exports=async(req,res,send)=>{
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||String(req.headers['content-type']||'').split(';')[0]!=='application/json')return send(403,{error:'Request not permitted'});
 let b=req.body;if(typeof b==='string')b=JSON.parse(b);b=b||{};
 const R=require('./league').redis;
 if(b.action==='report'){
  if(!await require('./security').guard(req,res))return;
  const keys=['viewers','finishers','allSlides','sessions','shares','exports','views','firstSlides'];
  const raw=await Promise.all(keys.map(k=>R([['shares','exports','views'].includes(k)?'HGETALL':'SCARD',P+k])));
  const map=a=>Object.fromEntries(Array.from({length:(a||[]).length/2},(_,i)=>[a[i*2],Number(a[i*2+1])]));
  const [viewers,finishers,allSlides,sessions,shares,exports,views,firstSlides]=raw;
  const slides=await Promise.all(Array.from({length:26},(_,i)=>R(['SCARD',P+'slide:'+(i+1)])));
  return send(200,{viewers,finishers,allSlides,sessions,slides,shares:map(shares),exports:map(exports),views:map(views),firstSlides});
 }
 const n=Number(b.slide),event=b.action;
 if(!['view','share','export'].includes(event)||!Number.isInteger(n)||n<1||n>26||typeof b.session!=='string'||!/^[a-f0-9-]{36}$/.test(b.session))return send(400,{error:'Invalid event'});
 const fan=require('./fan').ensure(req,res),id=fan.id;
 const script="local rate=redis.call('INCR',KEYS[1]); if rate==1 then redis.call('EXPIRE',KEYS[1],60) end; if rate>120 then return 0 end; if ARGV[1]=='view' then redis.call('SADD',KEYS[2],ARGV[2]); redis.call('SADD',KEYS[3],ARGV[3]); redis.call('SADD',KEYS[4],ARGV[2]); redis.call('HINCRBY',KEYS[5],ARGV[4],1); redis.call('SADD',KEYS[6],ARGV[4]); redis.call('EXPIRE',KEYS[6],7776000); if ARGV[4]=='26' then redis.call('SADD',KEYS[7],ARGV[2]) end; if redis.call('SCARD',KEYS[6])==26 then redis.call('SADD',KEYS[8],ARGV[2]) end; if ARGV[4]=='1' then redis.call('SADD',KEYS[9],ARGV[2]) end; else redis.call('HINCRBY',KEYS[10],ARGV[4],1) end; return 1";
 const keys=[P+'rate:'+id,P+'viewers',P+'sessions',P+'slide:'+n,P+'views',P+'seen:'+id,P+'finishers',P+'allSlides',P+'firstSlides',P+(event==='share'?'shares':'exports')];
 await R(['EVAL',script,keys.length,...keys,event,id,id+':'+b.session,String(n)]);return send(200,{ok:true});
};