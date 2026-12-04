const {Redis}=require('@upstash/redis');
let client;
function getRedis(){if(!client){const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;if(!url||!token)throw Error('Poll storage not configured');client=new Redis({url,token});}return client;}
module.exports={getRedis};
