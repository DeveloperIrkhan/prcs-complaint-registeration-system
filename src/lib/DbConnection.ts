import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalForMongoose.mongooseCache ??= {
  conn: null,
  promise: null
});

export default async function ConnectDbAsync() {
  if (cache.conn) return cache.conn;

  const url = process.env.MONGO_DB_URL;
  if (!url) throw new Error("MONGO_DB_URL is not defined");

  if (!cache.promise) {
    cache.promise = mongoose.connect(url, {
      dbName: "ticket-management-system",
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}
