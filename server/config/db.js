import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log(`MongoDB Atlas connected: ${mongoose.connection.host} (db: ${mongoose.connection.name})`);
  return { mode: 'atlas', host: mongoose.connection.host, db: mongoose.connection.name };
}
