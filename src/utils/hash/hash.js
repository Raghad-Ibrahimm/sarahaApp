import bcrypt from "bcrypt"
export const hash =async({plainText,SOLT_ROUND=process.env.SOLT_ROUND}={})=>{
    return bcrypt.hashSync(plainText, +SOLT_ROUND)
}