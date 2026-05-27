import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../config/redis';

// Wrap this in a function so we control EXACTLY when it initializes
export const createApiLimiter = () => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: (...args: string[]) => redisClient.sendCommand(args),
    }),
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: {
      error: 'Too many URLs generated from this IP, please try again after 15 minutes.'
    },
    standardHeaders: true, 
    legacyHeaders: false, 
  });
};