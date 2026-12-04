const crypto=require('node:crypto');
const adjectives=['Swift','Golden','Cosmic','Royal','Silver','Lucky','Mighty','Blue','Green','Orange','Purple','Bright','Turbo','Super','Stellar','Lunar','Solar','Galactic','Epic','Electric','Silent','Flying','Rapid','Frosty'];
const nouns=['Alien','Hooper','Spur','Rocket','Comet','Star','Dunk','Swish','Rebound','Block','Assist','Orbit','Galaxy','Meteor','Basket','Ranger','Falcon','Tiger','Wolf','Eagle','Panther','Hawk','Phoenix','Dragon'];
const fields=['PTS','REB','AST','BLK','STL'];
function validName(name){return typeof name==='string'&&adjectives.some(a=>nouns.some(n=>new RegExp('^'+a+n+'[0-9]{0,4}$').test(name)));}
function score(guess,actual){return fields.reduce((a,k)=>a+Math.max(0,20-5*Math.abs(guess[k]-actual[k])),0);}
function season(date){const d=new Date(date);return d.getUTCFullYear()+(d.getUTCMonth()>=9?1:0);}
async function redis(command){const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Storage unavailable');const j=await r.json();if(j.error)throw Error('Storage unavailable');return j.result;}
const id=t=>crypto.createHash('sha256').update(t).digest('hex');
function token(req){return String(req.headers.cookie||'').match(/(?:^|;\s*)wemby_guess=([a-f0-9]{64})(?:;|$)/)?.[1]||'';}
module.exports={adjectives,nouns,fields,validName,score,season,redis,id,token};
