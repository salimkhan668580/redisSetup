const express = require("express");
const authController = require("../../controller/authController");

const authRoute = express.Router();

authRoute.post("/sendOtp", authController.sendOtp);
authRoute.post("/register", authController.register);
authRoute.post("/login", authController.login);
authRoute.post("/verifyOtp", authController.verifyOtp);






// =======admin auth==========

authRoute.post("/adminRegister", authController.adminRegister);
authRoute.post("/adminLogin", authController.adminLogin);
authRoute.post("/adminResetPaaword", authController.adminResetPaaword);
authRoute.post("/verifyResetOTP", authController.verifyResetOTP);
authRoute.post("/resetOtp", authController.resetOtp);





module.exports = authRoute;
