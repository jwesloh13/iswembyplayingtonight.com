const states={yes:['YES.','The alien has been cleared for takeoff.','PLAYING','#17603a'],no:['NO.','Basketball has been temporarily cancelled.','OUT','#a52a2a'],off:['NO.','Go spend time with your family.','OFF DAY','#a52a2a'],questionable:['MAYBE.','San Antonio is collectively holding its breath.','QUESTIONABLE','#926000']};
const $=id=>document.getElementById(id);const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'long',month:'long',day:'numeric'});const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
async function refresh(){ $('date').textContent=fmt.format(new Date()).toUpperCase();try{const r=await fetch('/api/status',{cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();const contact=$("contact");if(data.contactEmail&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)){contact.href="mailto:"+data.contactEmail;contact.hidden=false;}else{contact.hidden=true;}const valid=data.updatedAt&&day(new Date(data.updatedAt))===day(new Date());const s=valid&&states[data.status]?states[data.status]:['TBD.','The basketball gods have not spoken yet.','AWAITING TODAY’S UPDATE','#232323'];render(s);$('updated').textContent=valid?'Last updated '+new Date(data.updatedAt).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT · '+(data.source==='automatic'?'NBA schedule':'Manual override')+(data.reason&&data.source==='automatic'?' · '+data.reason:''):'Today’s status has not been published yet.';}catch{render(['TBD.','The signal from outer space is unavailable.','STATUS UNAVAILABLE','#232323']);$('updated').textContent='Please check back shortly.';}}
function isChristmasSeason(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'}).formatToParts(new Date());return Number(parts.find(p=>p.type==='month').value)===12&&Number(parts.find(p=>p.type==='day').value)<=25;}
function render(s){document.body.dataset.answer=s[0]==='YES.'?'yes':s[0]==='NO.'?'no':s[0]==='MAYBE.'?'maybe':'pending';const status=$('status');if(s[0]==='YES.'&&isChristmasSeason()){if(!status.querySelector('.snow-letter')){status.innerHTML=['Y','E','S'].map(letter=>'<span class="snow-letter'+(letter==='Y'?' y-letter':'')+'" style="position:relative;display:inline-block">'+letter+'<span class="snow-baseline" aria-hidden="true" style="display:inline-block;width:0;height:0;letter-spacing:0;vertical-align:baseline"></span><canvas class="snow-cap" aria-hidden="true" style="position:absolute;pointer-events:none;z-index:1"></canvas>'+(letter==='Y'?'<span class="santa-hat" aria-hidden="true" style="z-index:2"></span>':'')+'</span>').join('')+'.';fitLetterSnow();}}else{status.textContent=s[0];}$('status').classList.toggle('long',s[0].length>5);$('joke').textContent=s[1];$('tag').textContent=s[2];document.documentElement.style.setProperty('--accent',s[3]);}
// Find the actual upper edges of the rendered font and draw snow that overlaps them.
function fitLetterSnow(){
  for(const el of document.querySelectorAll('#status .snow-letter')){
    const cap=el.querySelector('.snow-cap'),marker=el.querySelector('.snow-baseline'),font=getComputedStyle(el),size=parseFloat(font.fontSize),scale=240,ratio=size/scale;
    if(!size||!cap||!marker)continue;
    const w=300,h=260,base=222,left=20;
    const mask=document.createElement('canvas');mask.width=w;mask.height=h;
    const m=mask.getContext('2d',{willReadFrequently:true});if(!m)continue;
    m.font=font.fontStyle+' '+font.fontWeight+' '+scale+'px '+font.fontFamily;m.textBaseline='alphabetic';m.fillText(el.firstChild.nodeValue,left,base);
    const pixels=m.getImageData(0,0,w,h).data;const tops=[];let min=h;
    for(let x=0;x<w;x++){let y=0;while(y<h&&pixels[(y*w+x)*4+3]<140)y++;tops[x]=y;if(y<min)min=y;}
    cap.width=w;cap.height=h;const g=cap.getContext('2d');if(!g)continue;
    const rect=el.getBoundingClientRect(),baseline=marker.getBoundingClientRect().bottom-rect.top;
    cap.style.width=w*ratio+'px';cap.style.height=h*ratio+'px';cap.style.left=-left*ratio+'px';cap.style.top=baseline-base*ratio+'px';
    // Each separate high ridge receives a cap; the valley of Y is left clear.
    const runs=[];let run=[];
    for(let x=0;x<w;x++){if(tops[x]<=min+28){run.push([x,tops[x]]);}else if(run.length){if(run.length>=8)runs.push(run);run=[];}}
    if(run.length>=8)runs.push(run);
    // Anchor the hat brim to the measured left shoulder of the Y, rather than its line box.
    const hat=el.querySelector('.santa-hat');
    if(hat&&runs.length){
      const ridge=runs[0],start=ridge[0][0],end=ridge[ridge.length-1][0];
      const shoulderY=ridge[Math.floor(ridge.length/2)][1];
      const hatW=Math.max(size*.43,(end-start)*ratio*1.65),hatH=hatW*86/120;
      const anchorX=((start+end)/2-left)*ratio,anchorY=baseline+(shoulderY-base)*ratio;
      // The SVG brim center is approximately (49,68); rotate around that contact point.
      Object.assign(hat.style,{width:hatW+'px',height:hatH+'px',left:(anchorX-hatW*49/120)+'px',top:(anchorY-hatH*68/86)+'px',transformOrigin:'40.833% 79.07%',transform:'rotate(12deg)',backgroundSize:'100% 100%',zIndex:'3'});
    }
    for(const ridge of runs){
      const a=ridge[0],b=ridge[ridge.length-1];g.beginPath();g.moveTo(a[0]-2,a[1]+5);
      for(let i=0;i<ridge.length;i++){const [x,y]=ridge[i];const taper=Math.min(1,(i+1)/5,(ridge.length-i)/5);const puff=9+5*Math.sin(i*.14)**2;g.lineTo(x,y-puff*taper);}
      g.lineTo(b[0]+2,b[1]+5);
      for(let i=ridge.length-1;i>=0;i--){const [x,y]=ridge[i];g.lineTo(x,y+9+3*Math.sin(i*.19)**2);}
      g.closePath();g.fillStyle='#fffdf9';g.fill();g.strokeStyle='#c6d5dc';g.lineWidth=1.6;g.lineJoin='round';g.stroke();
    }
  }
}
window.addEventListener('resize',()=>requestAnimationFrame(fitLetterSnow));
if(document.fonts)document.fonts.ready.then(()=>requestAnimationFrame(fitLetterSnow));
if(typeof ResizeObserver!=='undefined'){const hero=document.querySelector('.hero-result');if(hero)new ResizeObserver(()=>requestAnimationFrame(fitLetterSnow)).observe(hero);}
// Generate a portable social card locally, without sending visitor data to a server.
const shareArt=new Image();shareArt.src='/preview.png';
let shareSnapshot=null,shareFile=null,shareObjectUrl=null,shareGeneration=0;
const shareDialog=document.createElement('dialog');
shareDialog.setAttribute('aria-labelledby','share-heading');
shareDialog.style.cssText='border:0;border-radius:20px;padding:20px;width:min(440px,94vw);max-height:94vh;overflow:auto;background:#f7f5ef;color:#191919;box-shadow:0 20px 100px #0006';
shareDialog.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><strong id="share-heading" style="font-size:18px">Share tonight’s status</strong><button type="button" data-close aria-label="Close share card" style="border:0;background:none;font-size:26px;padding:4px">×</button></div><p style="font-size:13px;color:#69675f">Your Wemby card, ready for the group chat or your story.</p><img data-preview alt="Generated Wemby status share card" style="display:block;width:auto;max-width:100%;max-height:54vh;margin:12px auto;border-radius:12px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" data-native style="grid-column:1/-1;background:#191919;color:white;border:0;border-radius:10px;padding:13px;font-weight:700" disabled>Share image ↗</button><button type="button" data-save style="border:1px solid #ccc;background:white;border-radius:10px;padding:12px" disabled>Save image</button><button type="button" data-copy style="border:1px solid #ccc;background:white;border-radius:10px;padding:12px">Copy link</button></div><p data-feedback role="status" style="font-size:12px;color:#69675f;min-height:16px;margin-bottom:0"></p>';
document.body.append(shareDialog);
const control=s=>shareDialog.querySelector(s);
const feedback=control('[data-feedback]');
function cardText(ctx,text,x,y,maxWidth,size,weight='900',color='#fff'){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial,sans-serif';
  while(ctx.measureText(text).width>maxWidth&&size>14){size-=2;ctx.font=weight+' '+size+'px Arial,sans-serif';}
  ctx.fillText(text,x,y);
}
function wrapCard(ctx,text,x,y,width,lineHeight){
  let line='';for(const word of text.split(' ')){const test=line?line+' '+word:word;if(ctx.measureText(test).width>width&&line){ctx.fillText(line,x,y);y+=lineHeight;line=word;}else line=test;}if(line)ctx.fillText(line,x,y);
}
// A dedicated, locally rendered cartoon edition for NO days.
async function makeSadCard(s){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const ink='#22252a',paper='#e8edf1',blue='#536b83';
 const txt=(t,x,y,w,size,weight='700',color=ink)=>cardText(g,String(t),x,y,w,size,weight,color);
 const ellipse=(x,y,rx,ry,fill,stroke=null,lw=5)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}};
 const shape=(fn,fill,stroke=ink,lw=7)=>{g.beginPath();fn();g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.stroke();}};
 const curve=(fn,color=ink,lw=8)=>{g.beginPath();fn();g.strokeStyle=color;g.lineWidth=lw;g.lineCap='round';g.stroke();};
 g.fillStyle=paper;g.fillRect(0,0,1080,1350);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(34,34,1012,1282);
 txt('THE DAILY WEMBY CHECK',82,108,916,28,'700',blue);txt(s.date,82,156,916,29,'400',blue);
 curve(()=>{g.moveTo(82,183);g.lineTo(998,183);},blue,2);
 txt('IS WEMBY PLAYING',82,280,916,86,'900');txt('TONIGHT?',82,369,916,100,'900');
 // Reuse the site's original portrait and gently warp its expression.
 if(!shareArt.complete||!shareArt.naturalWidth)await shareArt.decode();
 const p=document.createElement('canvas');p.width=p.height=640;const q=p.getContext('2d');q.drawImage(shareArt,0,0,640,640);
 const original=q.getImageData(0,0,640,640),edited=q.createImageData(640,640);
 const regions=[{x:325,y:292,rx:76,ry:34,amount:19,kind:'mouth'},{x:267,y:159,rx:42,ry:24,amount:12,kind:'left'},{x:392,y:174,rx:43,ry:24,amount:12,kind:'right'}];
 for(let y=0;y<640;y++)for(let x=0;x<640;x++){
 let dy=0;for(const r of regions){const u=(x-r.x)/r.rx,v=(y-r.y)/r.ry;if(Math.abs(u)<1&&Math.abs(v)<1){const taper=(1-u*u)*(1-v*v);dy+=taper*r.amount*(r.kind==='mouth'?(2*u*u-0.65):(r.kind==='left'?-u:u));}}
 const sy=Math.max(0,Math.min(639,y-dy)),y0=Math.floor(sy),f=sy-y0,y1=Math.min(639,y0+1),i=(y*640+x)*4;for(let k=0;k<4;k++)edited.data[i+k]=original.data[(y0*640+x)*4+k]*(1-f)+original.data[(y1*640+x)*4+k]*f;
 }
 q.putImageData(edited,0,0);
 g.save();g.beginPath();g.roundRect(250,395,580,550,35);g.clip();g.drawImage(p,250,395,580,580);g.restore();
 // A small tear emphasizes the sad expression without replacing the portrait.
 shape(()=>{g.moveTo(600,590);g.bezierCurveTo(589,610,582,622,589,633);g.bezierCurveTo(599,644,616,635,615,623);g.bezierCurveTo(614,611,605,599,600,590);},'#79b8dc','#527f9e',3);
 // Mask lower jersey cleanly beneath the answer.
 g.fillStyle=paper;g.fillRect(60,956,960,240);
 g.save();g.fillStyle=ink;g.textAlign='left';g.textBaseline='alphabetic';g.font='900 190px Arial,sans-serif';const m=g.measureText('NO.');g.fillText('NO.',540+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,1048+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore();
 g.fillStyle=blue;g.font='700 34px Arial,sans-serif';g.textAlign='center';g.fillText('Basketball has been temporarily cancelled.',540,1165);g.textAlign='left';
 curve(()=>{g.moveTo(82,1202);g.lineTo(998,1202);},blue,2);
 txt('iswembyplayingtonight.com',82,1284,916,36,'700');
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');return new File([blob],'wemby-no-sad-edition.png',{type:'image/png'});
}
// Daily status posters: deterministic Central Time editions, no image API or maintenance.
async function makeDailyStatusCard(s){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const date=s.dayKey||day(new Date()),n=Math.floor(Date.parse(date+'T00:00:00Z')/86400000),mod=(a,b)=>((a%b)+b)%b;
 const status=s.status||'TBD.',yes=status==='YES.',no=status==='NO.',off=s.tag==='OFF DAY';
 const teams={ATL:['HAWKS','ATL', '#a92334'],BOS:['CELTICS','BOS','#17643a'],BKN:['NETS','BKN','#46484c'],CHA:['HORNETS','CHA','#087b85'],CHI:['BULLS','CHI','#ae2337'],CLE:['CAVALIERS','CLE','#78253c'],DAL:['MAVERICKS','DAL','#0753a0'],DEN:['NUGGETS','DEN','#183c72'],DET:['PISTONS','DET','#a82b40'],GSW:['WARRIORS','GSW','#1757a6'],HOU:['ROCKETS','HOU','#a91939'],IND:['PACERS','IND','#8a691a'],LAC:['CLIPPERS','LAC','#a52a40'],LAL:['LAKERS','LAL','#613898'],MEM:['GRIZZLIES','MEM','#476a98'],MIA:['HEAT','MIA','#a92136'],MIL:['BUCKS','MIL','#225f43'],MIN:['TIMBERWOLVES','MIN','#1a5376'],NOP:['PELICANS','NOP','#23466d'],NYK:['KNICKS','NYK','#1052a1'],OKC:['THUNDER','OKC','#0871a5'],ORL:['MAGIC','ORL','#17599c'],PHI:['76ERS','PHI','#2459a0'],PHX:['SUNS','PHX','#7e426f'],POR:['TRAIL BLAZERS','POR','#a52537'],SAC:['KINGS','SAC','#65448f'],TOR:['RAPTORS','TOR','#a9223b'],UTA:['JAZZ','UTA','#614494'],WAS:['WIZARDS','WAS','#284a76']};
 const opponent=s.game?.opponent,team=teams[opponent]||[opponent||'','', '#384d60'],game=!!(opponent&&s.game?.date&&Number.isFinite(Date.parse(s.game.date))),ice=no&&date==='2026-12-06',accent=ice?'#dce9f5':yes?'#8ff0aa':no?'#ff919a':'#ffe09b',right=ice?'#526b85':game?team[2]:yes?'#175a3b':no?'#65303b':'#5c4e35',variant=mod(n,4);
 const text=(t,x,y,size,max=920,color='#fff',weight='900',font='Arial')=>{g.save();g.textAlign='center';g.fillStyle=color;do{g.font=weight+' '+size+'px '+font;size-=2;}while(g.measureText(String(t)).width>max&&size>12);g.fillText(String(t),x,y);g.restore();};
 const line=(x,y,x2,y2,col='#ffffff77',w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();};
 const poly=(points,fill)=>{g.fillStyle=fill;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 const grad=g.createLinearGradient(0,0,1080,1350);grad.addColorStop(0,'#292e35');grad.addColorStop(.55,'#0d1016');grad.addColorStop(1,right);g.fillStyle=grad;g.fillRect(0,0,1080,1350);
 const cut=[780,620,870,700][variant];poly([[cut,0],[1080,0],[1080,1350],[cut-410,1350]],right);poly([[cut-42,0],[cut,0],[cut-410,1350],[cut-452,1350]],'#ffffff12');
 // Thin court markings, not simulated photography.
 g.save();g.globalAlpha=.12;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(540,650,390,0,Math.PI*2);g.stroke();g.beginPath();g.arc(540,650,160,0,Math.PI*2);g.stroke();line(0,650,1080,650,'#fff',3);g.restore();
 if(!off)text(game?'GAMEDAY':'WEMBY WATCH',540,188,170,950,'#fff','italic 900','Arial');
 g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(208,off?110:218,664,62);text('IS WEMBY PLAYING TONIGHT?',540,off?150:258,36,620);
 // Use the site's existing original Wemby illustration. Keep it contained so the status remains dominant.
 try{if(!shareArt.complete||!shareArt.naturalWidth)await shareArt.decode();g.save();g.beginPath();g.arc(540,505,184,0,Math.PI*2);g.clip();g.drawImage(shareArt,356,321,368,368);g.restore();g.strokeStyle='#ffffffaa';g.lineWidth=4;g.beginPath();g.arc(540,505,184,0,Math.PI*2);g.stroke();}catch{}
 if(game){text('SAS',170,480,86,220);text('SPURS',170,532,30,235);text(team[1]||opponent,910,480,86,220);text(team[0],910,532,30,240);}
 else{text('SAN',170,480,70,230);text('ANTONIO',910,480,58,240);}
 g.fillStyle='#080c12dd';g.fillRect(60,710,960,240);
 g.save();let size=280,m;do{g.font='900 '+size+'px Arial';m=g.measureText(status);size-=2;}while((m.actualBoundingBoxLeft+m.actualBoundingBoxRight>870||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>188)&&size>20);g.fillStyle=accent;g.fillText(status,540+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,830+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore();
 const jokes=yes?['The alien has been cleared for takeoff.','Cancel your evening plans.','All systems go.','Basketball is back on the menu.','The tall guy is clocking in.']:off?['Go spend time with your family.','A rare night off for the aliens.','The group chat can rest.']:no?['Basketball has been temporarily cancelled.','Tonight, we wait.','The vibes have been downgraded.']:['Awaiting a signal from outer space.','Stay tuned.'];
 text(jokes[mod(n,jokes.length)],540,990,38,950,'#fff','italic 700','Georgia');
 poly([[88,1021],[1015,1021],[990,1090],[65,1090]],'#f5f5f5');text(s.date||date,540,1068,48,870,'#151921','italic 900');
 if(game){text('SPURS '+(s.game.away===true?'AT':s.game.away===false?'VS':' / ')+' '+team[0],540,1148,55,950);text(new Date(s.game.date).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT',540,1196,39,950,'#e2e8ed');}
 else if(!off)text(no?'NOT PLAYING':status==='MAYBE.'?'QUESTIONABLE':'STATUS PENDING',540,1160,45,950);
 g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(90,1230,900,80);text('iswembyplayingtonight.com',540,1283,44,850);
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');return new File([blob],'wemby-'+date+'-'+status.toLowerCase().replace(/[^a-z]/g,'')+'.png',{type:'image/png'});
}
async function makeShareCard(s){
 if((!s.cardStyle||s.cardStyle==='daily')&&s.status==='YES.'&&s.dayKey==='2026-12-11'&&day(new Date())==='2026-12-11'){
  try{const response=await fetch('/share-dec11.b64',{cache:'force-cache'});if(!response.ok)throw Error('Artwork unavailable');const encoded=(await response.text()).trim();const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));const image=new Image(),url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));try{image.src=url;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d').drawImage(image,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Artwork export failed');return new File([blob],'wemby-2026-12-11-yes.png',{type:'image/png'});}finally{URL.revokeObjectURL(url);}}catch(e){console.warn('Special share artwork unavailable; using standard card');}
 }

 if(!s.cardStyle||s.cardStyle==='daily')return makeDailyStatusCard(s);
 if(s.status==='NO.'&&s.cardStyle==='sad')return makeSadCard(s);
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const silver=s.cardStyle==='silver',ink=silver?'#f4f4f4':'#191919',muted=silver?'#bec2c6':'#625c50',rule=silver?'#74797e':'#a29b8e';
 const txt=(t,x,y,w,size,weight='700',color=ink)=>cardText(g,String(t),x,y,w,size,weight,color);
 const line=(x,y,x2,y2,dash=false)=>{g.save();g.strokeStyle=rule;g.lineWidth=2;if(dash)g.setLineDash([10,9]);g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();g.restore();};
 if(silver){const metallic=g.createLinearGradient(0,0,1080,1350);for(const [at,col] of [[0,'#f1f2f3'],[.23,'#a8adb2'],[.47,'#e5e7e8'],[.72,'#969ca2'],[1,'#dfe1e3']])metallic.addColorStop(at,col);g.fillStyle=metallic;g.fillRect(0,0,1080,1350);g.fillStyle='#171717';g.fillRect(35,35,1010,1280);g.strokeStyle='#a9adb0';g.lineWidth=3;g.strokeRect(53,53,974,1244);g.strokeStyle='#53565a';g.strokeRect(62,62,956,1226);}
 else{g.fillStyle='#ede9df';g.fillRect(0,0,1080,1350);g.strokeStyle='#191919';g.lineWidth=3;g.strokeRect(34,34,1012,1282);g.strokeStyle='#a29b8e';g.lineWidth=1;g.strokeRect(44,44,992,1262);}
 txt('THE DAILY WEMBY CHECK',82,110,916,28,'700',muted);txt(s.date,82,158,916,29,'400',muted);line(82,184,998,184);
 txt('IS WEMBY',82,286,916,110,'900');txt('PLAYING TONIGHT?',82,370,916,90,'900');line(82,410,998,410);
 txt('TONIGHT’S STATUS',82,486,916,28,'700',muted);
 g.fillStyle=silver?'#d4d7d9':'#191919';g.fillRect(82,520,916,390);
 const statusInk=silver?'#171717':'#ede9df';const status=String(s.status||'TBD.').trim();
 // Center the visible glyph bounds, not the font's advance width or baseline.
 g.save();g.fillStyle=statusInk;g.textAlign='left';g.textBaseline='alphabetic';
 let size=status.length>6?170:350;let metrics;
 do{g.font='900 '+size+'px Arial,sans-serif';metrics=g.measureText(status);if(metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight<=840&&metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent<=310)break;size-=2;}while(size>20);
 const cx=82+916/2,cy=520+390/2;
 const x=cx+(metrics.actualBoundingBoxLeft-metrics.actualBoundingBoxRight)/2;
 const y=cy+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
 g.fillText(status,x,y);g.restore();
 line(82,951,998,951);g.fillStyle=ink;g.font='700 43px Arial,sans-serif';wrapCard(g,s.joke||'',82,1025,916,55);
 line(44,1200,1036,1200,!silver);
 if(!silver){g.fillStyle='#ede9df';for(const x of [34,1046]){g.beginPath();g.arc(x,1200,19,0,Math.PI*2);g.fill();}g.fillStyle='#191919';let x=82;const seed=String(s.date||'wemby');for(let i=0;i<80&&x<995;i++){const w=2+(seed.charCodeAt(i%seed.length)+i*7)%6;g.fillRect(x,1218,w,27);x+=w+3;}}
 else{txt('SILVER EDITION  /  FAN SERIES',82,1243,916,22,'700',muted);}
 txt('iswembyplayingtonight.com',82,1284,916,36,'700');
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');return new File([blob],'wemby-'+status.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'')+'-'+(silver?'silver':'ticket')+'.png',{type:'image/png'});
}
const stylePicker=document.createElement('div');
stylePicker.hidden=true;
stylePicker.style.cssText='display:flex;gap:8px;margin:12px 0;flex-wrap:wrap';
const styleLabel=document.createElement('span');styleLabel.textContent='Card style';styleLabel.style.cssText='width:100%;font-size:12px;color:#69675f';stylePicker.append(styleLabel);
for(const [value,label] of [['ticket','Vintage Ticket'],['silver','Silver Edition'],['sad','Sad Wemby']]){
 const b=document.createElement('button');b.type='button';b.dataset.cardStyle=value;b.textContent=label;b.style.cssText='flex:1;padding:9px 6px;border:1px solid #a8a8a8;border-radius:6px;font:600 12px Arial;cursor:pointer';stylePicker.append(b);
 b.addEventListener('click',()=>{if(shareSnapshot)openShare({...shareSnapshot,cardStyle:value});});
}
control('[data-preview]').before(stylePicker);
async function makeLeagueCard(s){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const silver=s.cardStyle==='silver',result=s.kind==='result',ink=silver?'#f4f4f4':'#191919',muted=silver?'#bec2c6':'#625c50',rule=silver?'#74797e':'#a29b8e';
 const txt=(t,x,y,w,size,weight='700',color=ink)=>cardText(g,String(t),x,y,w,size,weight,color);
 const line=(x,y,x2,y2,dash=false)=>{g.save();g.strokeStyle=rule;g.lineWidth=2;if(dash)g.setLineDash([10,9]);g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();g.restore();};
 const labels={PTS:'POINTS',REB:'REBOUNDS',AST:'ASSISTS',BLK:'BLOCKS',STL:'STEALS'};
 if(silver){const metallic=g.createLinearGradient(0,0,1080,1350);for(const [at,col] of [[0,'#f1f2f3'],[.23,'#a8adb2'],[.47,'#e5e7e8'],[.72,'#969ca2'],[1,'#dfe1e3']])metallic.addColorStop(at,col);g.fillStyle=metallic;g.fillRect(0,0,1080,1350);g.fillStyle='#171717';g.fillRect(35,35,1010,1280);g.strokeStyle='#a9adb0';g.lineWidth=3;g.strokeRect(53,53,974,1244);g.strokeStyle='#53565a';g.strokeRect(62,62,956,1226);}
 else{g.fillStyle='#ede9df';g.fillRect(0,0,1080,1350);g.strokeStyle='#191919';g.lineWidth=3;g.strokeRect(34,34,1012,1282);g.strokeStyle='#a29b8e';g.lineWidth=1;g.strokeRect(44,44,992,1262);}
 txt('WEMBY PREDICTION LEAGUE',82,110,916,28,'700',muted);
 txt(s.date,82,158,916,29,'400',muted);
 line(82,184,998,184);
 txt('WEMBY',82,286,916,112,'900');
 txt(result?'RESULTS':'PREDICTION',82,370,916,88,'900');
 txt((s.opponent?'SAN ANTONIO VS '+s.opponent+'  /  ':'')+'@'+s.username,82,426,916,27,'700',muted);
 line(82,451,998,451);
 if(result){
 const scoreBg=silver?'#d4d7d9':'#191919',scoreInk=silver?'#171717':'#ede9df';g.fillStyle=scoreBg;g.fillRect(82,476,916,214);txt('PREDICTION SCORE',110,524,860,28,'700',scoreInk);txt(s.points+'/100',106,660,860,134,'900',scoreInk);
 const xs=[82,400,641,855];['STAT','MY PICK','ACTUAL','OFF BY'].forEach((v,i)=>txt(v,xs[i],740,i===0?270:160,23,'700',muted));
 Object.keys(labels).forEach((k,i)=>{const y=755+i*75;line(82,y,998,y);txt(labels[k],82,y+49,270,28);txt(s.stats[k],400,y+50,170,42,'900');txt(s.actual[k],641,y+50,170,42,'900');txt(Math.abs(s.stats[k]-s.actual[k]),855,y+50,130,42,'900');});line(82,1130,998,1130);txt(s.exact+' OF 5 STATS EXACT',82,1177,916,28,'700');
 }else{
 txt('POINTS',82,510,916,28,'700',muted);txt(s.stats.PTS,72,748,916,250,'900');line(82,770,998,770);
 const keys=['REB','AST','BLK','STL'];keys.forEach((k,i)=>{const x=82+(i%2)*480,y=801+Math.floor(i/2)*177;txt(labels[k],x,y+28,420,25,'700',muted);txt(s.stats[k],x,y+141,420,110,'900');});line(540,791,540,1130);line(82,965,998,965);line(82,1130,998,1130);txt('MAKE YOUR PICKS  /  FREE TO PLAY',82,1177,916,26,'700',muted);
 }
 line(44,1200,1036,1200,!silver);
 if(!silver){g.fillStyle='#ede9df';for(const x of [34,1046]){g.beginPath();g.arc(x,1200,19,0,Math.PI*2);g.fill();}g.fillStyle='#191919';let x=82;const seed=String(s.gameId||'wemby');for(let i=0;i<80&&x<995;i++){const w=2+(seed.charCodeAt(i%seed.length)+i*7)%6;g.fillRect(x,1218,w,27);x+=w+3;}}
 else{txt('SILVER EDITION  /  FAN SERIES',82,1243,916,22,'700',muted);}
 txt('iswembyplayingtonight.com',82,1284,916,36,'700');
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');return new File([blob],'wemby-'+s.kind+'-'+(silver?'silver':'ticket')+'-'+s.gameId+'.png',{type:'image/png'});
}
async function openShare(snapshot){
 if(!snapshot.kind&&!snapshot.cardStyle)snapshot={...snapshot,cardStyle:'daily'};const generation=++shareGeneration;shareSnapshot=snapshot;shareFile=null;control('[data-native]').disabled=true;control('[data-save]').disabled=true;control('[data-preview]').removeAttribute('src');
 const league=!!snapshot.kind;stylePicker.hidden=!league;stylePicker.style.display=league?'flex':'none';for(const b of stylePicker.querySelectorAll('[data-card-style]')){b.hidden=b.dataset.cardStyle==='sad'&&(!!snapshot.kind||snapshot.status!=='NO.');b.style.display=b.hidden?'none':'';const selected=b.dataset.cardStyle===(snapshot.cardStyle||'ticket');b.setAttribute('aria-pressed',String(selected));b.style.background=selected?'#191919':'#fff';b.style.color=selected?'#fff':'#191919';}control('#share-heading').textContent=snapshot.kind==='result'?'Share your results':league?'Share your prediction':'Share tonight’s status';control('[data-preview]').alt=league?'Your Wemby league share card':'Generated Wemby status share card';feedback.textContent='Creating your card…';
 if(!shareDialog.open)shareDialog.showModal();
 try{const file=await (league?makeLeagueCard(snapshot):makeShareCard(snapshot));if(generation!==shareGeneration||!shareDialog.open)return;shareFile=file;if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=URL.createObjectURL(file);control('[data-preview]').src=shareObjectUrl;control('[data-save]').disabled=false;const supported=!!navigator.share&&!!navigator.canShare&&navigator.canShare({files:[file]});control('[data-native]').disabled=!supported;control('[data-native]').hidden=!supported;feedback.textContent=supported?'Share your card directly or save it for later.':'Save your image and upload it to your favorite app.';}catch{feedback.textContent='Could not create the image. You can still copy the link.';}
}
$('share').addEventListener('click',async()=>{let info=null;try{const r=await fetch('/api/status',{cache:'no-store',signal:AbortSignal.timeout(2500)});if(r.ok)info=await r.json();}catch{}const now=new Date(),valid=info?.updatedAt&&day(new Date(info.updatedAt))===day(now),state=valid?states[info.status]:null;openShare({status:state?.[0]||($('status').textContent==='…'?'TBD.':$('status').textContent),joke:state?.[1]||$('joke').textContent,tag:state?.[2]||$('tag').textContent,date:fmt.format(now).toUpperCase(),dayKey:day(now),game:valid?info.game:null});});
control('[data-close]').addEventListener('click',()=>shareDialog.close());
shareDialog.addEventListener('close',()=>{shareGeneration++;if(shareObjectUrl){URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=null;}shareFile=null;});
control('[data-native]').addEventListener('click',async()=>{if(!shareFile)return;try{await navigator.share({files:[shareFile],title:document.title,text:(shareSnapshot.kind==='result'?'My Wemby prediction score: '+shareSnapshot.points+'/100':shareSnapshot.kind==='prediction'?'My Wemby game prediction':'Is Wemby playing tonight? '+shareSnapshot.status)+' https://iswembyplayingtonight.com/'});}catch(e){if(e.name!=='AbortError')feedback.textContent='Sharing is unavailable. Try Save image instead.';}});
control('[data-save]').addEventListener('click',()=>{if(!shareFile||!shareObjectUrl)return;const a=document.createElement('a');a.href=shareObjectUrl;a.download=shareFile.name;document.body.append(a);a.click();a.remove();feedback.textContent='Image ready to save.';});
control('[data-copy]').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin);feedback.textContent='✓ Link copied.';}catch{feedback.textContent=location.origin;}});
refresh();setInterval(refresh,30000);

