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
 try{const data=await read();if(data.source==='automatic'&&!data.status)updated=data.reason||updated;if(data.updatedAt&&dateKey(new Date(data.updatedAt))===dateKey(now)&&Object.hasOwn(states,data.status)){s=states[data.status];updated='Last updated '+new Date(data.updatedAt).toLocaleTimeString('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'})+' CT · '+(data.source==='automatic'?'ESPN':'Manual override');}}catch{s=['TBD.','The signal from outer space is unavailable.','STATUS UNAVAILABLE','#232323','Status temporarily unavailable.'];updated='Please check back shortly.';}
 const date=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'long',month:'long',day:'numeric'}).format(now).toUpperCase()+' · CENTRAL TIME';
 const description='Is Wemby playing tonight? '+s[4]+' '+dateKey(now)+' (Central Time). San Antonio Spurs fan website.';
 let html=template.replace('<div class="date" id="date"></div>','<div class="date" id="date">'+esc(date)+'</div>').replace('<div class="status" id="status">…</div>','<div class="status'+(s[0].length>5?' long':'')+'" id="status">'+esc(s[0])+'</div>').replace('Consulting the basketball gods.',esc(s[1])).replace('CHECKING STATUS',esc(s[2])).replace('<p class="updated" id="updated"></p>','<p class="updated" id="updated">'+esc(updated)+'</p>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">').replace('</head>','<style>:root{--accent:'+s[3]+'}</style></head>');
 // Only render Google code after verified account configuration and consent setup.
 const client=process.env.ADSENSE_CLIENT||'',slot=process.env.ADSENSE_SLOT||'';
 if(/^ca-pub-\d{16}$/.test(client))html=html.replace('</head>','<meta name="google-adsense-account" content="'+client+'"></head>');
 if(process.env.ADSENSE_ENABLED==='true'&&/^ca-pub-\d{16}$/.test(client)&&/^\d{1,20}$/.test(slot)){
 const nonce=require('node:crypto').randomBytes(18).toString('base64');
 html=html.replace('<!-- GOOGLE_SIDEBAR -->','<aside class="google-sidebar" aria-label="Advertisement"><span class="ad-label">ADVERTISEMENT</span><ins class="adsbygoogle" data-ad-client="'+client+'" data-ad-slot="'+slot+'"></ins></aside>').replace('</head>','<script defer src="/adsense-sidebar.js"></script></head>').replace(/<script(?=\s|>)/g,'<script nonce="'+nonce+'"').replace(/<script nonce="[^"]*">\s*window\.si/,'<script nonce="'+nonce+'">\n    window.si');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'nonce-"+nonce+"' 'strict-dynamic' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' https: data: blob:; connect-src 'self' https:; frame-src https:; font-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests");
 }
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');res.statusCode=200;res.end(req.method==='HEAD'?undefined:html);
 }catch{res.statusCode=503;res.setHeader('Content-Type','text/plain; charset=utf-8');res.end('Temporarily unavailable');}
};
