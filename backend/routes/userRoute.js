import {account} from '../controllers/accountController.js'
import authUser from '../middleware/auth.js'
import express from "express";
import { loginUser,registerUser,adminLogin } from "../controllers/userController.js";  

const userRouter=express.Router();

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);
userRouter.post('/admin',adminLogin);


userRouter.post('/account',authUser,account)
export default userRouter;