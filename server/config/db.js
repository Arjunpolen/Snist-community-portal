const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect('MONGODB_URI_FROM_ENV', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB Connected Successfully');
    } catch (error) {
        console.error('MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;