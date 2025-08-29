import revokeTokenModel from "../DB/models/revoke-token.model.js";
import userModel from "../DB/models/user.model.js";

import { verfiyToken } from "../utils/token/verfiyToken.js";
export const authenticatin = async(req,res,next)=>{
         // get token from headers as Authorization
        const { authorization } = req.headers
    
        const [prefix ,token] =authorization.split(" ") || []
        if (!prefix || !token ) {
           throw new Error("Token not exist",{cause:404})
        }
        let signature = ""
        if (prefix == "bearer") {
          signature =process.env.ACCESS_TOKEN_USER
        }else if(prefix == "admin"){signature=process.env.ACCESS_TOKEN_ADMIN }
        else{  throw new Error("Invalid perfix token",{cause:400})}
        // decoded token
        const decoded = await verfiyToken({token,SIGNATURE:signature});
       if (!decoded?.email) {
           throw new Error("Invalid Token",{cause:400})
       }
         
     // find user by email
        const revoked = await revokeTokenModel.findOne({ tokenId :decoded.jti})
       
        if (revoked) {
           throw new Error("Please login again",{cause:400})
        }
        const user = await userModel.findOne({email:decoded.email})
       
        if (!user) {
           throw new Error("User is not exist",{cause:404})
        }
         if (!user?.confirmd || user?.isDeleted==true) {
         throw new Error("please confirm your email first or this accunt is freezed",{cause:404})
        }
        req.decoded = decoded
        req.user =user
        return next()
}
