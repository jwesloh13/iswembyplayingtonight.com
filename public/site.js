const states={yes:['YES.','The alien has been cleared for takeoff.','PLAYING','#17603a'],no:['NO.','Basketball has been temporarily cancelled.','OUT','#a52a2a'],off:['NO GAME.','Go spend time with your family.','OFF DAY','#232323'],questionable:['MAYBE.','San Antonio is collectively holding its breath.','QUESTIONABLE','#926000']};
const $=id=>document.getElementById(id);const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'long',month:'long',day:'numeric'});const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
async function refresh(){ $('date').textContent=fmt.format(new Date()).toUpperCase()+' · CENTRAL TIME';try{const r=await fetch('/api/status',{cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();const contact=$("contact");if(data.contactEmail&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)){contact.href="mailto:"+data.contactEmail;contact.hidden=false;}else{contact.hidden=true;}const valid=data.updatedAt&&day(new Date(data.updatedAt))===day(new Date());const s=valid&&states[data.status]?states[data.status]:['TBD.','The basketball gods have not spoken yet.','AWAITING TODAY’S UPDATE','#232323'];render(s);$('updated').textContent=valid?'Last updated '+new Date(data.updatedAt).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT · '+(data.source==='automatic'?'ESPN':'Manual override')+(data.reason&&data.source==='automatic'?' · '+data.reason:''):'Today’s status has not been published yet.';}catch{render(['TBD.','The signal from outer space is unavailable.','STATUS UNAVAILABLE','#232323']);$('updated').textContent='Please check back shortly.';}}
function isChristmasSeason(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'}).formatToParts(new Date());return Number(parts.find(p=>p.type==='month').value)===12&&Number(parts.find(p=>p.type==='day').value)<=25;}
function render(s){const status=$('status');if(s[0]==='YES.'&&isChristmasSeason()){if(!status.querySelector('.snow-letter')){status.innerHTML=['Y','E','S'].map(letter=>'<span class="snow-letter'+(letter==='Y'?' y-letter':'')+'" style="position:relative;display:inline-block">'+letter+'<span class="snow-baseline" aria-hidden="true" style="display:inline-block;width:0;height:0;letter-spacing:0;vertical-align:baseline"></span><canvas class="snow-cap" aria-hidden="true" style="position:absolute;pointer-events:none;z-index:1"></canvas>'+(letter==='Y'?'<span class="santa-hat" aria-hidden="true" style="z-index:2"></span>':'')+'</span>').join('')+'.';fitLetterSnow();}}else{status.textContent=s[0];}$('status').classList.toggle('long',s[0].length>5);$('joke').textContent=s[1];$('tag').textContent=s[2];document.documentElement.style.setProperty('--accent',s[3]);}
// Find the actual upper edges of the rendered font and draw snow that overlaps them.
function fitLetterSnow(){
  for(const el of document.querySelectorAll('#status .snow-letter')){
    const cap=el.querySelector('.snow-cap'),marker=el.querySelector('.snow-baseline'),font=getComputedStyle(el),size=parseFloat(font.fontSize),scale=240,ratio=size/scale;
    if(!size||!cap||!marker)continue;
    const w=300,h=260,base=222,left=20;
    const mask=document.createElement('canvas');mask.width=w;mask.height=h;
    const m=mask.getContext('2d',{willReadFrequently:true});if(!m)continue;
    m.font=font.fontWeight+' '+scale+'px '+font.fontFamily;m.textBaseline='alphabetic';m.fillText(el.firstChild.nodeValue,left,base);
    const pixels=m.getImageData(0,0,w,h).data;const tops=[];let min=h;
    for(let x=0;x<w;x++){let y=0;while(y<h&&pixels[(y*w+x)*4+3]<140)y++;tops[x]=y;if(y<min)min=y;}
    cap.width=w;cap.height=h;const g=cap.getContext('2d');if(!g)continue;
    const rect=el.getBoundingClientRect(),baseline=marker.getBoundingClientRect().bottom-rect.top;
    cap.style.width=w*ratio+'px';cap.style.height=h*ratio+'px';cap.style.left=-left*ratio+'px';cap.style.top=baseline-base*ratio+'px';
    // Each separate high ridge receives a cap; the valley of Y is left clear.
    const runs=[];let run=[];
    for(let x=0;x<w;x++){if(tops[x]<=min+28){run.push([x,tops[x]]);}else if(run.length){if(run.length>=8)runs.push(run);run=[];}}
    if(run.length>=8)runs.push(run);
    for(const ridge of runs){
      const a=ridge[0],b=ridge[ridge.length-1];g.beginPath();g.moveTo(a[0]-2,a[1]+5);
      for(let i=0;i<ridge.length;i++){const [x,y]=ridge[i];const taper=Math.min(1,(i+1)/5,(ridge.length-i)/5);const puff=9+5*Math.sin(i*.14)**2;g.lineTo(x,y-puff*taper);}
      g.lineTo(b[0]+2,b[1]+5);
      for(let i=ridge.length-1;i>=0;i--){const [x,y]=ridge[i];g.lineTo(x,y+5+3*Math.sin(i*.19)**2);}
      g.closePath();g.fillStyle='#fffdf9';g.fill();g.strokeStyle='#c6d5dc';g.lineWidth=1.6;g.lineJoin='round';g.stroke();
    }
  }
}
window.addEventListener('resize',fitLetterSnow);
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
async function makeShareCard(s){
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
  const colors={'YES.':['#c9fa55','#21381f'],'NO.':['#ff7464','#491e2c'],'NO GAME.':['#d5d9e7','#34354b'],'MAYBE.':['#ffd75a','#493715'],'TBD.':['#d5d9e7','#34354b']};
  const [accent,deep]=colors[s.status]||colors['TBD.'];
  g.fillStyle='#101217';g.fillRect(0,0,1080,1350);
  g.save();g.translate(840,570);g.rotate(-.32);for(let i=0;i<7;i++){g.strokeStyle=i%2?deep:accent;g.globalAlpha=i%2?.65:.2;g.lineWidth=45;g.beginPath();g.ellipse(0,0,150+i*83,110+i*66,0,0,Math.PI*2);g.stroke();}g.restore();
  g.fillStyle=accent;g.fillRect(0,0,1080,19);g.fillRect(0,1331,1080,19);
  cardText(g,'THE DAILY WEMBY CHECK',70,88,940,28,'700',accent);
  cardText(g,s.date,70,135,940,30,'400','#d4d7dc');
  cardText(g,'IS WEMBY',70,250,940,108,'900');
  cardText(g,'PLAYING TONIGHT?',70,345,940,95,'900');
  try{if(!shareArt.complete)await shareArt.decode();if(shareArt.naturalWidth){const w=590,h=390,x=420,y=380;g.save();g.beginPath();g.roundRect(x,y,w,h,38);g.clip();g.fillStyle=deep;g.fillRect(x,y,w,h);const scale=Math.min(w/shareArt.naturalWidth,h/shareArt.naturalHeight);const iw=shareArt.naturalWidth*scale,ih=shareArt.naturalHeight*scale;g.drawImage(shareArt,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore();}}catch{}
  g.fillStyle=accent;g.save();g.translate(40,765);g.rotate(-.045);g.fillRect(0,0,1000,245);g.fillStyle='#101217';cardText(g,s.status,30,188,940,220,'900','#101217');g.restore();
  g.fillStyle='#fff';g.font='400 44px Arial,sans-serif';wrapCard(g,s.joke,70,1095,940,54);
  g.strokeStyle='#ffffff44';g.lineWidth=2;g.beginPath();g.moveTo(70,1202);g.lineTo(1010,1202);g.stroke();
  cardText(g,'iswembyplayingtonight.com',70,1266,940,42,'700',accent);
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');
  return new File([blob],'wemby-'+s.status.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'')+'.png',{type:'image/png'});
}
async function makeLeagueCard(s){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),lime='#c9fa55',dark='#101217',muted='#b9c1c4';
 const result=s.kind==='result';g.fillStyle=dark;g.fillRect(0,0,1080,1350);
 g.save();g.translate(920,220);g.rotate(-.3);for(let i=0;i<6;i++){g.strokeStyle=i%2?'#29442b':'#c9fa5533';g.lineWidth=34;g.beginPath();g.ellipse(0,0,100+i*73,75+i*56,0,0,Math.PI*2);g.stroke();}g.restore();
 g.fillStyle=lime;g.fillRect(0,0,1080,19);g.fillRect(0,1331,1080,19);
 cardText(g,'WEMBY PREDICTION LEAGUE',64,91,952,30,'700',lime);cardText(g,s.date,64,140,952,28,'400',muted);
 cardText(g,'MY WEMBY',64,250,952,108,'900');cardText(g,result?'RESULTS.':'PREDICTION.',64,350,952,103,'900');
 cardText(g,(s.opponent?'SPURS VS '+s.opponent+'  ·  ':'')+'@'+s.username,64,412,952,34,'700',lime);
 const labels={PTS:'POINTS',REB:'REBOUNDS',AST:'ASSISTS',BLK:'BLOCKS',STL:'STEALS'};
 if(result){
 g.fillStyle=lime;g.fillRect(64,454,952,230);cardText(g,'PREDICTION SCORE',92,504,896,28,'700',dark);cardText(g,String(s.points)+'/100',88,646,896,132,'900',dark);
 cardText(g,'STAT',78,738,250,24,'700',muted);cardText(g,'MY PICK',385,738,220,24,'700',muted);cardText(g,'ACTUAL',640,738,200,24,'700',muted);cardText(g,'OFF BY',864,738,145,24,'700',muted);
 Object.keys(labels).forEach((k,i)=>{const y=758+i*82;g.fillStyle='#20262b';g.fillRect(64,y,952,72);cardText(g,labels[k],78,y+46,280,27,'700');cardText(g,String(s.stats[k]),385,y+49,200,40,'900');cardText(g,String(s.actual[k]),640,y+49,180,40,'900',lime);cardText(g,String(Math.abs(s.stats[k]-s.actual[k])),864,y+49,140,40,'900');});
 cardText(g,s.exact+' OF 5 STATS EXACT',64,1210,952,30,'700',lime);
 }else{
 const tiles=[['PTS',64,460,952,248],['REB',64,730,466,180],['AST',550,730,466,180],['BLK',64,930,466,180],['STL',550,930,466,180]];
 for(const [k,x,y,w,h] of tiles){g.fillStyle=k==='PTS'?lime:'#20262b';g.fillRect(x,y,w,h);cardText(g,labels[k],x+27,y+43,w-54,25,'700',k==='PTS'?dark:muted);cardText(g,String(s.stats[k]),x+24,y+h-25,w-48,k==='PTS'?170:110,'900',k==='PTS'?dark:'#fff');}
 cardText(g,'MAKE YOUR PICKS  ·  FREE TO PLAY',64,1205,952,26,'700',muted);}
 cardText(g,'iswembyplayingtonight.com',64,1294,952,39,'700',lime);
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');return new File([blob],'wemby-'+s.kind+'-'+s.gameId+'.png',{type:'image/png'});
}
async function openShare(snapshot){
 const generation=++shareGeneration;shareSnapshot=snapshot;shareFile=null;control('[data-native]').disabled=true;control('[data-save]').disabled=true;control('[data-preview]').removeAttribute('src');
 const league=!!snapshot.kind;control('#share-heading').textContent=snapshot.kind==='result'?'Share your results':league?'Share your prediction':'Share tonight’s status';control('[data-preview]').alt=league?'Your Wemby league share card':'Generated Wemby status share card';feedback.textContent='Creating your card…';
 if(!shareDialog.open)shareDialog.showModal();
 try{const file=await (league?makeLeagueCard(snapshot):makeShareCard(snapshot));if(generation!==shareGeneration||!shareDialog.open)return;shareFile=file;if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=URL.createObjectURL(file);control('[data-preview]').src=shareObjectUrl;control('[data-save]').disabled=false;const supported=!!navigator.share&&!!navigator.canShare&&navigator.canShare({files:[file]});control('[data-native]').disabled=!supported;control('[data-native]').hidden=!supported;feedback.textContent=supported?'Share your card directly or save it for later.':'Save your image and upload it to your favorite app.';}catch{feedback.textContent='Could not create the image. You can still copy the link.';}
}
$('share').addEventListener('click',()=>openShare({status:$('status').textContent==='…'?'TBD.':$('status').textContent,joke:$('joke').textContent,date:fmt.format(new Date()).toUpperCase()}));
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

(()=>{const panel=$('prediction-panel'),form=$('prediction-form'),note=$('prediction-note'),gameLabel=$('prediction-game'),btn=form.querySelector('button'),keys=['PTS','REB','AST','BLK','STL'];let data=null,busy=false,offset=0,loadedGame=null,profile=null;const sharePick=$('share-prediction');sharePick.addEventListener('click',()=>{if(!data?.entry||!data.game)return;openShare({kind:'prediction',stats:{...data.entry},username:data.username||data.profile||profile||'Fan',gameId:data.game.id,opponent:data.game.opponent,date:fmt.format(new Date(data.game.date)).toUpperCase()});});const nameFields=$('league-name-fields'),namePreview=$('league-name-preview');const username=()=>profile||$('league-adjective').value+$('league-noun').value+$('league-number').value;function showName(){namePreview.textContent='Playing as '+username();nameFields.hidden=!!profile;}nameFields.addEventListener('input',showName);showName();function locked(){return !data?.open||Date.now()+offset>=Date.parse(data.cutoff);}function controls(){const closed=locked();btn.disabled=closed||busy;for(const k of keys)form.elements[k].disabled=closed||busy;if(closed&&data?.game){note.textContent=data.entry?'Predictions closed. Your entry is saved.':'Predictions closed 15 minutes before tipoff.';}}
function renderPrediction(d){sharePick.hidden=!d.game||!d.entry;if(!d.game){panel.hidden=false;form.hidden=true;gameLabel.textContent='';note.textContent=d.error||'No game confirmed today.';data=null;return;}form.hidden=false;offset=d.serverTime-Date.now();const changed=loadedGame!==d.game.id;data=d;profile=d.profile||d.username||profile;showName();panel.hidden=false;gameLabel.textContent='vs '+(d.game.opponent||'opponent')+' · closes '+new Date(d.cutoff).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT';if(changed){form.reset();if(d.entry)for(const k of keys)form.elements[k].value=d.entry[k];loadedGame=d.game.id;}btn.textContent=d.entry?'Update prediction':'Submit prediction';note.textContent=d.entry?'Prediction saved. You can edit until the cutoff.':'Enter your game prediction.';controls();}
async function refreshPrediction(){if(busy)return;try{const r=await fetch('/api/predictions',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();if(!busy)renderPrediction(d);}catch{if(data){data.open=false;controls();note.textContent='Predictions temporarily unavailable.';}}}
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||locked()||!form.reportValidity())return;const stats=Object.fromEntries(keys.map(k=>[k,Number(form.elements[k].value)]));busy=true;controls();try{const r=await fetch('/api/predictions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gameId:data.game.id,stats,username:username()})});const d=await r.json();if(!r.ok){if(r.status===409&&/closed/i.test(d.error||''))data.open=false;throw Error(d.error||'Could not save prediction.');}renderPrediction(d);note.textContent='✓ Prediction saved!';}catch(e){note.textContent=e.message;}finally{busy=false;controls();}});refreshPrediction();setInterval(refreshPrediction,120000);setInterval(()=>{if(data&&locked())controls();},1000);})();

(()=>{const board=$('league-board'),status=$('league-status'),results=$('league-results'),personal=$('league-personal');let data=null,period='season',last=0;function render(){if(!data)return;const rows=data[period]||[];results.replaceChildren();for(const b of board.querySelectorAll('[data-league-tab]'))b.setAttribute('aria-pressed',String(b.dataset.leagueTab===period));if(!rows.length){results.textContent='No scored predictions yet.';}else{const t=document.createElement('table'),h=t.insertRow();for(const label of ['Rank','Player','Games','Points']){const th=document.createElement('th');th.textContent=label;h.append(th);}rows.forEach((r,i)=>{const row=t.insertRow();for(const val of [i+1,r.name,r.games,r.points])row.insertCell().textContent=String(val);});results.append(t);}personal.replaceChildren();if(data.personal){const p=document.createElement('p');p.textContent=data.personal.name+' · '+data.personal.points+' season points · '+data.personal.games+' games · '+data.personal.exact+' exact stats';personal.append(p);for(const h of data.personal.history||[]){const el=document.createElement('p');el.textContent=new Date(h.date).toLocaleDateString()+' · '+h.points+'/100 points · '+h.exact+' exact';const shareResult=document.createElement('button');shareResult.type='button';shareResult.className='league-share';shareResult.textContent='Share results ↗';shareResult.addEventListener('click',()=>openShare({kind:'result',gameId:h.gameId,date:fmt.format(new Date(h.date)).toUpperCase(),username:data.personal.name,stats:h.guess,actual:h.actual,points:h.points,exact:h.exact}));el.append(document.createTextNode(' · '),shareResult);personal.append(el);}}}async function load(){if(data&&Date.now()-last<120000){render();return;}status.textContent='Loading rankings…';try{const r=await fetch('/api/leaderboard');if(!r.ok)throw Error();data=await r.json();last=Date.now();status.textContent='';render();}catch{status.textContent='Rankings temporarily unavailable.';}}board.addEventListener('toggle',()=>{if(board.open)load();});for(const b of board.querySelectorAll('[data-league-tab]'))b.addEventListener('click',()=>{period=b.dataset.leagueTab;load();});})();
