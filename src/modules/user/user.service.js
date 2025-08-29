import { customAlphabet, nanoid } from "nanoid";
import userModel, { userProviders, userRoles } from "../../DB/models/user.model.js";
import  { generateToken,verfiyToken, compareText, hash, decncrypt, Encrypt, eventEmitter } from "../../utils/index.js";
import revokeTokenModel from "../../DB/models/revoke-token.model.js";
import { OAuth2Client } from 'google-auth-library';
import cloudinary from "../../utils/cloudinary/index.js";
import cron from 'node-cron';



export const signup = async (req, res, next) => {
  const { name, email, password, cPassword, age, phone, gender } = req.body;
  const arrPath =[]
      for (const file of req?.files?.attachments) {
          const {public_id,secure_url} = await cloudinary.uploader.upload(file?.path,{
        folder:"sarahaApp/users/coverImages",
    
           })
      arrPath.push( {public_id,secure_url})
      }

  const {public_id,secure_url} = await cloudinary.uploader.upload(req?.files?.attachment[0]?.path,{
        folder:"sarahaApp/users/profileImage",
        // public_id:"raghad",  //if i need to rename file 
        // use_filename:true,  //use origin file name
        // unique_filename:false, // make file uniqe default true allow send the same file with out over ride ===>if i want over witre the same file make it falllse
        // resource_type:"auto" //allowed any file ==> pdf,image,vidoe,... default for backEnd image
})

     //cheak email exist 
        if (await userModel.findOne({ email })) {
                throw new Error("Email is already exist", { cause: 409 })
        }
       //hash password
       const hashPassword = await hash({ plainText: password, SOLT_ROUND: process.env.SOLT_ROUND })

     //encrpt phone
     const encryptPhone = await Encrypt({ plainText: phone, SECRET_KEY: process.env.SECRET_KEY })

      //sennnd link to confirm email
         eventEmitter.emit("sendEmail", { email })
     //create user
        const user = await userModel.create({
                name,
                email,
                phone: encryptPhone,
                password: hashPassword,
                age,
                gender,
                coverImages: arrPath,
                profileImage: {public_id,secure_url}
               
        })
       await user.save()
        return res.status(201).json({ message: "user created successfully ",user })



};



export const confirmEmail = async (req, res, next) => {
        const { token } = req.params

        if (!token) {
                throw new Error("token not found", { cause: 400 })
        }
        // decoded token
        const decoded = await verfiyToken({ token, SIGNATURE: process.env.SIGNATURE });
        const user = await userModel.findOne({ email: decoded.email })
        if (!user) {
                throw new Error("user not exist OR already confimed", { cause: 400 })
        }

        user.confirmd = true
        await user.save()

        return res.json({ message: `confirmed email success` });


};


export const signin = async (req, res, next) => {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email, confirmd: true })
        if (!user) {
                throw new Error("Email is not exist OR not confirmed please cheak your gmail and try again", { cause: 400 });
        }
        // cheak if pass == passin db or compare  req  -    db
        const matchPass = await compareText({ plainText: password, cipherText: user.password })
        if (!matchPass) {
                throw new Error("Email or password invalid", { cause: 404 })
        }

        // create jwt 
        const token = await generateToken({
                payload: { id: user._id, email },
                SIGNATURE: user.role == userRoles.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
                option: { expiresIn: "1h", jwtid: nanoid() }
        })



        const refreshToken = await generateToken({
                payload: { id: user._id, email },
                SIGNATURE: user.role == userRoles.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
                option: { expiresIn: "1y", jwtid: nanoid() }
        })

        return res.status(200).json({ message: "done", token, refreshToken })

};


