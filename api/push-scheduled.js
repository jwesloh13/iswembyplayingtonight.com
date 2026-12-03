const {read}=require('../lib/status'),{deliver}=require('../lib/push');
module.exports=async function(req,res){if(process.env.VERCEL_ENV!=='production'){res.statusCode=204;return res.end();}try{await deliver(await read());res.statusCode=204;res.end();}catch{res.statusCode=503;res.end('Notification check unavailable');}};
