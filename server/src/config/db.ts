import mongoose from 'mongoose';

const connectMongoDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('MongoDB Connection Error: MONGO_URI is not defined');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log('MongoDB Connection Error', error);
    process.exit(1);
  }
};

export default connectMongoDB;
