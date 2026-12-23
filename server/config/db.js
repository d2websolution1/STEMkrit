import mongoose from 'mongoose';

const globalCache = globalThis.__stemkritMongoose || { conn: null, promise: null };
globalThis.__stemkritMongoose = globalCache;

export async function connectDB() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return {
      mode: 'atlas',
      host: mongoose.connection.host,
      db: mongoose.connection.name,
    };
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not set in environment variables');
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 15000,
      })
      .then((m) => m);
  }

  globalCache.conn = await globalCache.promise;
  return {
    mode: 'atlas',
    host: mongoose.connection.host,
    db: mongoose.connection.name,
  };
}
