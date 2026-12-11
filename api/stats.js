const endpoint='https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/5104157/gamelog';
const fields=['PTS','REB','AST','BLK','STL'];
function seasonYear(now=new Date()){return now.getUTCFullYear()+(now.getUTCMonth()>=9?1:0);}
function parse(data,year){
 const labels=(data.labels||data.names||[]).map(x=>String(x).toUpperCase());const aliases={PTS:['PTS','POINTS'],REB:['REB','REBOUNDS','TOTALREBOUNDS'],AST:['AST','ASSISTS'],BLK:['BLK','BLOCKS'],STL:['STL','STEALS']};
 const indexes=Object.fromEntries(fields.map(k=>[k,labels.findIndex(x=>aliases[k].includes(x))]));if(fields.some(k=>indexes[k]<0))throw Error('Missing ESPN stat columns');
 const rows=new Map();
 const types=(data.seasonTypes||[]).filter(t=>Number(t.id??t.type??t.seasonType?.id)===2||/regular season/i.test(t.displayName||t.name||''));
 if(!types.length)throw Error('Regular season not returned');
 for(const type of types)for(const category of type.categories||[])for(const entry of category.events||[]){
 const id=String(entry.eventId??entry.id??'');const event=data.events?.[id]||{};const date=event.gameDate||event.date||entry.gameDate||entry.date;
 if(!id||!date||!Number.isFinite(Date.parse(date))||Date.parse(date)>Date.now())continue;
 const values=Object.fromEntries(fields.map(k=>[k,entry.stats?.[indexes[k]]]));if(fields.some(k=>values[k]===null||values[k]===undefined||String(values[k]).trim()===''||!/^\d+(?:\.\d+)?$/.test(String(values[k]))))continue;
 const minIndex=labels.indexOf('MIN');if(minIndex>=0&&!/^\d+(?::\d+|\.\d+)?$/.test(String(entry.stats[minIndex])))continue;
 const opponent=event.opponent||{};rows.set(id,{date,opponent:opponent.abbreviation||opponent.shortDisplayName||opponent.displayName||'',away:String(event.atVs||'').toLowerCase()==='at',stats:Object.fromEntries(fields.map(k=>[k,Number(values[k])]))});
 }
 const games=[...rows.values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));if(!games.length)throw Error('No completed appearances returned');
 const averages=Object.fromEntries(fields.map(k=>[k,Number((games.reduce((sum,g)=>sum+g.stats[k],0)/games.length).toFixed(1))]));
 return {season:year,gamesPlayed:games.length,averages,lastGame:games[0],source:'ESPN',updatedAt:new Date().toISOString()};
}
let cached=null,expires=0,pending=null;
async function load(){if(cached&&Date.now()<expires)return cached;if(pending)return pending;pending=(async()=>{try{const year=seasonYear();const r=await fetch(endpoint+'?season='+year,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error('ESPN unavailable');cached=parse(await r.json(),year);expires=Date.now()+300000;return cached;}finally{pending=null;}})();return pending;}
module.exports=async(req,res)=>{if(new URL(req.url,'https://localhost').searchParams.get('mode')==='alien')return require('../lib/alien-analytics')(req,res);res.setHeader('Content-Type','application/json; charset=utf-8');if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({error:'Method not allowed'}));}try{const data=await load();res.setHeader('Cache-Control','public, max-age=60, s-maxage=300, stale-while-revalidate=600');res.statusCode=200;res.end(JSON.stringify(data));}catch{res.setHeader('Cache-Control','no-store');res.statusCode=503;res.end(JSON.stringify({error:'ESPN statistics temporarily unavailable'}));}};
