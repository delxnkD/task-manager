import mongoose from 'mongoose';
import { config } from 'dotenv';

// Load environment variables
config();

const MONGO_URI = process.env.MONGO_URI;
const TEST_DB_NAME = `${process.env.DATABASE_NAME}_test`;

// Create test database URI by replacing the database name
const TEST_MONGO_URI = MONGO_URI.replace(process.env.DATABASE_NAME, TEST_DB_NAME);

export const setupTestDatabase = async () => {
  await mongoose.connect(TEST_MONGO_URI);
};

export const cleanupTestDatabase = async () => {
  // Clear all collections in the test database
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map(collection => collection.deleteMany({})));
};

export const closeTestDatabase = async () => {
  await mongoose.connection.close();
};