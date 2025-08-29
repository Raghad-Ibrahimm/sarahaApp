import multer from "multer"
import fs from 'fs'
export const allowedExstention ={
  image:["image/jpeg","image/png"],
  vidoe:["vidoe/mp4"]
}


export const MulterLocal =({customPath="generals",customExsention =[]}={})=>{

const fullPath =`uploads/${customPath}`
if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath,{recursive:true})
}
    const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, fullPath)
  },
  filename: function (req, file, cb) {
    console.log(file);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
 
    cb(null, uniqueSuffix+"_"+file.originalname)
  }
});



function fileFilter (req, file, cb) {

if (!customExsention.includes(file.mimetype)) {
   cb(new Error('Invalid file'))
}else{
 cb(null, true)
}
}

const upload = multer({fileFilter, storage })
return upload
}

export const MulterHost =({customExsention =[]}={})=>{

    const storage = multer.diskStorage({});



function fileFilter (req, file, cb) {

if (!customExsention.includes(file.mimetype)) {
   cb(new Error('Invalid file type'))
}else{
 cb(null, true)
}
}


const upload = multer({
  fileFilter, 
  storage,
  limits:{
   fileSize: 1 * 1024*1024 //1MB
  }

 })
return upload
}