function safeAdUrl(v){if(v==='/preview.png'||v==='/')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
async function refreshAds(){try{const r=await fetch('/api/ads',{cache:'no-store'});if(!r.ok)return;const ads=await r.json();for(const el of document.querySelectorAll('[data-ad]')){const a=ads[el.dataset.ad],link=el.querySelector('a'),img=el.querySelector('img');if(!a?.enabled||!safeAdUrl(a.image)||!safeAdUrl(a.link)){el.hidden=true;img.removeAttribute('src');continue;}link.setAttribute('href',a.link);if(img.getAttribute('src')!==a.image){el.hidden=true;img.onload=()=>{if(img.getAttribute('src')===a.image)el.hidden=false;};img.onerror=()=>{el.hidden=true;};img.src=a.image;}else if(img.complete&&img.naturalWidth)el.hidden=false;}}catch{}}
refreshAds();setInterval(refreshAds,30000);

async function refreshStats(){try{const r=await fetch('/api/stats');if(!r.ok)throw Error();const d=await r.json();const fields=['PTS','REB','AST','BLK','STL'];if(!Number.isInteger(d.gamesPlayed)||!d.lastGame||!d.averages||!fields.every(k=>Number.isFinite(d.lastGame.stats[k])&&Number.isFinite(d.averages[k])))throw Error();function line(id,stats,average){const el=$(id);el.replaceChildren(...fields.map(k=>{const item=document.createElement('div');item.className='stat-value';item.textContent=average?stats[k].toFixed(1):String(stats[k]);const label=document.createElement('span');label.className='stat-label';label.textContent=k;item.append(label);return item;}));}$('stats-season').textContent=(d.season-1)+'–'+String(d.season).slice(-2)+' REGULAR SEASON';$('stats-games').textContent=d.gamesPlayed+' GAMES PLAYED';$('stats-opponent').textContent='· '+new Date(d.lastGame.date).toLocaleDateString('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric'})+(d.lastGame.opponent?' '+(d.lastGame.away?'@':'vs')+' '+d.lastGame.opponent:'');line('stats-last',d.lastGame.stats,false);line('stats-average',d.averages,true);$('player-stats').hidden=false;}catch{/* Preserve last successful values; never invent missing statistics. */}}
refreshStats();setInterval(refreshStats,300000);

