import mongoose from "mongoose";

const revokeTokenSchema = mongoose.Schema({
tokenId:{
    type:String,
    require:true,
  
},

},{
    timestamps:true
});


const revokeTokenModel = mongoose.models.revokeToken || mongoose.model("revokeToken",revokeTokenSchema)
export default revokeTokenModel

