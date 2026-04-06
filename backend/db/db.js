const mongoose = require('mongoose');
async function connectDB(){
    try{
        await mongoose.connect("mongodb://127.0.0.1:27017/maBase");
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Erreur avec la connection MongoDB:', error);
        process.exit(1);
    }
}
module.exports = connectDB