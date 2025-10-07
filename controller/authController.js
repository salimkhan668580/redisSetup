const { asynWrapper } = require("../middleware/asynWrapper");
const responseHelper = require("../helper/responseHelper");
const {statusCode} = require("../helper/responseHelper/statusCode");
const otpSchema=require("../models/OTP");
const bcrypt = require('bcrypt');
const registerOtp=require("../models/OTP");
const { generateOtp, generateToken } = require("../helper/helper");
const User = require("../models/registerModels");
const Admin=require("../models/admin");
const ResetOtp=require("../models/ResetOTP");

module.exports = {

  // ================appp==================
    
 register :asynWrapper(async (req, res) => {

  const {
  name,
  mobile,
  email,
  age,
  gender,
  height,
  weight,
  lifeStyle,
  fitnessGoals,
  workoutType,
  avalEquipement,
  dayPerWaek,
  workoutDuration,
  currentInjuries,
  injuriesDetails,
  recoveryScore,
  musclePriority,
  password,
  subscription
} = req.body;

try{
 const existUser = await User.findOne({ $or: [{ email }, { mobile }] });
if (existUser) {
  responseHelper.sendErrorResponse(res, statusCode.BAD_REQUEST, "User already exist");
}
  // const isOtpVerified=await registerOtp.findOne({$or:[{email},{mobile}]});

  // if(!isOtpVerified || isOtpVerified.isUsed==false){
  //  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please verify otp first");
  // }
  const newUser=await User(req.body);
  await newUser.save();
 return responseHelper.sendResponseWithData(res,newUser,statusCode.OK,"User Register Successfully");

  } catch (error) {
    console.log(error);
 

 return   responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
    
  }
    
}),

 login :async (req, res) => {

  const {
    email ,mobile,password
} = req.body;
try {
  const user=await User.findOne({ $or: [{ email }, { mobile }] });
  if(!user){
   return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"User not found");
  }

  const isPasswordMatch=await bcrypt.compare(password,user.password);

  if(!isPasswordMatch){
    return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Invalid password");
  }

  const token =await generateToken(user);
  res.cookie("token", token, {
    httpOnly: true,   
    secure: false,   
    sameSite: 'lax',  
    maxAge: 24 * 60 * 60 * 1000 
  });

  user.password=undefined;
  console.log("✅ User logged in successfully, cookie set:", { email: user.email, cookieName: "token" });
  return responseHelper.sendResponseWithData(res,{user,token},statusCode.OK,"User Login Successfully");
  
} catch (error) {
  console.error("❌ ERROR IN login:");
  console.error("Error Message:", error.message);
  console.error("Error Stack:", error.stack);
  return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
  
}



    
},


sendOtp :asynWrapper(async (req, res) => {
    const { mobile,email } = req.body||{};

    try {
        if(!mobile && !email){
        responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please enter mobile or email");
    }

    
    const otp = generateOtp();
       if(mobile){
           const obj={
               mobile,
               otp,
               expiresAt:new Date(Date.now() + 5 * 60 * 1000),
               isUsed:false
           }
         
         const otpData=  await  new otpSchema(obj); 
         
         otpData.save();
      responseHelper.sendResponseWithData(res,otp,statusCode.OK,"Otp Send Successfully send on your mobile");
     }


       if(email){
           const obj={
             email,
               otp,
               expiresAt:new Date(Date.now() + 5 * 60 * 1000),
               isUsed:false
           }
         
         const otpData=  await  new otpSchema(obj); 
         
         otpData.save();
      responseHelper.sendResponseWithData(res,otp,statusCode.OK,"Otp Send Successfully send on your email");
     }

      
    } catch (error) {
        responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,error.message);
      
    }
  
     


 
 
}),

verifyOtp:(async(req,res)=>{
  try {
    const {mobile,email,otp}=req.body;
    if(!mobile && !email){
        responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please enter mobile or email");
    }
 
    if(email){

      const otpData=await otpSchema.findOne({email,otp});
   if (!otpData || otpData.expiresAt < new Date()) {
  return responseHelper.sendErrorResponse(res, statusCode.BAD_REQUEST, "Invalid Otp or Otp Expired");
}
      otpData.isUsed=true;
      await otpData.save();
      return responseHelper.sendResponseWithoutData(res,statusCode.OK,"Otp Verified Successfully");
}

    if(phone){

      const otpData=await otpSchema.findOne({mobile,otp});
   if (!otpData || otpData.expiresAt < new Date()) {
  return responseHelper.sendErrorResponse(res, statusCode.BAD_REQUEST, "Invalid Otp or Otp Expired");
}
     await otpSchema.deleteMany({ mobile: otpData.mobile });
      responseHelper.sendResponseWithoutData(res,statusCode.OK,"Otp Verified Successfully");
    }
    
  } catch (error) {
    responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,error.message);
    
  }
  
}),


