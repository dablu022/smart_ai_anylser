const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;
    let isMemory = false;
    
    // Check if URI is local or empty
    if (!uri || uri.includes('localhost')) {
        isMemory = true;
    }

    try {
        if (isMemory) throw new Error("Force memory db"); // jump to catch
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (e) {
        console.log(`Failed to connect to ${uri}. Falling back to In-Memory DB.`);
        const mongoServer = await MongoMemoryServer.create();
        const fallbackUri = mongoServer.getUri();
        const conn = await mongoose.connect(fallbackUri);
        console.log(`MongoDB Connected (Fallback In-Memory): ${conn.connection.host}`);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
