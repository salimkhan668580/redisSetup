var jwt = require('jsonwebtoken');
const { getRedisClient } = require("../db/redisClient");
const generateOtp = () => {
  return Math.floor(1000 + Math.random() * 9000);
};


const generateToken=async (data)=>{
  const token= jwt.sign({
  data: data
}, 'secret', { expiresIn: '1h' });
console.log(token);
return token
}


async function redisGetSafe(key){
  try {
      if (process.env.ENABLE_REDIS === "false" || process.env.ENABLE_REDIS === "0") return null;
      const client = getRedisClient();
      return await client.get(key);
  } catch (err) {
      return null;
  }
}

async function redisSetSafe(key, value, ttlSeconds){
  try {
      if (process.env.ENABLE_REDIS === "false" || process.env.ENABLE_REDIS === "0") return;
      const client = getRedisClient();
      await client.set(key, value, { EX: ttlSeconds });
  } catch (err) {
      // ignore cache set errors
  }
}


module.exports = { generateOtp,generateToken,redisGetSafe,redisSetSafe };


