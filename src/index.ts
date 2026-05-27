import 'dotenv/config'; 
import express from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db';
import { connectRedis, redisClient } from './config/redis';
import urlRoutes from './routes/urlRoutes';
import { createApiLimiter } from './middleware/rateLimiter'; // <-- Import the new function
import { globalErrorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(express.json());

const startServer = async () => {
  // 1. Connect Databases FIRST
  await connectDB();
  await connectRedis();
  
  // 2. NOW apply the rate limiter, because Redis is fully awake and ready!
  app.use('/api/shorten', createApiLimiter());

  // 3. Mount your other routes
  app.use('/', urlRoutes);
  
  // 4. Centralized Production Error Handler
  app.use(globalErrorHandler);
  
  // 5. Start listening
  const server = app.listen(PORT, () => {
    console.log(`Production Node instance running on port ${PORT}`);
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received. Shutting down gracefully...');
    server.close(async () => {
      await redisClient.quit();
      process.exit(0);
    });
  });
};

startServer();