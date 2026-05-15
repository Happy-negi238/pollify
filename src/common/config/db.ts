import mongoose from 'mongoose';

const connectDB = async () => {
    const conn = await mongoose.connect(process.env.MONGODB_URI!);
    console.log(`Mongoose connected: ${conn.connection.host}`);
}

export default connectDB;
