import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Attempt to connect to the MongoDB database using the connection string
    // from your .env file. This keeps your credentials secure.
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    // Fix: Drop old rollNumber unique index so admin accounts (without rollNumber) can be created
    try {
      const collection = conn.connection.db.collection('users');
      const indexes = await collection.indexes();
      const rollIndex = indexes.find(idx => idx.key && idx.key.rollNumber && !idx.sparse);
      if (rollIndex) {
        await collection.dropIndex(rollIndex.name);
        console.log('Dropped old rollNumber index. It will be recreated as sparse.');
      }
    } catch (indexErr) {
      // Index might not exist or already fixed — ignore
    }
  } catch (error) {
    // If there is an error during connection, log the error message.
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Exit the application with an error code, as the app cannot run without a database.
    process.exit(1);
  }
};

export default connectDB;

