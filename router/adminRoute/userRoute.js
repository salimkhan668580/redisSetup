const express=require("express");
const userRouter=express.Router();
const userController=require("../../controller/Admin/userController");
const isLoggedIn = require("../../middleware/isLoggedIn");


userRouter.use(isLoggedIn);
userRouter.get("/",userController.userList);
userRouter.get("/:userId",userController.userById);
module.exports = userRouter;