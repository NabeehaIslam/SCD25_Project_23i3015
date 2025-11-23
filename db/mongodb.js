const { MongoClient } = require('mongodb');
require('dotenv').config();  // Load environment variables

// Get connection string from environment variables
const CONNECTION_STRING = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'nodevault';
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'records';

let client;
let db;
let collection;

// Connect to MongoDB
async function connect() {
  try {
    if (!client) {
      // Check if connection string is provided
      if (!CONNECTION_STRING) {
        throw new Error('MONGODB_URI is not defined in .env file');
      }
      
      client = new MongoClient(CONNECTION_STRING);
      await client.connect();
      db = client.db(DB_NAME);
      collection = db.collection(COLLECTION_NAME);
      console.log('✅ Connected to MongoDB successfully');
    }
    return collection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
}

// Close MongoDB connection
async function close() {
  if (client) {
    await client.close();
    client = null;
    console.log('MongoDB connection closed');
  }
}

module.exports = { connect, close };
