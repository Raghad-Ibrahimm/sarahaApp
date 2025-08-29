import messageModel from "../../DB/models/message.model.js";
import userModel from "../../DB/models/user.model.js";


//=====================      create message ==========
export const createMessage =async(req,res,next)=>{
    const {userId,content}=req.body;
 if (!await userModel.findOne({_id:userId,isDeleted:{$exists:false}})) {
    throw new Error("User not exists or freezed");
 }

 const message = await messageModel.create({userId,content})
 return res.status(201).json({message:"created successfuly",message})
}
//===================  get all messages ==============

export const listMessages =async(req,res,next)=>{
 const message = await messageModel.find({userId:req?.params?.id}).populate(
    [
    {
    path:"userId",
    select:"gender name -_id"
    },
  
]).select("-_id content createdAt")

 return  message.length==0?
 res.status(200).json({message:"No message found for this account"}):
 res.status(200).json({message:"successfuly",message})
}
//===================  get one message ==============

export const getOneMessage =async(req,res,next)=>{

 const {id} = req.params
 const message = await messageModel.find({userId:req?.user?._id,_id:id}).select("content -_id createdAt")
if (!message) {
    throw new Error("you are not authorized to see this massage");
}
 return  res.status(200).json({message:"successfuly",message})
}