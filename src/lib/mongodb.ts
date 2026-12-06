import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalForMongoose.mongooseCache ??= {
  connection: null,
  promise: null,
});

export async function connectToDatabase() {
  if (cache.connection) return cache.connection;

  if (!cache.promise) {
    const uri = (process.env.MONGODB_URI ?? process.env.DATABASE_URL)?.trim();
    if (!uri) {
      throw new Error("Missing MONGODB_URI. Add a MongoDB connection string to your local environment.");
    }
    const hasValidPrefix =
      uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
    if (!hasValidPrefix) {
      throw new Error(
        "Invalid MongoDB connection string in MONGODB_URI or DATABASE_URL. It must start with mongodb:// or mongodb+srv://.",
      );
    }
    cache.promise = mongoose.connect(uri).then((connection) => connection);
  }

  try {
    cache.connection = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.connection;
}
