const mongoose = require('mongoose')
const BookSchema = new mongoose.Schema({
bookImage:{
type:String,
 required: true
},
bookName:{
    type:String,
    required:true
},
price:{
    type:Number,
    required:true
},
author:{
    type:String,
    required:true
},
quantity: { 
    type: Number, 
    default: 1 
},
category:{
    type:String,
},
seller:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
},
condition:{
    type:String,
    enum:["new","old"],
    default:"old"
},
createdAt: { type: Date, default: Date.now }
})

const Book = mongoose.model('Book', BookSchema);

module.exports = Book;