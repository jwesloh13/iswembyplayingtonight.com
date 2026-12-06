(()=>{'use strict';
const root=document.documentElement, dateFormat=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'numeric',day:'numeric'});
function christmas(now){const p=dateFormat.formatToParts(now);return p.find(x=>x.type==='month').value==='12'&&p.find(x=>x.type==='day').value==='25';}
let decorations=null;
const colors=['#ff5353','#ffe07b','#48e7a0','#6ab9ff','#ff86db'];
function node(tag,cls){const e=document.createElement(tag);e.className=cls;return e;}
function build(){
 const layer=node('div','xmas-decor');layer.setAttribute('aria-hidden','true');
 const lights=node('div','xmas-lights');for(let i=0;i<32;i++){const b=node('i','xmas-bulb');b.style.setProperty('--bulb',colors[i%colors.length]);b.style.setProperty('--phase',String(i%7*.43)+'s');lights.append(b);}layer.append(lights);
 for(const side of ['left','right']){const tree=node('div','xmas-tree xmas-tree-'+side);const star=node('span','xmas-star');star.textContent='★';tree.append(star);for(let j=0;j<3;j++){const branch=node('span','xmas-branch');branch.style.setProperty('--tier',j);tree.append(branch);}for(let i=0;i<15;i++){const bulb=node('i','xmas-ornament');const y=24+i*4.2;const spread=(y-12)*.46;bulb.style.left=(50+Math.sin(i*2.4)*spread)+'%';bulb.style.top=y+'%';bulb.style.setProperty('--bulb',colors[(i+(side==='right'?2:0))%5]);bulb.style.setProperty('--phase',i%5*.6+'s');tree.append(bulb);}const trunk=node('span','xmas-trunk');tree.append(trunk);layer.append(tree);}
 for(let i=0;i<38;i++){const flake=node('i','xmas-flake');flake.textContent=i%3===0?'❄':'•';flake.style.left=(i*29.37%100)+'%';flake.style.setProperty('--fall',(12+i%8*2)+'s');flake.style.setProperty('--delay',(-i*1.37)+'s');flake.style.fontSize=(8+i%5*3)+'px';layer.append(flake);}
 const banner=node('div','xmas-banner');banner.setAttribute('aria-label','Merry Christmas');banner.textContent='✦  MERRY CHRISTMAS, WEMBY FANS!  ✦';
 const main=document.querySelector('main');if(main)main.prepend(banner);
 document.body.append(layer);return {layer,banner};
}
function sync(){const active=christmas(new Date())||new URLSearchParams(location.search).get('preview')==='christmas';root.classList.toggle('christmas-day',active);if(active&&!decorations)decorations=build();if(!active&&decorations){decorations.layer.remove();decorations.banner.remove();decorations=null;}const theme=document.querySelector('meta[name="theme-color"]');if(theme)theme.content=active?'#103b2b':'#f7f5ef';}
sync();setInterval(sync,1000);document.addEventListener('visibilitychange',sync);
})();
(()=>{'use strict';
const root=document.documentElement,fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',month:'2-digit',day:'2-digit',year:'numeric'});
const themes={'12-24':'eve','12-31':'nye','01-01':'newyear','01-04':'birthday'};
const labels={eve:'CHRISTMAS EVE',nye:'COUNTDOWN TO 2027',newyear:'HAPPY NEW YEAR, WEMBY FANS!',birthday:'HAPPY 23RD BIRTHDAY, WEMBY!'};
let current='',layer,banner,clock;
function dateTheme(now){const p=Object.fromEntries(fmt.formatToParts(now).map(x=>[x.type,x.value]));return themes[p.month+'-'+p.day]||'';}
function build(t){layer=document.createElement('div');layer.className='event-decor';layer.setAttribute('aria-hidden','true');banner=document.createElement('div');banner.className='event-banner';const label=document.createElement('strong');label.textContent=labels[t];banner.append(label);if(t==='eve'||t==='nye'){clock=document.createElement('span');clock.className='event-clock';banner.append(clock);}if(t==='birthday'){const sub=document.createElement('span');sub.textContent='23 YEARS • THE ALIEN ERA';banner.append(sub);}if(t==='newyear'){const sub=document.createElement('span');sub.textContent='2027 • A NEW YEAR IN THE ALIEN ERA';banner.append(sub);}document.querySelector('main')?.prepend(banner);
for(let i=0;i<36;i++){const el=document.createElement('i');el.className='event-particle';el.style.setProperty('--x',(i*29.37%100)+'%');el.style.setProperty('--delay',(-i*.61)+'s');el.style.setProperty('--duration',(8+i%9)+'s');el.style.setProperty('--c',['#dfbd72','#f7ebc8','#b2bccb','#6ee7a1','#b7a4ff'][i%5]);el.textContent=t==='eve'?'❄':t==='birthday'&&i%5===0?'✦':t==='nye'?'✧':'▪';layer.append(el);}
if(t==='birthday'){for(let i=0;i<8;i++){const el=document.createElement('i');el.className='event-balloon';el.style.left=(i<4?2+i*4:82+(i-4)*4)+'%';el.style.bottom=(12+i%4*12)+'%';el.style.setProperty('--c',['#62e8a1','#bba7ff','#e6ebef','#a6ce64'][i%4]);layer.append(el);}}
if(t==='nye'){for(let i=0;i<5;i++){const el=document.createElement('i');el.className='event-firework';el.style.left=(10+i*20)+'%';el.style.top=(12+i%3*18)+'%';el.style.animationDelay=(-i*.7)+'s';layer.append(el);}}
document.body.append(layer);}
function sync(){const now=new Date(),preview=new URLSearchParams(location.search).get('preview'),t=preview==='christmas'?'':Object.hasOwn(labels,preview)?preview:dateTheme(now);if(t!==current){if(current)root.classList.remove('event-'+current);layer?.remove();banner?.remove();clock=null;current=t;if(t){root.classList.add('event-'+t);build(t);}}if(clock){const target=current==='eve'?new Date('2026-12-25T06:00:00Z'):new Date('2027-01-01T06:00:00Z');const n=Math.max(0,Math.floor((target-now)/1000));clock.textContent=(current==='eve'?'CHRISTMAS IN ':'MIDNIGHT IN ')+Math.floor(n/3600).toString().padStart(2,'0')+' : '+Math.floor(n/60%60).toString().padStart(2,'0')+' : '+(n%60).toString().padStart(2,'0');}}
sync();setInterval(sync,1000);
})();