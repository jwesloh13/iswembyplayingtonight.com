const base='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/';
const zone='America/Chicago',day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const player=a=>String(a?.id)==='5104157'||/^victor wembanyama$/i.test(a?.displayName||a?.fullName||'');
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(4500),headers:{Accept:'application/json'}});if(!r.ok)throw Error('ESPN unavailable');return r.json();}
let cache=null,pending=null;
async function calculate(now,redis){
 const date=day(now),stamp=now.toISOString(),result=(status,reason,game=null)=>({status,reason,game,updatedAt:stamp,source:'automatic',date});
 try{
 const schedule=await require('./schedule').verify(now,redis);
 if(schedule.status==='unknown')return result(null,schedule.reason);
 if(schedule.status==='off')return result('off',schedule.reason);
 const game=schedule.game;
 if(game.state==='cancelled')return result('off','Game postponed or cancelled.',null);
 if(game.state==='in'||game.state==='post'||Date.parse(game.date)<=+now){
 if(game.nbaId)try{const box=await get('https://cdn.nba.com/static/json/liveData/boxscore/boxscore_'+encodeURIComponent(game.nbaId)+'.json');const g=box.game;const p=[...(g?.homeTeam?.players||[]),...(g?.awayTeam?.players||[])].find(p=>Number(p.personId)===1641705);if(Number(g?.gameStatus)>=2&&p&&String(p.played)==='1')return result('yes','Participation confirmed in official NBA box score.',game);if(Number(g?.gameStatus)===3&&p&&String(p.played)==='0')return result('no','Did not play according to official NBA box score.',game);}catch{}
 if(game.espnId){try{const box=await get(base+'summary?event='+encodeURIComponent(game.espnId));const c=box.header?.competitions?.[0];if(Math.abs(Date.parse(c?.date)-Date.parse(game.date))<3600000&&['in','post'].includes(c?.status?.type?.state)){for(const t of box.boxscore?.players||[])for(const g of t.statistics||[])for(const p of g.athletes||[]){if(!player(p.athlete))continue;if(p.didNotPlay&&c.status.type.state==='post')return result('no','ESPN confirms did not play.',game);if(!p.didNotPlay&&p.stats?.length&&p.stats.some(x=>/^\d+$/.test(String(x))))return result('yes','ESPN box score confirms participation.',game);}}}catch{}}if(game.state==='post')return result(null,'Final box score has not confirmed participation.',game);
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
 if(team&&Array.isArray(team.injuries)&&game.state==='pre'&&Date.parse(game.date)>+now)return result('yes','Expected to play; not listed on ESPN injury report. Not official confirmation.',game);
 return result('questionable','Game scheduled; availability not yet confirmed.',game);
 }catch{return result('questionable','Game scheduled; injury feed unavailable.',game);}
 }catch{return result(null,'Official NBA schedule unavailable.');}
}
async function automatic(now,redis){const date=day(now);if(cache?.date===date&&Date.now()-Date.parse(cache.updatedAt)<(cache.status===null?30000:300000))return cache;if(pending)return pending;pending=(async()=>{const key='wemby:auto:v7:'+date;try{if(redis){const raw=await redis(['GET',key]);if(raw){const v=JSON.parse(raw);if(v.date===date&&Date.now()-Date.parse(v.updatedAt)<(v.status===null?30000:300000))return cache=v;}}}catch{}const v=await calculate(now,redis);cache=v;try{if(redis)await redis(['SET',key,JSON.stringify(v),'EX',v.status===null?30:300]);}catch{}return v;})();try{return await pending;}finally{pending=null;}}
module.exports={automatic,day,calculate};
