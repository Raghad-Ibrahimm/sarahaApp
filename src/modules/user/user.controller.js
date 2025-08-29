import { Router } from "express";
import * as uC from "./user.service.js";
import { authenticatin, authorization, validtion } from "../../middleware/index.js";
import * as v from "./user.vaidetor.js";
import { userRoles } from "../../DB/models/user.model.js";
import { allowedExstention, MulterHost } from "../../middleware/multer.js";
import messageRouter from "../message/message.controller.js";



const userRouter = Router();
//   userRouter.use("/:id/message",messageRouter)

userRouter.post("/signup", MulterHost({ customExsention: allowedExstention.image })
    .fields([
        { name: "attachment", maxCount: 1 },
        { name: "attachments", maxCount: 3 }
    ]), validtion(v.sginUpSchema), uC.signup);
userRouter.post("/signin", validtion(v.signinSchema), uC.signin);
userRouter.post("/loginWithGmail", uC.loginWithGmail);
userRouter.post("/logout", authenticatin, uC.logOut);
userRouter.post("/refreshToken", uC.refreshToken);
userRouter.patch("/updatePassword", validtion(v.updatePasswordSchema), authenticatin, uC.updatePassword);
userRouter.delete("/freezeProfile/{:id}", validtion(v.freezeProfileSchema), authenticatin, uC.freezeProfile);
userRouter.delete("/unfreezeProfile/{:id}", validtion(v.unfreezeProfileSchema), authenticatin, uC.unfreezeProfile);

userRouter.patch("/updateProfile", validtion(v.updateProfileSchema), authenticatin, uC.updateProfile);

userRouter.patch("/updateProfileImage",
    authenticatin,
    MulterHost({ customExsention: allowedExstention.image })
        .single("attachment")
    , validtion(v.updateProfileImageSchema),
    uC.updateProfileImage);






///update cover imges
userRouter.patch("/updateCoverImages",
    authenticatin,
    MulterHost({ customExsention: allowedExstention.image })
        .array("attachments",3)
    , validtion(v.updateCoverImages),
    uC.updateCoverImages);

userRouter.patch("/forgotPassword", validtion(v.forgotPasswordSchema), uC.forgotPassword);
userRouter.patch("/restPassword", validtion(v.restPasswordSchema), uC.restPassword);
userRouter.get("/confirmEmail/:token", validtion(v.confirmEmailSchema), uC.confirmEmail);
userRouter.get("/profile", authenticatin, authorization([userRoles.user]), uC.getProfile);
userRouter.get("/profileData/:id", uC.getProfiledata);

export default userRouter