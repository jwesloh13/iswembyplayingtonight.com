const L=require('../lib/league'),R=L.redis;
const espn='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=';
const settleScript="if redis.call('SADD',KEYS[1],ARGV[1])==0 then return 0 end; redis.call('ZADD',KEYS[2],ARGV[2],ARGV[1]); redis.call('ZINCRBY',KEYS[3],ARGV[2],ARGV[1]); redis.call('HINCRBY',KEYS[4],ARGV[1],1); redis.call('HINCRBY',KEYS[5],ARGV[1],ARGV[3]); redis.call('HSET',KEYS[6],ARGV[4],ARGV[5]); return 1";
async function finish(gameId){
 const lock='wemby:league:lock:'+gameId; if(await R(['SET',lock,'1','NX','EX',120])!=='OK')return;
 try{
 let d,comp,actual=null,voided=false;
 if(/^00\d{8}$/.test(gameId)){
 try{const r=await fetch('https://cdn.nba.com/static/json/liveData/boxscore/boxscore_'+gameId+'.json',{signal:AbortSignal.timeout(4500)});if(r.ok){const g=(await r.json()).game;if(Number(g?.gameStatus)===3){comp={date:g.gameTimeUTC||g.gameEt};const p=[...(g.homeTeam?.players||[]),...(g.awayTeam?.players||[])].find(p=>Number(p.personId)===1641705);if(p&&String(p.played)==='0')voided=true;else if(p){const t=p.statistics||{},a={PTS:t.points,REB:t.reboundsTotal,AST:t.assists,BLK:t.blocks,STL:t.steals};if(L.fields.every(k=>Number.isInteger(a[k])))actual=a;}}}}catch{}
 d={};
 if(!actual&&!voided){
 const aliases={'0022600339':{espnId:'401910088',date:'2026-12-03T01:00:00Z',opponent:'TOR'}};
 let alias=aliases[gameId];if(!alias){try{const m=JSON.parse(await R(['GET','wemby:bingo:espn-map:'+gameId])||'null');if(m)alias={espnId:m.id,date:m.date,opponent:m.opponent};}catch{}}if(!alias)return;
 const r=await fetch(espn+alias.espnId,{signal:AbortSignal.timeout(4500)});if(!r.ok)return;d=await r.json();comp=d.header?.competitions?.[0];
 if(!comp?.status?.type?.completed||comp.status.type.state!=='post'||Math.abs(Date.parse(comp.date)-Date.parse(alias.date))>3600000||!comp.competitors?.some(c=>['SA','SAS'].includes(c.team?.abbreviation))||!comp.competitors?.some(c=>c.team?.abbreviation===alias.opponent))return;
 }
 }else{const r=await fetch(espn+encodeURIComponent(gameId),{signal:AbortSignal.timeout(4500)});if(!r.ok)return;d=await r.json();comp=d.header?.competitions?.[0];if(!comp?.status?.type?.completed||comp.status.type.state!=='post')return;}

 for(const team of d.boxscore?.players||[])for(const group of team.statistics||[])for(const row of group.athletes||[]){
 if(String(row.athlete?.id)!=='5104157'&&!/^Victor Wembanyama$/i.test(row.athlete?.displayName||''))continue;
 if(row.didNotPlay===true){voided=true;continue;}
 const labels=(group.labels||[]).map(x=>String(x).toUpperCase());const vals=Object.fromEntries(L.fields.map(k=>[k,row.stats?.[labels.indexOf(k)]]));
 if(L.fields.every(k=>/^\d+$/.test(String(vals[k]))))actual=Object.fromEntries(L.fields.map(k=>[k,Number(vals[k])]));
 }
 if(!actual&&!voided)return;
 const year=L.season(comp.date||d.header?.competitions?.[0]?.date);if(!Number.isInteger(year))return;
 const prefix='wemby:league:'+year;const g='wemby:league:game:'+gameId;
 if(voided&&!actual){await R(['SET',g+':result',JSON.stringify({voided:true,gameId,date:comp.date})]);await R(['ZREM','wemby:league:pending',gameId]);return;}
 // Bounded batches, persisted processed set prevents duplicate scoring after interruption.
 const cursorKey=g+':cursor';const cursor=String(await R(['GET',cursorKey])||'0');
 const scan=await R(['HSCAN','wemby:predictions:v1:'+gameId,cursor,'COUNT',60]);
 if(!Array.isArray(scan)||!Array.isArray(scan[1]))return;
 const entries=scan[1];for(let i=0;i<entries.length;i+=2){const user=entries[i];let e;try{e=JSON.parse(entries[i+1]);}catch{continue;}if(!L.validName(e.username)||!L.fields.every(k=>Number.isInteger(e.stats?.[k])))continue;
 const points=L.score(e.stats,actual),exact=L.fields.filter(k=>e.stats[k]===actual[k]).length;
 await R(['EVAL',settleScript,6,g+':processed',g+':scores',prefix+':scores',prefix+':games',prefix+':exact','wemby:league:history:'+user,user,String(points),String(exact),gameId,JSON.stringify({gameId,date:comp.date,guess:e.stats,actual,points,exact})]);
 }
 if(String(scan[0])==='0'){await R(['SET',g+':result',JSON.stringify({gameId,date:comp.date,actual})]);await R(['ZADD',prefix+':completed',String(Date.parse(comp.date)),gameId]);await R(['ZREM','wemby:league:pending',gameId]);await R(['DEL',cursorKey]);}else await R(['SET',cursorKey,String(scan[0])]);
 }finally{/* Lock expires automatically, limiting retries and feed calls. */}
}
async function rankings(key,year){const a=await R(['ZREVRANGE',key,0,19,'WITHSCORES']);if(!Array.isArray(a)||!a.length)return [];const ids=a.filter((_,i)=>i%2===0);const names=await R(['HMGET','wemby:league:names',...ids]);const games=year?await R(['HMGET','wemby:league:'+year+':games',...ids]):ids.map(()=>1);return ids.map((x,i)=>({name:L.validName(names[i])?names[i]:'Fan',points:Number(a[i*2+1]),games:Number(games[i]||0)}));}
module.exports=async(req,res)=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store');const send=(code,data)=>{res.statusCode=code;res.end(JSON.stringify(data));};if(req.method!=='GET')return send(405,{error:'Method not allowed'});try{
 const pending=await R(['ZRANGEBYSCORE','wemby:league:pending','-inf',String(Date.now()-2*3600000),'LIMIT',0,1]);if(pending?.length)try{await finish(String(pending[0]));}catch(e){console.warn('Leaderboard settlement pending');}
 const year=L.season(new Date());const prefix='wemby:league:'+year;const completed=await R(['ZREVRANGE',prefix+':completed',0,0]);const gameId=completed?.[0];const [season,daily,result]=await Promise.all([rankings(prefix+':scores',year),gameId?rankings('wemby:league:game:'+gameId+':scores'):[],gameId?R(['GET','wemby:league:game:'+gameId+':result']):null]);
 const token=L.token(req);let personal=null;if(token){const id=L.id(token);const [name,points,games,exact,history]=await Promise.all([R(['HGET','wemby:league:names',id]),R(['ZSCORE',prefix+':scores',id]),R(['HGET',prefix+':games',id]),R(['HGET',prefix+':exact',id]),R(['HGETALL','wemby:league:history:'+id])]);if(name){const items=Array.isArray(history)?history.filter((_,i)=>i%2===1):[];personal={name,points:Number(points||0),games:Number(games||0),exact:Number(exact||0),history:items.map(x=>JSON.parse(x)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,10)};}}
 return send(200,{year,season,daily,lastGame:result?JSON.parse(result):null,personal,pending:!!pending?.length});
 }catch{return send(503,{error:'Leaderboard temporarily unavailable.'});}};
