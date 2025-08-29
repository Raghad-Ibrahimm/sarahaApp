
import bcrypt from "bcrypt";

export const compareText =async({plainText,cipherText}={})=>{
    return bcrypt.compareSync(plainText, cipherText)
}