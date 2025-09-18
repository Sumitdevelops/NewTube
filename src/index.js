import dotenv from 'dotenv'


import DBConnect from "./db/index.js";

dotenv.config({
    path:'/.env'
})

DBConnect()

/*

const app=express()
;(async()=>{
    try {
        await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        app.on("error",(error)=>{log("error:" ,error);
            throw error
    })
    app.listen(process.env.PORT,()=>{
        console.log('App is running');
        
    })

    } catch (error) {
        console.error("Error:",error);
        
    }
})()

*/