(()=>{const panel=$('prediction-panel'),form=$('prediction-form'),note=$('prediction-note'),gameLabel=$('prediction-game'),btn=form.querySelector('button'),keys=['PTS','REB','AST','BLK','STL'];let data=null,busy=false,offset=0,loadedGame=null,profile=null;const sharePick=$('share-prediction');sharePick.addEventListener('click',()=>{if(!data?.entry||!data.game)return;openShare({kind:'prediction',stats:{...data.entry},username:data.username||data.profile||profile||'Fan',gameId:data.game.id,opponent:data.game.opponent,date:fmt.format(new Date(data.game.date)).toUpperCase()});});const nameFields=$('league-name-fields'),namePreview=$('league-name-preview');const nameInput=$('league-username');const username=()=>profile||nameInput.value.trim();function showName(){namePreview.textContent=username()?'Playing as '+username():'';nameFields.hidden=!!profile;nameInput.disabled=!!profile;nameInput.required=!profile;}nameFields.addEventListener('input',showName);showName();function locked(){return !data?.open||Date.now()+offset>=Date.parse(data.cutoff);}function controls(){const closed=locked();btn.disabled=closed||busy;for(const k of keys)form.elements[k].disabled=closed||busy;nameInput.disabled=!!profile||closed||busy;if(closed&&data?.game){note.textContent=data.entry?'Predictions closed. Your entry is saved.':'Predictions closed 15 minutes before tipoff.';}}
function renderPrediction(d){sharePick.hidden=!d.game||!d.entry;if(!d.game){panel.hidden=true;form.hidden=true;gameLabel.textContent='';note.textContent=d.error||'No game confirmed today.';data=null;return;}form.hidden=false;offset=d.serverTime-Date.now();const changed=loadedGame!==d.game.id;data=d;profile=d.profile||d.username||profile;showName();panel.hidden=false;gameLabel.textContent='vs '+(d.game.opponent||'opponent')+' · closes '+new Date(d.cutoff).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT';if(changed){form.reset();if(d.entry)for(const k of keys)form.elements[k].value=d.entry[k];loadedGame=d.game.id;}btn.textContent=d.entry?'Update prediction':'Submit prediction';note.textContent=d.entry?'Prediction saved. You can edit until the cutoff.':'Enter your game prediction.';controls();}
async function refreshPrediction(){if(busy)return;try{const r=await fetch('/api/predictions',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();if(!busy)renderPrediction(d);}catch{if(data){data.open=false;controls();note.textContent='Predictions temporarily unavailable.';}}}
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||locked()||!form.reportValidity())return;const stats=Object.fromEntries(keys.map(k=>[k,Number(form.elements[k].value)]));busy=true;controls();try{const r=await fetch('/api/predictions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gameId:data.game.id,stats,username:username()})});const d=await r.json();if(!r.ok){if(r.status===409&&/closed/i.test(d.error||''))data.open=false;throw Error(d.error||'Could not save prediction.');}renderPrediction(d);note.textContent='✓ Prediction saved!';}catch(e){note.textContent=e.message;}finally{busy=false;controls();}});refreshPrediction();setInterval(refreshPrediction,120000);setInterval(()=>{if(data&&locked())controls();},1000);})();

(()=>{const board=$('league-board'),status=$('league-status'),results=$('league-results'),personal=$('league-personal');let data=null,period='season',last=0,loading=false;function render(){if(!data)return;const rows=data[period]||[];results.replaceChildren();for(const b of board.querySelectorAll('[data-league-tab]'))b.setAttribute('aria-pressed',String(b.dataset.leagueTab===period));if(!rows.length){results.textContent='No scored predictions yet.';}else{const t=document.createElement('table'),h=t.insertRow();for(const label of ['Rank','Player','Games','Points']){const th=document.createElement('th');th.textContent=label;h.append(th);}rows.forEach((r,i)=>{const row=t.insertRow();for(const val of [i+1,r.name,r.games,r.points])row.insertCell().textContent=String(val);});results.append(t);}personal.replaceChildren();if(data.personal){const p=document.createElement('p');p.textContent=data.personal.name+' · '+data.personal.points+' season points · '+data.personal.games+' games · '+data.personal.exact+' exact stats';personal.append(p);for(const h of data.personal.history||[]){const el=document.createElement('p');el.textContent=new Date(h.date).toLocaleDateString()+' · '+h.points+'/100 points · '+h.exact+' exact';const shareResult=document.createElement('button');shareResult.type='button';shareResult.className='league-share';shareResult.textContent='Share results ↗';shareResult.addEventListener('click',()=>openShare({kind:'result',gameId:h.gameId,date:fmt.format(new Date(h.date)).toUpperCase(),username:data.personal.name,stats:h.guess,actual:h.actual,points:h.points,exact:h.exact}));el.append(document.createTextNode(' · '),shareResult);personal.append(el);}}}async function load(force=false){if(loading)return;if(!force&&data&&Date.now()-last<30000){render();return;}loading=true;if(!data)status.textContent='Loading rankings…';try{const r=await fetch('/api/leaderboard',{cache:'no-store'});if(!r.ok)throw Error();data=await r.json();last=Date.now();status.textContent=data.pending?'Some game results are still being processed.':'';render();}catch{status.textContent='Rankings temporarily unavailable.';}finally{loading=false;}}board.addEventListener('toggle',()=>{if(board.open)load(true);});for(const b of board.querySelectorAll('[data-league-tab]'))b.addEventListener('click',()=>{period=b.dataset.leagueTab;render();load();});setInterval(()=>{if(board.open&&!document.hidden)load(true);},30000);})();

(()=>{const poll=document.getElementById('mvp-poll');if(!poll)return;const buttons=[...poll.querySelectorAll('[data-mvp-vote]')],total=document.getElementById('mvp-total'),note=document.getElementById('mvp-note');let busy=false,voted=false;
function render(d){voted=['yes','maybe','no'].includes(d.vote);total.textContent=d.total.toLocaleString()+' '+(d.total===1?'vote':'votes');for(const b of buttons){const k=b.dataset.mvpVote,p=d.total?Math.round(d.results[k]/d.total*100):0;b.style.setProperty('--vote-pct',voted?p+'%':'0%');b.querySelector('[data-mvp-pct]').textContent=voted&&d.total?p+'%':'';b.setAttribute('aria-pressed',String(d.vote===k));b.disabled=voted||busy;}note.textContent=voted?'Your vote is counted.':'';}
async function load(vote){if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);try{const r=await fetch('/api/poll?fresh='+encodeURIComponent(Date.now()+'-'+Math.random()),vote?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vote}),cache:'no-store'}:{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();busy=false;render(d);}catch{busy=false;note.textContent='Poll unavailable. Please try again.';if(!voted)buttons.forEach(b=>b.disabled=false);}}
const yes=buttons.find(b=>b.dataset.mvpVote==='yes');
function dodge(b){if(busy||voted||b===yes||b.disabled)return;const parent=b.parentNode;if(!parent||yes.parentNode!==parent)return;const placeholder=document.createComment('swap');parent.insertBefore(placeholder,yes);parent.insertBefore(yes,b);parent.insertBefore(b,placeholder);placeholder.remove();}
buttons.forEach(b=>{if(b!==yes)b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')dodge(b);});b.addEventListener('click',e=>{if(b!==yes&&e.detail!==0){dodge(b);return;}load(b.dataset.mvpVote);});});load();setInterval(()=>{if(!document.hidden)load();},60000);})();
