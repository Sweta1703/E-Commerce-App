import mongoose from "mongoose";

const connectDB = async () => {
    mongoose.connection.on('connected', () => {
        console.log("DB Connected");
    })

    // Use the URI directly. If you need a specific DB name, include it in the URI string
    // Example: mongodb+srv://user:pass@cluster.mongodb.net/e-commerce
    await mongoose.connect(`${process.env.MONGODB_URI}`)
}

export default connectDB;