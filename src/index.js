import app from "./app.js";

import dbConnect from "./db/index.js";







dbConnect().then(()=>{
    
    app.listen(process.env.PORT||8000,()=>{
        console.log("Server is listening");
        
    })
}).catch((error)=>{
    console.log("Error2",error);
    
})