import { Router } from "express";
import * as MS from "./message.service.js"
import * as MV from "./message.vaidetor.js"
import { validtion } from "../../middleware/validation.js";
import { authenticatin } from "../../middleware/authentication.js";
const messageRouter = Router({caseSensitive:true,mergeParams:true});

messageRouter.post("/send",validtion(MV.createMessageSchema),MS.createMessage);
messageRouter.get("/",authenticatin,MS.listMessages);
messageRouter.get("/:id",validtion(MV.oneMessagesSchema),authenticatin,MS.getOneMessage);








export default messageRouter