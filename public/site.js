const states={yes:['YES.','The alien has been cleared for takeoff.','PLAYING','#17603a'],no:['NO.','Basketball has been temporarily cancelled.','OUT','#a52a2a'],off:['NO GAME.','Go spend time with your family.','OFF DAY','#232323'],questionable:['MAYBE.','San Antonio is collectively holding its breath.','QUESTIONABLE','#926000']};
const $=id=>document.getElementById(id);const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'long',month:'long',day:'numeric'});const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
async function refresh(){ $('date').textContent=fmt.format(new Date()).toUpperCase()+' · CENTRAL TIME';try{const r=await fetch('/api/status',{cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();const contact=$("contact");if(data.contactEmail&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)){contact.href="mailto:"+data.contactEmail;contact.hidden=false;}else{contact.hidden=true;}const valid=data.updatedAt&&day(new Date(data.updatedAt))===day(new Date());const s=valid&&states[data.status]?states[data.status]:['TBD.','The basketball gods have not spoken yet.','AWAITING TODAY’S UPDATE','#232323'];render(s);$('updated').textContent=valid?'Last updated '+new Date(data.updatedAt).toLocaleTimeString('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'})+' CT · Manually maintained':'Today’s status has not been published yet.';}catch{render(['TBD.','The signal from outer space is unavailable.','STATUS UNAVAILABLE','#232323']);$('updated').textContent='Please check back shortly.';}}
function isChristmasSeason(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'}).formatToParts(new Date());return Number(parts.find(p=>p.type==='month').value)===12&&Number(parts.find(p=>p.type==='day').value)<=25;}
function render(s){const status=$('status');if(s[0]==='YES.'&&isChristmasSeason()){if(!status.querySelector('.y-letter'))status.innerHTML='<span class="y-letter">Y<span class="santa-hat" aria-hidden="true"></span></span>ES.';}else{status.textContent=s[0];}$('status').classList.toggle('long',s[0].length>5);$('joke').textContent=s[1];$('tag').textContent=s[2];document.documentElement.style.setProperty('--accent',s[3]);}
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
$('share').addEventListener('click',async()=>{
  const generation=++shareGeneration;
  shareSnapshot={status:$('status').textContent==='…'?'TBD.':$('status').textContent,joke:$('joke').textContent,date:fmt.format(new Date()).toUpperCase()};
  shareFile=null;control('[data-native]').disabled=true;control('[data-save]').disabled=true;control('[data-preview]').removeAttribute('src');feedback.textContent='Creating your card…';
  if(!shareDialog.open)shareDialog.showModal();
  try{const file=await makeShareCard(shareSnapshot);if(generation!==shareGeneration||!shareDialog.open)return;shareFile=file;if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=URL.createObjectURL(file);control('[data-preview]').src=shareObjectUrl;control('[data-save]').disabled=false;const supported=!!navigator.share&&!!navigator.canShare&&navigator.canShare({files:[file]});control('[data-native]').disabled=!supported;control('[data-native]').hidden=!supported;feedback.textContent=supported?'Share your card directly or save it for later.':'Save your image and upload it to your favorite app.';}catch{feedback.textContent='Could not create the image. You can still copy the link.';}
});
control('[data-close]').addEventListener('click',()=>shareDialog.close());
shareDialog.addEventListener('close',()=>{shareGeneration++;if(shareObjectUrl){URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=null;}shareFile=null;});
control('[data-native]').addEventListener('click',async()=>{if(!shareFile)return;try{await navigator.share({files:[shareFile],title:document.title,text:'Is Wemby playing tonight? '+shareSnapshot.status+' '+location.origin});}catch(e){if(e.name!=='AbortError')feedback.textContent='Sharing is unavailable. Try Save image instead.';}});
control('[data-save]').addEventListener('click',()=>{if(!shareFile||!shareObjectUrl)return;const a=document.createElement('a');a.href=shareObjectUrl;a.download=shareFile.name;document.body.append(a);a.click();a.remove();feedback.textContent='Image ready to save.';});
control('[data-copy]').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin);feedback.textContent='✓ Link copied.';}catch{feedback.textContent=location.origin;}});
refresh();setInterval(refresh,30000);

function safeAdUrl(v){if(v==='/preview.png'||v==='/')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
async function refreshAds(){try{const r=await fetch('/api/ads',{cache:'no-store'});if(!r.ok)return;const ads=await r.json();for(const el of document.querySelectorAll('[data-ad]')){const a=ads[el.dataset.ad],link=el.querySelector('a'),img=el.querySelector('img');if(!a?.enabled||!safeAdUrl(a.image)||!safeAdUrl(a.link)){el.hidden=true;img.removeAttribute('src');continue;}link.setAttribute('href',a.link);if(img.getAttribute('src')!==a.image){el.hidden=true;img.onload=()=>{if(img.getAttribute('src')===a.image)el.hidden=false;};img.onerror=()=>{el.hidden=true;};img.src=a.image;}else if(img.complete&&img.naturalWidth)el.hidden=false;}}catch{}}
refreshAds();setInterval(refreshAds,30000);

(function(){
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let layer;
function syncSnow(){
 if(!isChristmasSeason()||motion.matches){if(layer){layer.remove();layer=null;}return;}
 if(layer)return;
 layer=document.createElement('div');layer.className='christmas-snow';layer.setAttribute('aria-hidden','true');
 const style=document.createElement('style');style.textContent='.christmas-snow{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}.christmas-snow~.shell{position:relative;z-index:1}.christmas-snow span{position:absolute;top:-10px;left:var(--x);width:var(--size);height:var(--size);border-radius:50%;background:#fff;box-shadow:0 0 0 .65px rgba(130,153,164,.32);opacity:var(--opacity);animation:christmas-fall var(--duration) var(--delay) linear infinite}@keyframes christmas-fall{0%{transform:translate3d(0,0,0)}50%{transform:translate3d(var(--drift),52vh,0)}100%{transform:translate3d(0,calc(100vh + 20px),0)}}@media(prefers-reduced-motion:reduce){.christmas-snow{display:none}}';
 layer.append(style);
 for(let i=0;i<(innerWidth<600?24:42);i++){
 const f=document.createElement('span'),d=15+Math.random()*17;
 for(const [k,v] of Object.entries({x:Math.random()*100+'%',size:2+Math.random()*4+'px',duration:d+'s',delay:-Math.random()*d+'s',drift:Math.random()*64-32+'px',opacity:.38+Math.random()*.42}))f.style.setProperty('--'+k,v);
 layer.append(f);
 }
 document.body.prepend(layer);
}
syncSnow();setInterval(syncSnow,60000);if(motion.addEventListener)motion.addEventListener('change',syncSnow);
})();
