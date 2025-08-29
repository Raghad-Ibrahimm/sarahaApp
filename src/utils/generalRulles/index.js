import { Types } from "mongoose"
import joi from "joi"


export const customId=(value,helper)=>{
const data = Types.ObjectId.isValid(value)
return data ?value : helper.message("Invalid id")
};

 export const generalRules ={
     id :joi.string().custom(customId),
       email : joi.string().email({tlds:{allow:true},maxDomainSegments:2}),
     password: joi.string(),
     headers: joi.object({
    authorization :joi.string().required(),
     "content-length":joi.string().required(),
      "connection":joi.string().required(),
      "accept-encoding":joi.string().required(),
       host:joi.string().required(),
       "postman-token":joi.string().required(),
       "cache-control":joi.string().required(),
       accept:joi.string().required(),
       "user-agent":joi.string().required(),
       "content-type":joi.string().required(),
}).required(),
file:joi.object({
size:joi.number().positive().required(),
path:joi.string().required(),
filename:joi.string().required(),
destination:joi.string().required(),
mimetype:joi.string().required(),
encoding:joi.string().required(),
originalname:joi.string().required(),
fieldname:joi.string().required(),

}).messages({
  "any.required":"file is required"
}),
// files:joi.array().items(generalRules.file.required()).required(),
}