import { Request, Response } from 'express';
import Url from '../models/Url';
import { encodeId } from '../utils/base62';
import { redisClient } from '../config/redis';

/**
 * @route   POST /api/shorten
 * @desc    Create a new short URL (Horizontally Scalable)
 */
export const createShortUrl = async (req: Request, res: Response) => {
  try {
    const { originalUrl } = req.body;
    if (!originalUrl) return res.status(400).json({ error: 'Provide a valid URL' });

    // 1. ATOMIC INCREMENT: Get a globally unique ID from Redis
    const currentId = await redisClient.incr('url_counter');
    
    // 2. Encode to Base62
    const shortId = encodeId(currentId);

    // 3. Save to MongoDB
    const newUrl = new Url({ shortId, originalUrl });
    await newUrl.save();

    // 4. PRE-CACHE: Store it in Redis right away so the first read is lightning fast
    // We set an expiry (TTL) of 24 hours (86400 seconds) to manage memory
    await redisClient.setEx(`url:${shortId}`, 86400, originalUrl);

    return res.status(201).json({ 
      shortUrl: `http://short.ly/${shortId}`, 
      originalUrl 
    });

  } catch (error) {
    console.error('Creation error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @route   GET /:shortId
 * @desc    Redirect to original URL (Ultra-low latency Cache First)
 */
export const redirectUrl = async (req: Request, res: Response) => {
  try {
    const { shortId } = req.params;

    // 1. CHECK CACHE FIRST (The Redis layer)
    const cachedUrl = await redisClient.get(`url:${shortId}`);
    
    if (cachedUrl) {
      // CACHE HIT: We avoid the database entirely!
      return res.redirect(302, cachedUrl);
    }

    // 2. CACHE MISS: Fallback to MongoDB
    const urlRecord = await Url.findOne({ shortId });

    if (urlRecord) {
      // Update the cache for the next time someone clicks this link
      await redisClient.setEx(`url:${shortId}`, 86400, urlRecord.originalUrl);
      return res.redirect(302, urlRecord.originalUrl);
    } else {
      return res.status(404).json({ error: 'URL not found' });
    }

  } catch (error) {
    console.error('Redirect error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};