const { MongoClient } = require('mongodb');

// Hardcoded connection string (will move to .env in next step)
const CONNECTION_STRING = 'mongodb+srv://i233015_db_user:7rK1fmlq74lSc4Bd@cluster0.frqkcya.mongodb.net/?appName=Cluster0';

// Database and collection names
const DB_NAME = 'nodevault';
const COLLECTION_NAME = 'records';

let client;
let db;
let collection;

// Connect to MongoDB
async function connect() {
  try {
    if (!client) {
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
