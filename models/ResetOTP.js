const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
    mobile: { type: String },
    otp: { type: String, required: true },
    email:{type:String},
    expiresAt: { type: Date, required: true },
    isUsed: { type: Boolean, default: false },
},{timestamps:true});


const OTPSchema = mongoose.model("OTPSchema", otpSchema);
module.exports = OTPSchema