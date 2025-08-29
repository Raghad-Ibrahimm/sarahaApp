
import mongoose from "mongoose";
 export const userGender ={
    male:"male",
    female:"female"
 }
 export const userRoles ={
    admin:"admin",
    user:"user"
 }
 export const userProviders ={
    system:"system",
    google:"google"
 }
 const userSchema =mongoose.Schema({
    name:{
        type:String,
        require:true,
        minLength:2,
        maxLength:15,

    },
    email:{
        type:String,
        require:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:String,
        require:true
    },
    phone:{
type:String,

    },
    profileImage:{
        public_id :{type:String},
        secure_url:{type:String}
    },
    coverImages:[{
        public_id :{type:String},
        secure_url:{type:String}
    }],
    age:{
        type:Number,
     
        minLength:18,
        maxLength:50
    },
    gender:{
        type:String,
        enum:Object.values(userGender),//dinamic enum
        default:userGender.female
    },
    role:{
        type:String,
        enum:Object.values(userRoles),//dinamic enum
        default:userRoles.user
    },
    confirmd:{ 
        type:Boolean,
        default:false
    },
    otp:{
        type:String
    
    },
    isDeleted:Boolean,
    deletedBy:{
          type:mongoose.Schema.Types.ObjectId,
            ref:"User",
    },
    provider:{
        type:String,
        enum:Object.values(userProviders),
        default:userProviders.system
    }
},{
    timestamps:true
});
const userModel =mongoose.models.User || mongoose.model("User",userSchema)
export default userModel


