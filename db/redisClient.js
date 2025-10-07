const { createClient } = require("redis");
const dotenv = require("dotenv");

dotenv.config();

let redisClient;

async function connectRedis() {
    if (process.env.ENABLE_REDIS === "false" || process.env.ENABLE_REDIS === "0") {
        return null;
    }
    if (redisClient && redisClient.isOpen) return redisClient;

    const url = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || "127.0.0.1"}:${process.env.REDIS_PORT || "6379"}`;

    redisClient = createClient({ url });

    redisClient.on("error", (err) => {
        console.error("Redis Client Error:", err);
    });

    await redisClient.connect();
    return redisClient;
}

function getRedisClient() {
    if (process.env.ENABLE_REDIS === "false" || process.env.ENABLE_REDIS === "0") {
        throw new Error("Redis disabled via ENABLE_REDIS env");
    }
    if (!redisClient || !redisClient.isOpen) {
        throw new Error("Redis client is not connected. Call connectRedis() first.");
    }
    return redisClient;
}

module.exports = { connectRedis, getRedisClient };


