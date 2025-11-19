const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema({
username:{
    type:String,
    required: true
},
email:{
    type:String,
    required:true
},
password:{
    type:String,
    required:true
},
bookforsale:[
    {type:mongoose.Schema.Types.ObjectId,
    ref:"Book",}
],
cartItems:{
    type: mongoose.Schema.Types.ObjectId,
    ref:"Cart"
}
})

const User = mongoose.model('User', UserSchema);

module.exports = User;