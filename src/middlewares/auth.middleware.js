import  jwt  from "jsonwebtoken";
import { APIError } from "../utils/APIError";
import asyncHandler from "../utils/asyncHandler";
import User from "../models/user.model";


export const verifyJwt=asyncHandler(async(req,res,next)=>{
    try {
        const token=req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")
    
        if(!token){
            throw new APIError(401,"Unauthorizaed request")
        }
    
        const decodeToken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
    
        const user=await User.findById(decodeToken?._id).select("-password -refreshToken")
    
        if (!user) {
            // TODO:Discuss about frontend
            throw new APIError(401,"Invalid access token")
        }
    
        req.user=user;
        next() 
    } catch (error) {
        throw new APIError(401,error?.message||"Invalid access token")
    }
}) 