export const loginWithGmail = async (req, res, next) => {
        const { idToken } = req.body;


        const client = new OAuth2Client();
        async function verify() {
                const ticket = await client.verifyIdToken({
                        idToken,
                        audience: process.env.WEB_CLIENT_ID,
                });
                const payload = ticket.getPayload();
                return payload

        }
        const { picture, name, email_verified, email } = await verify();

        let user = await userModel.findOne({ email })
        if (!user) {
                user = await userModel.create({
                        name,
                        email,
                        image: picture,
                        confirmd: email_verified,
                        password: nanoid(),
                        provider: userProviders.google
                })
        }
        if (user.provider !== userProviders.google) {
                throw new Error("please sign up first on system")
        }


        // create jwt 
        const token = await generateToken({
                payload: { id: user._id, email },
                SIGNATURE: user.role == userRoles.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
                option: { expiresIn: "1h", jwtid: nanoid() }
        })



        const refreshToken = await generateToken({
                payload: { id: user._id, email },
                SIGNATURE: user.role == userRoles.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
                option: { expiresIn: "1y", jwtid: nanoid() }
        })

        return res.status(200).json({ message: "success", token, refreshToken })

};


export const getProfile = async (req, res, next) => {
        //decrypt phone value
        const phone = await decncrypt({ plainText: req.user.phone, SECRET_KEY: process.env.SECRET_KEY })
        req.user.phone = phone                                       // phone overwrite 
        return res.status(200).json({ message: "Success", user: req.user })

}

export const getProfiledata = async (req, res, next) => {
        const { id } = req.params
        const user = await userModel.findById(id).select("-password -confirmd -phone -role -__v -createdAt -updatedAt")
        if (!user) {
                throw new Error("User is not exist ", { cause: 404 });
        }

        return res.status(200).json({ message: "Success", user })

}


export const logOut = async (req, res, next) => {
        const revokeToken = await revokeTokenModel.create({
                tokenId: req.decoded.jti,
                expireAt: req.decoded.exp
        })
         
        if (await revokeTokenModel.find()) {
           const now = new Date()
          cron.schedule('* * * * *', async() => {
           await revokeTokenModel.deleteMany({createdAt:{$lt:now}})
        });
        }
        return res.status(200).json({ message: "Success logOut" })
}








