import asyncHandler from "../utils/asyncHandler.js";
import {APIError} from "../utils/APIError.js"
import User from "../models/user.model.js"
import uploadOnCloudinary from "../utils/cloudinary.js";
import { APIResponse } from "../utils/APIResponse.js";


const generateAccessAndRefreshTokens=async(userID)=>{
    try {
        const user=await User.findById(userID)
        const accessToken=user.generateAccessToken()
       const refreshToken= user.generateRefreshToken()

       user.refreshToken=refreshToken
      await  user.save({validateBeforeSave:false })

        return {accessToken,refreshToken}

    } catch (error) {
        throw new APIError(500,"Something went wrong while generating refresh and access tokens")
    }
}

 export const registerUser=asyncHandler(async(req,res)=>{
            // get user details from userModel
            // check validation
            // check if user already exists
            // check for images,check for avatar
            // upload them to cloudinary
            // create user object-create entry in db
            // remove password and refresh token field from response
            // check if response has been sent or not and for user creation
            // return res if user creation is true 

            const {fullname,email,username,password}=req.body
            console.log("fullname:",fullname);
            console.log("username:",username);
            

            // if (fullname==="") {
            //     throw new APIError(400,"Fullname is required")
            // }

            if ([fullname,email,username,password].some((field)=>field?.trim()==="")) {
                throw new APIError(400,"All fields are required")
                
            }

            const existedUser=  await User.findOne({
                $or:[{username},{email}]
            })

            if (existedUser) {
                throw new APIError(409,"User already exists.")
            }

            const avatarLocalPath=req.files?.avatar[0]?.path;
            // const converImageLocalPath=req.files?.coverImage[0]?.path;

            let converImageLocalPath;
            if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length>0) {
                converImageLocalPath=req.files.coverImage[0].path;
            }

            

            if (!avatarLocalPath) {
                throw new APIError(400,"Avatar file is required")
            }

             const avatar=await uploadOnCloudinary(avatarLocalPath)
             const coverImage=await uploadOnCloudinary(converImageLocalPath)

             if(!avatar) {throw new APIError(400,"Avatar file is required");}

             const user=await User.create({
                fullname,
                avatar: avatar.url,
                coverImage:coverImage?.url||"",
                email,
                password,
                username:username.toLowerCase()
             })

            const createdUser= await User.findById(user._id).select(
                "-password -refreshToken"
            )

            if (!createdUser) {
                throw new APIError(500,"Something went wrong while registering the user")
            }

            return res.status(201).json(
                new APIResponse(200,createdUser,"User registered Successfully")
            )
    }) 


     export const loginUser=asyncHandler(async(req,res)=>{
        const{username,email,password}=req.body

        if(!(username|| email) || !password){
            console.log("both fields are required");
            throw new APIError(400,"both fields are required")
            
        }

        const user= await User.findOne({
            $or:[{username},{email}]
        })

        if(!user){
        
            throw new APIError(404,"User not registered")
        }

        const checkPassword= await user.isPasswordCorrect(password)

        if(checkPassword===false){
            throw new APIError(401,"Incorrect Password")
        }

       const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(user._id)

        const loggedInUser=await User.findById(user._id).select("-password -refreshToken")

        const options={
            httpOnly:true,
            secure:true
        }

        return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)
        .json(
            new APIResponse(200,{
                user:loggedInUser,accessToken,refreshToken
            },
            "User logged in successfully"
            
        )
        )
        
    })

    export const logoutUser=asyncHandler(async(req,res)=>{
        await User.findByIdAndUpdate(
            req.user._id,
            {
                $set:{
                    refreshToken:undefined
                }
            },
            {
                new:true
            }
        )

        const options={
            httpOnly:true,
            secure:true
        }

        return res
        .status(200)
        .clearCookie("accessToken",options)
        .clearCookie("refreshToken",options)
        .json(new APIResponse(200,{},"User logged out"))
    })
 