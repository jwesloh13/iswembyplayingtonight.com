const crypto=require('node:crypto'),L=require('./league');
function token(req){return String(req.headers.cookie||'').match(/(?:^|;\s*)wemby_fan=([a-f0-9]{64})(?:;|$)/)?.[1]||'';}
function name(id){const h=crypto.createHash('sha256').update(String(id)).digest();return L.adjectives[h[0]%L.adjectives.length]+L.nouns[h[1]%L.nouns.length]+String(h.readUInt16BE(2)%10000).padStart(4,'0');}
function ensure(req,res){let t=token(req);if(!t){t=crypto.randomBytes(32).toString('hex');res.setHeader('Set-Cookie','wemby_fan='+t+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000');req.headers.cookie=(req.headers.cookie||'')+'; wemby_fan='+t;}const id=L.id(t);return {token:t,id,name:name(id)};}
module.exports={token,name,ensure};