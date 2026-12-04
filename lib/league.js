const crypto=require('node:crypto');
const adjectives=['Swift','Golden','Cosmic','Royal','Silver','Lucky','Mighty','Blue','Green','Orange','Purple','Bright','Turbo','Super','Stellar','Lunar','Solar','Galactic','Epic','Electric','Silent','Flying','Rapid','Frosty'];
const nouns=['Alien','Hooper','Spur','Rocket','Comet','Star','Dunk','Swish','Rebound','Block','Assist','Orbit','Galaxy','Meteor','Basket','Ranger','Falcon','Tiger','Wolf','Eagle','Panther','Hawk','Phoenix','Dragon'];
const fields=['PTS','REB','AST','BLK','STL'];
// Conservative public-handle policy. ASCII only; normalize common filter evasions.
function legacyName(name){return typeof name==='string'&&adjectives.some(a=>nouns.some(n=>new RegExp('^'+a+n+'[0-9]{0,4}$').test(name)));}
const blocked=['fuck','fuk','fck','phuck','fuc','shit','sh1t','bitch','biatch','bich','cunt','kunt','nigger','nigga','nigg','negro','fagg','fag','dyke','chink','wetback','retard','tranny','whore','slut','porn','hentai','xxx','rape','rapist','molest','pedophile','pedo','incest','dildo','penis','vagina','pussy','cock','dick','cumshot','cum','jizz','semen','boobs','tits','anal','anus','asshole','bastard','motherf','killyourself','kys','killall','heilhitler','hitler','nazi','kkk','whitepower','whitesuprem','terrorist','suicide','onlyfans','discord','telegram','snapchat','instagram','tiktok','whatsapp','http','www','dotcom','gmail','outlook','yahoo','admin','moderator','official','staff','support','webmaster','iswembyplayingtonight','victorwembanyama','wembanyamaofficial','nbaofficial','spursofficial'];
function nameError(name){
 if(typeof name!=='string'||!/^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(name))return 'Use 3–20 characters: start with a letter, then letters, numbers or underscores.';
 if(/__|_$|\d{5,}/.test(name))return 'Avoid repeated underscores or long strings of numbers.';
 const plain=name.toLowerCase().replace(/_/g,''),letters=plain.replace(/\d/g,''),leet=plain.replace(/[01345789]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g'}[c]));
 const variants=[plain,letters,leet,...[plain,letters,leet].map(x=>x.replace(/(.)\1+/g,'$1'))];
 if(!/^(?:wembygoat|basketballfan)(?:[0-9]{0,4})$/i.test(plain)&&blocked.some(w=>variants.some(v=>v.includes(w))))return 'Choose a different, family-friendly username.';
 if(/^(?:wemby|wembanyama|victorwembanyama|nba|spurs|sanantoniospurs|system|root|owner|anonymous|fan\d*)$/i.test(plain))return 'That username is reserved. Choose another.';
 return '';
}
function validName(name){return legacyName(name)||!nameError(name);}
function score(guess,actual){return fields.reduce((a,k)=>a+Math.max(0,20-5*Math.abs(guess[k]-actual[k])),0);}
function season(date){const d=new Date(date);return d.getUTCFullYear()+(d.getUTCMonth()>=9?1:0);}
async function redis(command){const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Storage unavailable');const j=await r.json();if(j.error)throw Error('Storage unavailable');return j.result;}
const id=t=>crypto.createHash('sha256').update(t).digest('hex');
function token(req){return String(req.headers.cookie||'').match(/(?:^|;\s*)wemby_guess=([a-f0-9]{64})(?:;|$)/)?.[1]||'';}
module.exports={adjectives,nouns,fields,validName,nameError,score,season,redis,id,token};
