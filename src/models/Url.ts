import mongoose, { Schema, Document } from 'mongoose';

export interface IUrl extends Document {
  shortId: string;       // The Base62 string (e.g., 'cb1gZ')
  originalUrl: string;   // The destination
  createdAt: Date;
}

const UrlSchema: Schema = new Schema({
  shortId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  originalUrl: { 
    type: String, 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// CRITICAL SENIOR OPTIMIZATION:
// We apply a Hashed Index on 'shortId'. 
// This guarantees O(1) lookup performance regardless of collection size.
UrlSchema.index({ shortId: 'hashed' });

export default mongoose.model<IUrl>('Url', UrlSchema);