// =====================admin==================
 adminRegister :asynWrapper(async (req, res) => {

  const {
  name,
  mobile,
  email,

} = req.body;

try{
 const existUser = await Admin.findOne({ $or: [{ email }, { mobile }] });
if (existUser) {
  responseHelper.sendErrorResponse(res, statusCode.BAD_REQUEST, "Admin already exist");
  return
}

  const newUser=await Admin(req.body);
  await newUser.save();
 return responseHelper.sendResponseWithData(res,newUser,statusCode.OK,"Admin Register Successfully");
  } catch (error) {
    console.log(error);
 

   return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
    
  }
}),

 adminLogin :async (req, res) => {

  const {
   password,
   email,

} = req.body;

try{
  if(!email || !password){
   return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please enter email and password");
  }
 const existUser = await Admin.findOne({ email  });
if (!existUser) {
  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Admin not exist");
}

const isPasswordMatch=await bcrypt.compare(password,existUser.password);
if(!isPasswordMatch){
  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Invalid password");
}

const token =await generateToken(existUser);
res.cookie("token", token, {
  httpOnly: true,   
  secure: false,   
  sameSite: 'lax',  
  maxAge: 24 * 60 * 60 * 1000 
});

existUser.password=undefined;
console.log("✅ Admin logged in successfully, cookie set:", { email: existUser.email, cookieName: "token" });
return responseHelper.sendResponseWithData(res,{user:existUser,token},statusCode.OK,"Admin Login Successfully");

  } catch (error) {
    console.error("❌ ERROR IN adminLogin:");
    console.error("Error Message:", error.message);
    console.error("Error Stack:", error.stack);
    return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
    
  }
    
},
 adminResetPaaword :async (req, res) => {

  const {
   newPassword,
   email,
   confirmPassword

} = req.body;

try{
  if(newPassword!==confirmPassword){
      return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please password and confirm password should be same");
   
  }
  const isVerified=await ResetOtp.findOne({email});

  if(isVerified.isUsed==false){
    return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Invalid or expired otp");
  }
 const existUser = await Admin.findOne({ email  });
if (existUser) {

  existUser.password=newPassword;
  await existUser.save();
  return responseHelper.sendResponseWithoutData(res,statusCode.OK,"Password Reset Successfully");


}

 return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Admin not exist");

  } catch (error) {
    console.log(error);
 

    responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
    
  }
    
},
 resetOtp :async (req, res) => {

  const {
   email
} = req.body;

try{
  if(!email){
      return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please provide email");
  }
 const existUser = await Admin.findOne({ email  });
if (!existUser) {
  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Admin not exist");
}

const otp=await generateOtp();
const otpEmail=await ResetOtp.findOne({email:email});
if(otpEmail){
  otpEmail.otp=otp;
  isUsed=false;
  expiresAt=new Date(Date.now() + 10 * 60 * 1000);
  await otpEmail.save();
  return responseHelper.sendResponseWithData(res,otpEmail.otp,statusCode.OK,"Otp sent successfully");
}
const otpData=new ResetOtp({email:email,otp:otp,expiresAt:new Date(Date.now() + 10 * 60 * 1000)});
await otpData.save();
return responseHelper.sendResponseWithData(res,otpData.otp,statusCode.OK,"Otp sent successfully");

 } catch (error) {
   console.log(error);


   responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
   
 }

},

verifyResetOTP:async (req, res) => {  

  const {
   email,
   otp
} = req.body;

try{
  if(!email || !otp){
      return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Please provide email and otp");
  }
 const existUser = await Admin.findOne({ email  });
if (!existUser) {
  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"Admin not exist");
}

const existOtp = await ResetOtp.findOne({ email  });
if (!existOtp) {
  return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"invalid or expired otp");
}

if(existOtp.otp===otp && existOtp.isUsed==false){
  existOtp.isUsed=true;
  await existOtp.save();
  existOtp.expiresAt=new Date(Date.now());
  return responseHelper.sendResponseWithoutData(res,statusCode.OK,"Otp Verified Successfully");
}
return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"invalid or expired otp");
} catch (error) {
  console.log(error);
  
  return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
}}
}

