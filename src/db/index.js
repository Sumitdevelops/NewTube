import mongoose from "mongoose";
import {DB_NAME} from '../constants.js'

const DBConnect=async ()=>{
    try {
        const connect= await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        console.log(`${connect.connection.host}`);
        console.log("DB mongo Successfully Connected 🎉🎉");
        return connect
    } catch (error) {
        console.log("Error:",error);
        throw error
        // process.exit(1)
    }
    
}

export default DBConnect