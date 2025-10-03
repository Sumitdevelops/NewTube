import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";


const dbConnect=async()=>{
    try {
         await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        console.log("Connected Successfully");
       
    } catch (error) {
        console.log("Error1",error);
        process.exit(1)
    }
    
    
    
}

export default dbConnect