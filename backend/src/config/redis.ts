import { Redis, type RedisOptions } from "ioredis";

const baseOptions: RedisOptions = {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy(times) {
    if (times > 5) return null;
    return Math.min(times * 500, 3000);
  },
};

const redisUrl = process.env.REDIS_URL?.trim();

const redis: Redis = redisUrl
  ? new Redis(redisUrl, {
      ...baseOptions,
      tls: redisUrl.startsWith("rediss://") ? {} : undefined,
    })
  : new Redis({
      ...baseOptions,
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT) || 6379,
    });

redis.on("error", (err: Error) => {
  console.error("[Redis] error:", err.message);
});

redis.on("connect", () => {
  console.log("[Redis] connected");
});

export default redis;
