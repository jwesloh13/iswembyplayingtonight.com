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