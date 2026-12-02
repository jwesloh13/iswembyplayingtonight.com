const fs=require('node:fs/promises'),path=require('node:path');const {read}=require('../lib/status');
const zone='America/Chicago';
const dateKey=d=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const states={yes:['YES.','The alien has been cleared for takeoff.','PLAYING','#17603a','Victor Wembanyama is listed as playing tonight.'],no:['NO.','Basketball has been temporarily cancelled.','OUT','#a52a2a','Victor Wembanyama is listed as out tonight.'],off:['NO GAME.','Go spend time with your family.','OFF DAY','#232323','No game tonight.'],questionable:['MAYBE.','San Antonio is collectively holding its breath.','QUESTIONABLE','#926000','Victor Wembanyama is listed as questionable tonight.']};
const pending=['TBD.','The basketball gods have not spoken yet.','AWAITING TODAY’S UPDATE','#232323','Today’s status has not been published yet.'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
module.exports=async function(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end();}
 try{
 const template=await fs.readFile(path.join(__dirname,'../public/index.html'),'utf8');
 const now=new Date();let s=pending,updated='Today’s status has not been published yet.';
 try{const data=await read();if(data.updatedAt&&dateKey(new Date(data.updatedAt))===dateKey(now)&&Object.hasOwn(states,data.status)){s=states[data.status];updated='Last updated '+new Date(data.updatedAt).toLocaleTimeString('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'})+' CT · Manually maintained';}}catch{s=['TBD.','The signal from outer space is unavailable.','STATUS UNAVAILABLE','#232323','Status temporarily unavailable.'];updated='Please check back shortly.';}
 const date=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'long',month:'long',day:'numeric'}).format(now).toUpperCase()+' · CENTRAL TIME';
 const description='Is Wemby playing tonight? '+s[4]+' '+dateKey(now)+' (Central Time). Manually maintained San Antonio Spurs fan website.';
 const html=template.replace('<div class="date" id="date"></div>','<div class="date" id="date">'+esc(date)+'</div>').replace('<div class="status" id="status">…</div>','<div class="status'+(s[0].length>5?' long':'')+'" id="status">'+esc(s[0])+'</div>').replace('Consulting the basketball gods.',esc(s[1])).replace('CHECKING STATUS',esc(s[2])).replace('<p class="updated" id="updated"></p>','<p class="updated" id="updated">'+esc(updated)+'</p>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">').replace('</head>','<style>:root{--accent:'+s[3]+'}</style></head>');
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');res.statusCode=200;res.end(req.method==='HEAD'?undefined:html);
 }catch{res.statusCode=503;res.setHeader('Content-Type','text/plain; charset=utf-8');res.end('Temporarily unavailable');}
};
