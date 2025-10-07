const { sendResponseWithoutData } = require("../helper/responseHelper");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const isLoggedIn = (req, res, next) => {
    // console.log("req.cookies",req.cookies);
  try {
  
    const token = req.headers["authorization"] || req.cookies.token;

    if (!token) {
      return sendResponseWithoutData(res, 401, "Unauthorized: Token missing");
    }

    const isValid=jwt.verify(token, "secret");
    req.user=isValid.data

    next();
  } catch (error) {
    // Handle JWT specific errors
    if (error.name === "TokenExpiredError") {
      console.log("⚠️  JWT Token expired");
      return sendResponseWithoutData(res, 401, "Unauthorized: Token expired");
    }
    
    if (error.name === "JsonWebTokenError") {
      console.log("⚠️  Invalid JWT Token");
      return sendResponseWithoutData(res, 401, "Unauthorized: Invalid token");
    }

    // Handle other unexpected errors
    console.error("❌ AUTH MIDDLEWARE ERROR:");
    console.error("Error Message:", error.message);
    console.error("Error Stack:", error.stack);
    return sendResponseWithoutData(res, 500, "Something went wrong");
  }
};

module.exports = isLoggedIn;