export const refreshToken = async (req, res, next) => {
        const { authorization } = req.headers

        const [prefix, token] = authorization.split(" ") || []
        if (!prefix || !token) {
                throw new Error("Token not exist", { cause: 404 })
        }
        let signature = ""
        if (prefix == "bearer") {
                signature = process.env.REFRESH_TOKEN_USER
        } else if (prefix == "admin") { signature = process.env.REFRESH_TOKEN_ADMIN }
        else { throw new Error("Invalid perfix token", { cause: 400 }) }
        // decoded token
        const decoded = await verfiyToken({ token, SIGNATURE: signature });
        if (!decoded?.email) {
                throw new Error("Invalid Token", { cause: 400 })
        }
        const revoked = await revokeTokenModel.findOne({ tokenId: decoded.jti })

        if (revoked) {
                throw new Error("Please login again", { cause: 400 })
        }
        const user = await userModel.findOne({ email: decoded.email })

        if (!user) {
                throw new Error("User is not exist", { cause: 404 })
        }
        //create tokkken
        const accessToken = await generateToken({
                payload: { id: user._id, email: user.email },
                SIGNATURE: user.role == userRoles.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
                option: { expiresIn: "1h", jwtid: nanoid() }
        })



        const refreshToken = await generateToken({
                payload: { id: user._id, email: user.email },
                SIGNATURE: user.role == userRoles.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
                option: { expiresIn: "1y", jwtid: nanoid() }
        })
        return res.status(200).json({ message: "Success", accessToken, refreshToken })

}
export const updatePassword = async (req, res, next) => {

        const { newPassword, oldPassword } = req.body
        if (!await compareText({ plainText: oldPassword, cipherText: req.user.password })) {
                throw new Error("Invalid old password", { cause: 404 })
        }

        const hashpass = await hash({ plainText: newPassword })
        req.user.password = hashpass
        await req.user.save()
        return res.status(200).json({ message: "update Password Successfully", user: req.user })

}
export const forgotPassword = async (req, res, next) => {

        const { email } = req.body
        const user = await userModel.findOne({ email })
        if (!user) {
                throw new Error("Email is not exist", { cause: 400 });
        }
        //otp 
        const otp = customAlphabet("123456789", 4)()

        //send 
        eventEmitter.emit("forgotPassword", { email, otp })
        user.otp = await hash({ plainText: otp })
        await user.save()
        return res.status(200).json({ message: "Successfully" })

}
export const restPassword = async (req, res, next) => {

        const { email, otp, newPassword } = req.body
        const user = await userModel.findOne({ email, otp: { $exists: true } })
        if (!user) {
                throw new Error("Email is not exist Or cheak if you are had received otp in your gmail", { cause: 404 });
        }

        if (!await compareText({ plainText: otp, cipherText: user?.otp })) {
                throw new Error("Invalid otp", { cause: 404 });
        }
        const hashPass = await hash({ plainText: newPassword })
        await userModel.updateOne({ email }, {
                password: hashPass,
                $unset: { otp: "" }
        })

        await user.save()
        return res.status(200).json({ message: "Successfully" })

}
export const updateProfile = async (req, res, next) => {
        const { name, age, email, gender, phone } = req.body
        if (age) req.user.age = age
        if (name) req.user.name = name
        if (gender) req.user.gender = gender

        if (phone) {
                //encrpt phone
                const encryptPhone = await Encrypt({ plainText: phone, SECRET_KEY: process.env.SECRET_KEY })
                req.user.phone = encryptPhone
        }
        if (email) {
                const user = await userModel.findOne({ email })
                if (user) {
                        throw new Error("Email already exists ", { cause: 404 });
                }
                //send otp for confirm
                eventEmitter.emit("sendEmail", { email })
                req.user.email = email
                req.user.confirmd = false

        }

        await req.user.save();

        //decrypt phone value
        // const phone =await decncrypt({plainText:req.user.phone,SECRET_KEY: process.env.SECRET_KEY})
        // req.user.phone = phone       


        return res.status(200).json({ message: "Success", user: req.user })

}
export const freezeProfile = async (req, res, next) => {
        const { id } = req.params
        if (id && req.user.role !== userRoles.admin) {
                throw new Error("you con not freeze this account")
        }
        const user = await userModel.updateOne({
                _id: id || req.user._id,
                isDeleted: { $exists: false }
        }, {
                isDeleted: true,
                deletedBy: req.user._id
        }, {
                $inc: { __v: 1 }
        }
        )


        user.matchedCount ?
                res.status(200).json({ message: "Success", user: req.user }) :
                res.status(400).json({ message: "fail to freeze account" })

}
export const unfreezeProfile = async (req, res, next) => {
        const { id } = req.params
        if (id && req.user.role !== userRoles.admin) {
                throw new Error("you con not freeze this account")
        }
        const user = await userModel.updateOne({
                _id: id || req.user._id,
                isDeleted: { $exists: true }
        }, {
                $unset: { isDeleted: "", deletedBy: "" }


        }, {
                $inc: { __v: 1 }
        }
        )


        user.matchedCount ?
                res.status(200).json({ message: "Success", user: req.user }) :
                res.status(400).json({ message: "User not exists Or already restored" })

}
export const updateProfileImage = async (req, res, next) => {
        const {public_id,secure_url} = await cloudinary.uploader.upload(req?.file?.path,{
        folder:"sarahaApp/users/profileImage",
    
           })

           const user = await userModel.findByIdAndUpdate({_id:req?.user?._id},{profileImage:{public_id,secure_url}})
              
            await   cloudinary.uploader.destroy(user?.profileImage?.public_id)
        return res.status(200).json({ message: "Successfully update profile image", user })

}
export const updateCoverImages = async (req, res, next) => {

const arrPath =[]

for (const file of req.files) {
         const {public_id,secure_url} = await cloudinary.uploader.upload(file.path,{
          folder:"sarahaApp/users/coverImages",
           })
           arrPath.push({public_id,secure_url})
}


          const user = await userModel.findByIdAndUpdate({_id:req?.user?._id},{coverImages:arrPath})
              for (const img of user?.coverImages) {
             await   cloudinary.uploader.destroy(img.public_id)
              }
       
        return res.status(200).json({ message: "Successfully to update cover images" ,user})

}
