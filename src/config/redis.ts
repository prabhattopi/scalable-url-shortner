import { createClient } from 'redis';

export const redisClient = createClient({
  url: process.env.REDIS_URL as string || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));
redisClient.on('connect', () => console.log('Redis Connected Successfully'));

export const connectRedis = async () => {
  await redisClient.connect();
  
  // Optional: Initialize our counter at 1,000,000 if it doesn't exist yet
  const exists = await redisClient.exists('url_counter');
  if (!exists) {
    await redisClient.set('url_counter', 1000000);
  }
};