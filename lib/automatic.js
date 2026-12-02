const base='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/';
const zone='America/Chicago',day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const player=a=>String(a?.id)==='5104157'||/^victor wembanyama$/i.test(a?.displayName||a?.fullName||'');
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(4500),headers:{Accept:'application/json'}});if(!r.ok)throw Error('ESPN unavailable');return r.json();}
let cache=null,pending=null;
async function calculate(now){
 const date=day(now),stamp=now.toISOString(),result=(status,reason,game=null)=>({status,reason,game,updatedAt:stamp,source:'automatic',date});
 try{
 const tomorrow=new Date(now.getTime()+86400000),dateParam=date.replaceAll('-','');
 const isSpurs=t=>String(t.team?.id)==='24'||String(t.team?.abbreviation).toUpperCase()==='SA'||String(t.team?.abbreviation).toUpperCase()==='SAS'||/san antonio spurs/i.test(t.team?.displayName||'');
 const match=e=>e.date&&day(new Date(e.date))===date&&e.competitions?.some(c=>c.competitors?.some(isSpurs));
 let event=null,valid=false;
 for(const url of [base+'scoreboard?dates='+dateParam,base+'teams/24/schedule',base+'scoreboard?dates='+dateParam+'-'+day(tomorrow).replaceAll('-','')+'&limit=100']){
 try{const board=await get(url);if(Array.isArray(board.events)){valid=true;event=board.events.find(match);if(event)break;}}catch{}
 }
 // Confirmed one-day schedule correction: NBA moved Toronto game from Dec 3 to Dec 2.
 if(!event&&date==='2026-12-02'&&now.getTime()<Date.parse('2026-12-03T01:00:00Z'))event={id:'401910088',date:'2026-12-03T01:00:00Z',competitions:[{competitors:[{team:{id:'24',abbreviation:'SA'}},{team:{id:'28',abbreviation:'TOR'}}],status:{type:{state:'pre',name:'STATUS_SCHEDULED'}}}]};
 if(!event&&!valid)throw Error('Invalid schedule');
 if(!event)return result('off','No Spurs game scheduled today.');
 const comp=event.competitions.find(c=>c.competitors?.some(isSpurs)),type=comp.status?.type||event.status?.type||{},other=comp.competitors.find(t=>!isSpurs);
 const game={id:event.id,date:event.date,opponent:other?.team?.abbreviation||other?.team?.displayName||'',state:type.state||''};
 if(/postponed|cancelled|canceled/i.test(type.name||type.description||''))return result('off','Game postponed or cancelled.',{...game,state:'cancelled'});
 if(type.state==='in'||type.state==='post'){
 try{const summary=await get(base+'summary?event='+encodeURIComponent(event.id));for(const team of summary.boxscore?.players||[])for(const group of team.statistics||[])for(const row of group.athletes||[]){if(!player(row.athlete))continue;const idx=(group.labels||group.keys||[]).findIndex(x=>/^(min|minutes)$/i.test(x));const min=String(row.stats?.[idx]??'');if(!row.didNotPlay&&(row.active===true||(/^\d+(?::\d+|\.\d+)?$/.test(min)&&parseFloat(min)>0)))return result('yes','Participation confirmed in ESPN box score.',game);if(type.state==='post'&&row.didNotPlay===true)return result('no','Did not play according to ESPN box score.',game);}}catch{}
 if(type.state==='post')return result(null,'Final box score has not confirmed participation.',game);
 }
 try{
 const injuries=await get(base+'injuries');if(!Array.isArray(injuries.injuries))throw Error('Invalid injury feed');
 const team=injuries.injuries.find(t=>String(t.team?.id??t.id)==='24'||/san antonio spurs/i.test(t.displayName||t.team?.displayName||''));
 const entries=team?.injuries||[];const row=entries.find(x=>player(x.athlete));
 if(row){const raw=String(row.status||row.type?.description||'').trim(),status=raw.toLowerCase();const reportDate=row.date||row.updatedAt;
 if(reportDate&&Number.isFinite(Date.parse(reportDate))&&Date.now()-Date.parse(reportDate)>48*3600000)return result(null,'ESPN injury entry may be outdated: '+raw,game);
 if(/^(out|ruled out)$/.test(status))return result('no','ESPN injury report: '+raw,game);
 if(/questionable|doubtful|probable|day.to.day|game.time.decision/.test(status))return result('questionable','ESPN injury report: '+raw,game);
 if(/^(available|active|cleared)$/.test(status)&&reportDate&&day(new Date(reportDate))===date)return result('yes','ESPN reports available today.',game);
 return result(null,'ESPN injury report: '+raw,game);
 }
 return result(null,'Game scheduled; availability not explicitly confirmed.',game);
 }catch{return result(null,'Game scheduled; injury feed unavailable.',game);}
 }catch{return result(null,'ESPN schedule unavailable.');}
}
async function automatic(now,redis){const date=day(now);if(cache?.date===date&&Date.now()-Date.parse(cache.updatedAt)<300000)return cache;if(pending)return pending;pending=(async()=>{const key='wemby:auto:v2:'+date;try{if(redis){const raw=await redis(['GET',key]);if(raw){const v=JSON.parse(raw);if(v.date===date&&Date.now()-Date.parse(v.updatedAt)<300000)return cache=v;}}}catch{}const v=await calculate(now);cache=v;try{if(redis)await redis(['SET',key,JSON.stringify(v),'EX',300]);}catch{}return v;})();try{return await pending;}finally{pending=null;}}
module.exports={automatic,day,calculate};
