import jwt from "jsonwebtoken"
export const verfiyToken =async({token,SIGNATURE}={})=>{
   return  jwt.verify( token , SIGNATURE )
}