const mongoose = require("mongoose"); 

const productSchema = new mongoose.Schema({
    titre : { type : String, required : true}, 
    description : {type : String, required : true}, 
    prix : {type : Number, required : true}, 
    photos : {type : [String], required : true},
    materiau : { type : String, required : true}, 
}); 

module.exports = mongoose.model("Product", productSchema); 