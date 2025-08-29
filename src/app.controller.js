import cheakConnectionDB from "./DB/connectionDB.js";
import { globelErrorHndeler } from "./middleware/globalErrorHandler.js";
import messageRouter from "./modules/message/message.controller.js";
import userRouter from "./modules/user/user.controller.js";
import cors from "cors";
import morgan from "morgan";
import { rateLimit } from 'express-rate-limit'
import helmet from "helmet"
import path from "path"
import dotenv from "dotenv"
dotenv.config({path:path.resolve("src/config/.env")})
import express  from 'express'
import multer from "multer";






 const app = express()









 const port = process.env.PORT || 5000

var whitelist = [process.env.FRONT_ORIGIN,undefined]
var corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  }
}
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 3, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	message:{
     error:"Too many requests, please try again later."
  },
   skipSuccessfulRequests:true
})



const bootstrap =()=>{



  

app.use(helmet());
app.use(express.json());
app.use(limiter)
app.use(cors(corsOptions))
app.use(morgan("dev"))
cheakConnectionDB()
app.use("uploads",express.static("uploads"))
app.use("/users",userRouter);
app.use("/messages",messageRouter);



  app.use("{/*demo}",(req,res)=>{
     throw new Error( `404 page not found ${req.originalUrl}`,{cause:404});

    });





app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      throw new Error("'File is too large. Max size is 1MB.'",{cause:400})
    
    }
  }

});




    app.use(globelErrorHndeler);


    app.listen(port, () => console.log(`=======>Example app listening on port ${port}!`))
    
    

}


export default bootstrap