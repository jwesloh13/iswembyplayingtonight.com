const {day}=require('./automatic'),R=require('./league').redis;
const fields=['PTS','REB','AST','BLK','STL'];
const nba='https://www.nba.com/';
const bank=[
['Which team selected Wemby in the NBA draft?',['Spurs','Rockets','Pistons','Hornets'],0,nba+'news/victor-wembanyama-named-2023-24-kia-nba-rookie-of-the-year'],
['In which year was Wemby drafted?',['2021','2022','2023','2024'],2,nba+'news/victor-wembanyama-named-2023-24-kia-nba-rookie-of-the-year'],
['What was his draft position?',['1st','2nd','3rd','4th'],0,nba+'news/victor-wembanyama-era-underway-in-san-antonio'],
['Which team faced Wemby in his NBA debut?',['Dallas','Houston','Phoenix','Denver'],0,nba+'game/dal-vs-sas-0022300073'],
['How many points did he score in his NBA debut?',['9','12','15','21'],2,nba+'game/dal-vs-sas-0022300073'],
['How many rebounds did he grab in his NBA debut?',['3','5','8','10'],1,nba+'game/dal-vs-sas-0022300073'],
['How many assists did he have in his NBA debut?',['0','2','4','6'],1,nba+'game/dal-vs-sas-0022300073'],
['Which team did he record his first NBA triple-double against?',['Toronto','Detroit','Houston','Lakers'],1,nba+'game/sas-vs-det-0022300519'],
['How many points did he score in his first NBA triple-double?',['12','16','20','24'],1,nba+'game/sas-vs-det-0022300519'],
['How many assists did he record in that first triple-double?',['8','10','12','14'],1,nba+'game/sas-vs-det-0022300519'],
['Which team did he block 10 shots against on February 12, 2024?',['Toronto','Boston','Miami','Milwaukee'],0,nba+'game/sas-vs-tor-0022300764'],
['How many rebounds did he collect in that 10-block game?',['10','12','14','16'],2,nba+'game/sas-vs-tor-0022300764'],
['What award did he win after his rookie season?',['MVP','Sixth Man','Rookie of the Year','Most Improved'],2,nba+'news/victor-wembanyama-named-2023-24-kia-nba-rookie-of-the-year'],
['How many first-place Rookie of the Year votes did he receive?',['79','89','95','99'],3,nba+'news/victor-wembanyama-named-2023-24-kia-nba-rookie-of-the-year'],
['What was his rookie-season scoring average?',['19.4','21.4','23.4','25.4'],1,nba+'news/victor-wembanyama-named-2023-24-kia-nba-rookie-of-the-year'],
['Which team did Wemby score 50 against on November 13, 2024?',['Washington','Chicago','Brooklyn','Orlando'],0,nba+'game/0022400224/box-score'],
['How many threes did he make in that 50-point game?',['4','6','8','10'],2,nba+'game/0022400224/box-score'],
['Which team did he score 40 points and grab 20 rebounds against in March 2024?',['Knicks','Celtics','Nets','Heat'],0,nba+'game/0022301070/box-score']
];
const fallback=[
{date:'2024-01-10T23:00:00Z',opponent:'Detroit Pistons',stats:{PTS:16,REB:12,AST:10,BLK:0,STL:0}},
{date:'2024-02-12T23:00:00Z',opponent:'Toronto Raptors',stats:{PTS:27,REB:14,AST:5,BLK:10,STL:2}},
{date:'2024-03-29T23:00:00Z',opponent:'New York Knicks',stats:{PTS:40,REB:20,AST:7,BLK:1,STL:2}},
{date:'2024-11-13T23:00:00Z',opponent:'Washington Wizards',stats:{PTS:50,REB:6,AST:2,BLK:3,STL:1}}
];
const year=()=>new Date().getUTCFullYear()+(new Date().getUTCMonth()>=9?1:0);
const number=d=>Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
async function logs(y,id='5104157'){
 const key='wemby:games:v2:logs:'+id+':'+y;try{const raw=await R(['GET',key]);if(raw)return JSON.parse(raw);}catch{}
 const r=await fetch('https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/'+id+'/gamelog?season='+y,{signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error('Stats unavailable');const d=await r.json();
 const labels=(d.labels||d.names||[]).map(x=>String(x).toUpperCase()),idx=fields.map(f=>labels.indexOf(f));if(idx.some(i=>i<0))throw Error('Missing columns');
 const rows=new Map();for(const t of d.seasonTypes||[]){if(!(Number(t.id??t.type??t.seasonType?.id)===2||/regular season/i.test(t.displayName||t.name||'')))continue;for(const c of t.categories||[])for(const e of c.events||[]){const eid=String(e.eventId??e.id??''),ev=d.events?.[eid]||{},date=ev.gameDate||ev.date||e.gameDate||e.date,values=idx.map(i=>e.stats?.[i]);if(!eid||!date||!Number.isFinite(Date.parse(date))||Date.parse(date)>Date.now()||values.some(v=>!/^\d+$/.test(String(v))))continue;const mi=labels.indexOf('MIN');if(mi>=0&&(!/^\d+(?::\d+|\.\d+)?$/.test(String(e.stats[mi]))||Number(String(e.stats[mi]).split(':')[0])===0))continue;rows.set(eid,{id:eid,date,opponent:ev.opponent?.displayName||ev.opponent?.abbreviation||'Opponent unavailable',stats:Object.fromEntries(fields.map((f,i)=>[f,Number(values[i])]))});}}
 const games=[...rows.values()].sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));if(!games.length)throw Error('No completed games');try{await R(['SET',key,JSON.stringify(games),'EX',y<year()?604800:1800]);}catch{}return games;
}
function question(q,opts,answer,source){return {q,opts,answer,source};}
async function challenge(date){
 const key='wemby:games:v1:day:'+date;const saved=await R(['GET',key]);if(saved)return JSON.parse(saved);
 const n=number(date),mod=(a,b)=>((a%b)+b)%b;
 let history;try{history=await logs(2024);}catch{history=fallback;}
 const g=history[mod(n*17,history.length)],q=bank.slice();const questions=[0,1,2].map(i=>{const x=q[mod(n*3+i,q.length)];return question(...x);});
 // Historical game questions extend the curated bank with source-backed facts.
 if(history.length>4){const h=history[mod(n*13+5,history.length)],f=fields[mod(n,fields.length)],actual=h.stats[f],options=[actual,actual+2,actual+4,actual+6];if(actual>=2)options[1]=actual-2;const shift=mod(n,4),rotated=options.slice(shift).concat(options.slice(0,shift));questions[2]=question('How many '+({PTS:'points',REB:'rebounds',AST:'assists',BLK:'blocks',STL:'steals'}[f])+' did Wemby record against '+h.opponent+' on '+h.date.slice(0,10)+'?',rotated.map(String),rotated.indexOf(actual),'https://www.espn.com/nba/player/gamelog/_/id/5104157/type/nba/year/2024');}
 const data={date,questions,game:g};await R(['SET',key,JSON.stringify(data),'NX','EX',8640000]);return JSON.parse(await R(['GET',key])||JSON.stringify(data));
}
function publicChallenge(c){return {date:c.date,questions:c.questions.map(({q,opts})=>({q,opts})),game:{date:c.game.date,opponent:c.game.opponent}};}
async function dashboard(){
 const years=Array.from({length:Math.max(1,year()-2023)},(_,i)=>2024+i);
 const all=await Promise.allSettled(years.map(y=>logs(y)));const current=all.at(-1);const complete=all.every(r=>r.status==='fulfilled');const games=all.flatMap(r=>r.status==='fulfilled'?r.value:[]);const totals=Object.fromEntries(fields.map(f=>[f,games.reduce((s,g)=>s+g.stats[f],0)]));totals.TD=games.filter(g=>fields.filter(f=>g.stats[f]>=10).length>=3).length;
 const avg=rows=>Object.fromEntries(fields.map(f=>[f,Math.round(rows.reduce((s,g)=>s+g.stats[f],0)/rows.length*10)/10]));
 const index=a=>Math.round((a.PTS+1.2*a.REB+1.5*a.AST+3*a.BLK+3*a.STL)*10)/10;
 const players=[['Victor Wembanyama','5104157'],['Luka Doncic','3945274'],['Nikola Jokic','3112335'],['Shai Gilgeous-Alexander','4278073']];
 const candidates=await Promise.allSettled(players.map(async ([name,id])=>{const rows=id==='5104157'&&current.status==='fulfilled'?current.value:await logs(year(),id);const averages=avg(rows);return {name,games:rows.length,index:index(averages),averages};}));
 return {career:complete?{totals,games:games.length}:null,candidates:candidates.flatMap(r=>r.status==='fulfilled'?[r.value]:[]).sort((a,b)=>b.index-a.index),season:year(),source:'ESPN regular-season game logs',updatedAt:new Date().toISOString()};
}
async function bingo(){const status=await require('./status').read();const game=status.game;if(!game||day(new Date(game.date))!==day(new Date()))return {state:'off',message:'No confirmed game today.'};const nbaId=String(game.nbaId||game.id||''),espnId=String(game.espnId||game.id||'');const id=/^00\d{8}$/.test(nbaId)?nbaId:/^\d{9}$/.test(espnId)?espnId:null;if(!id)return {state:'unavailable',message:'Game ID unavailable.'};return bingoBox(id,game.opponent,game.date,/^\d{9}$/.test(espnId)?espnId:undefined);}
async function espnBingo(id,opponent,date,espnId){
 const key='wemby:bingo:espn-map:'+id;let mapping;try{mapping=JSON.parse(await R(['GET',key])||'null');}catch{}
 const alias=x=>({SA:'SAS',GS:'GSW',NO:'NOP',NY:'NYK',WSH:'WAS',UTAH:'UTA',PHO:'PHX'}[x]||x);
 const get=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('Feed unavailable');return r.json();};
 const base='https://site.api.espn.com/apis/site/v2/sports/basketball/nba/';
 if(espnId&&date&&opponent){mapping={id:String(espnId),date,opponent};try{await R(['SET',key,JSON.stringify(mapping),'EX',2592000]);}catch{}}
 if(!mapping){if(!date||!opponent)throw Error('No verified matchup');const d=await get(base+'scoreboard?dates='+day(new Date(date)).replaceAll('-','')+'&limit=100');const matches=(d.events||[]).filter(e=>Math.abs(Date.parse(e.date)-Date.parse(date))<3600000&&e.competitions?.some(c=>{const teams=c.competitors?.map(t=>alias(t.team?.abbreviation))||[];return teams.includes('SAS')&&teams.includes(alias(opponent));}));if(matches.length!==1)throw Error('No unique matchup');mapping={id:String(matches[0].id),date,opponent};await R(['SET',key,JSON.stringify(mapping),'EX',2592000]);}
 const d=await get(base+'summary?event='+encodeURIComponent(mapping.id)),comp=d.header?.competitions?.[0],teams=comp?.competitors||[];if(!comp||Math.abs(Date.parse(comp.date)-Date.parse(mapping.date))>=3600000||!teams.some(t=>alias(t.team?.abbreviation)==='SAS')||!teams.some(t=>alias(t.team?.abbreviation)===alias(mapping.opponent)))throw Error('Matchup mismatch');
 const state=comp.status?.type?.completed?'final':comp.status?.type?.state==='in'?'live':'pre';if(state==='pre')return {state,id,opponent:mapping.opponent,source:'ESPN'};
 for(const team of d.boxscore?.players||[])for(const group of team.statistics||[])for(const p of group.athletes||[]){if(String(p.athlete?.id)!=='5104157')continue;if(p.didNotPlay||!p.stats?.length)return {state,id,opponent:mapping.opponent,stats:null,source:'ESPN'};const labels=(group.labels||[]).map(x=>String(x).toUpperCase()),v=k=>p.stats[labels.indexOf(k)],stats=Object.fromEntries(fields.map(k=>[k,Number(v(k))]));if(!fields.every(k=>/^\d+$/.test(String(v(k)))))continue;const made=k=>/^\d+-\d+$/.test(String(v(k)))?Number(v(k).split('-')[0]):null;const three=made('3PT')??made('3PM-A'),ft=made('FT');if(three===null)continue;return {state,id,opponent:mapping.opponent,source:'ESPN',stats:{...stats,THREE:three,FT:ft,WIN:state==='final'&&teams.some(t=>alias(t.team?.abbreviation)==='SAS'&&t.winner===true)}};}
 throw Error('Player box score unavailable');
}
async function nbaBingo(id,opponent,date){if(!/^00\d{8}$/.test(id))return null;try{const r=await fetch('https://cdn.nba.com/static/json/liveData/boxscore/boxscore_'+id+'.json',{signal:AbortSignal.timeout(3000)});if(!r.ok)throw Error();const g=(await r.json()).game;if(!g||String(g.gameId)!==id)throw Error('NBA game mismatch');if(Number(g.gameStatus)<2){if(date&&Date.parse(date)<Date.now())throw Error();return {state:'pre',id,opponent};}const home=g.homeTeam,away=g.awayTeam,p=[...(home.players||[]),...(away.players||[])].find(p=>Number(p.personId)===1641705);if(!p||String(p.played)!=='1'){if(Number(g.gameStatus)!==3)throw Error();return {state:'final',id,opponent,stats:null};}const t=p.statistics,spurs=Number(home.teamId)===1610612759?home:away,other=spurs===home?away:home;return {state:Number(g.gameStatus)===3?'final':'live',id,opponent,source:'NBA',stats:{PTS:t.points,REB:t.reboundsTotal,AST:t.assists,BLK:t.blocks,STL:t.steals,THREE:t.threePointersMade,FT:t.freeThrowsMade,WIN:Number(g.gameStatus)===3&&Number(spurs.score)>Number(other.score)}};}catch{return null;}}
async function bingoBox(id,opponent,date,espnId){
 const key='wemby:bingo:box:v2:'+id;let cached=null;try{cached=JSON.parse(await R(['GET',key])||'null');}catch{}
 if(cached?.stats&&Date.now()-cached.checkedAt<20000)return cached;
 const lock=key+':refresh';let owns=false;try{owns=await R(['SET',lock,'1','NX','EX',8])==='OK';if(!owns&&cached?.stats)return cached;}catch{}
 const [nba,espn]=await Promise.all([nbaBingo(id,opponent,date),espnBingo(id,opponent,date,espnId).catch(()=>null)]);
 const rank=x=>x?.state==='final'?3:x?.state==='live'?2:x?.state==='pre'?1:0;
 const usable=x=>x&&x.stats&&fields.every(k=>Number.isFinite(Number(x.stats[k]))&&x.stats[k]!=null);
 const candidates=[nba,espn].filter(usable).sort((a,b)=>rank(b)-rank(a)||fields.reduce((v,k)=>v+Number(b.stats[k])-Number(a.stats[k]),0));
 let result=candidates[0]||[nba,espn].filter(Boolean).sort((a,b)=>rank(b)-rank(a))[0];
 if(candidates.length&&rank(result)===2){const live=candidates.filter(x=>x.state==='live');if(cached?.state==='live'&&usable(cached))live.push(cached);const stats={...result.stats};for(const k of [...fields,'THREE','FT']){const vals=live.map(x=>x.stats[k]).filter(v=>v!=null&&Number.isFinite(Number(v))).map(Number);if(vals.length)stats[k]=Math.max(...vals);}result={...result,stats,source:live.length>1?'NBA / ESPN':result.source};}
 if(!result||rank(result)<rank(cached)||(!usable(result)&&usable(cached)))return cached||result;
 if(!result)return {state:date&&Date.parse(date)>Date.now()?'pre':'unavailable',id,opponent,message:'Live box score temporarily unavailable.'};
 result={...result,checkedAt:Date.now()};if(usable(result))try{await R(['SET',key,JSON.stringify(result),'EX',86400]);}catch{}return result;
}
async function historyLive(){
 const today=day(new Date()),status=await require('./status').read(),game=status.game;
 if(!game||day(new Date(game.date))!==today||Date.parse(game.date)>Date.now())return {state:game?'pre':'off'};
 const box=await bingo();if(!box.stats||!['live','final'].includes(box.state))return {state:box.state};
 // Only count games in the regular season. NBA regular season IDs begin 002;
 // for ESPN-only games verify the season type via the summary before adding.
 let regular=/^002\d{7}$/.test(String(game.nbaId||''));
 if(!game.nbaId){const key='wemby:history:regular:'+box.id;let v;try{v=await R(['GET',key]);}catch{}if(v==null){try{const response=await fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+encodeURIComponent(game.espnId||box.id),{signal:AbortSignal.timeout(4000)});if(response.ok){const j=await response.json();const type=Number(j.header?.season?.type);if(type===2||type===3||type===1){v=type===2?'1':'0';await R(['SET',key,v,'EX',86400]);}}}catch{}}regular=String(v)==='1';}
 if(!regular)return {state:'excluded'};
 const years=Array.from({length:Math.max(1,year()-2023)},(_,i)=>2024+i);const all=await Promise.all(years.map(y=>logs(y)));const rows=all.at(-1);const matching=rows.filter(g=>String(g.id)===String(game.espnId||'')||day(new Date(g.date))===today);
 if(matching.length>1)return {state:'unavailable'};
 const prior=matching[0]?.stats||null;
 const delta=Object.fromEntries(fields.map(k=>[k,Number(box.stats[k])-Number(prior?.[k]||0)]));
 const td=x=>fields.filter(k=>Number(x?.[k]||0)>=10).length>=3?1:0;delta.TD=td(box.stats)-td(prior);
 const games=all.flat(),totals=Object.fromEntries(fields.map(k=>[k,games.reduce((n,g)=>n+Number(g.stats[k]),0)+delta[k]]));totals.TD=games.reduce((n,g)=>n+td(g.stats),0)+delta.TD;
 return {state:box.state,career:{totals,games:games.length+(prior?0:1)},checkedAt:box.checkedAt,opponent:box.opponent};
}
module.exports={fields,challenge,publicChallenge,dashboard,bingo,bingoBox,historyLive,number,day};
