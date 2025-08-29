
import joi from "joi";
import { userGender } from "../../DB/models/user.model.js";
import { generalRules } from "../../utils/generalRulles/index.js";



export const sginUpSchema = {
    body:joi.object({
    name: joi.string().min(2).alphanum().required(),
    email: generalRules.email.required(),
    phone: joi.string().required(),
    age: joi.number().required(),
    gender: joi.string().valid(userGender.male,userGender.female).required(),
    password: generalRules.password.required(),
    cPassword: joi.string().valid(joi.ref("password")),
  
}).required(),
headers: generalRules.headers.required(),
//  file:generalRules.file.required(),
//  files:joi.array().items(generalRules.file.required()).required(),
files:joi.object({
    attachments:joi.array().items(generalRules.file.required()).required(),
    attachment:joi.array().items(generalRules.file.required()).required()
}).required()
}

export const signinSchema ={
    body:joi.object({
      email: generalRules.email.required(),
     password: generalRules.password.required(),

    }).required()
}
export const confirmEmailSchema ={
    params:joi.object({
      token:joi.string().required()

    }).required()
}
export const updatePasswordSchema ={
    body:joi.object({
     oldPassword: generalRules.password.required(),
     newPassword: generalRules.password.required(),
     cPassword: joi.string().valid(joi.ref("newPassword")),

    }).required()
}
export const forgotPasswordSchema ={
    body:joi.object({
     email: generalRules.email.required(),
    }).required()
}
export const restPasswordSchema ={
    body:joi.object({
     email: generalRules.email.required(),
     otp:joi.string().length(4).required(),
      newPassword: generalRules.password.required(),
     cPassword: joi.string().valid(joi.ref("newPassword")),
    }).required()
}


export const updateProfileSchema = {
    body:joi.object({
    name: joi.string().min(2).alphanum(),
    email: generalRules.email,
    phone: joi.string(),
    age: joi.number(),
    gender: joi.string().valid(userGender.male,userGender.female),

  
}).required()

}
export const freezeProfileSchema = {
    params:joi.object({
    id:generalRules.id
  
}).required()

}
export const unfreezeProfileSchema = {
    params:joi.object({
    id:generalRules.id
  
}).required()

}
export const updateProfileImageSchema = {
 file:generalRules.file.required()

}
export const updateCoverImages = {
  files:joi.array().items(generalRules.file.required()).required(),

}