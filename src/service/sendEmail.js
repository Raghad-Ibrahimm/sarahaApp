
import nodemailer  from "nodemailer";


export const sendEmail = async ({to,subject,html ,attachments}) =>{


const transporter = nodemailer.createTransport({
  service :"gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
  

});


  const info = await transporter.sendMail({
    from: `"hi from Raghad😍😍" <${process.env.EMAIL}>`,
    to: to || "roroibrahim1970@gmail.com",
    subject: subject || "Hello ✔",
 
    html: html || "<b>Hello world?</b>",
    attachments :attachments || []
  });



  if (info.accepted.length > 0 ) {
    return true
  }else{
    return false
  }
  
}