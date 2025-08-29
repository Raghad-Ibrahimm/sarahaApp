import chalk from "chalk";
import mongoose from "mongoose";

const cheakConnectionDB =async()=>{
try {
        await mongoose.connect(process.env.DB_url)
   return     console.log(chalk.bgMagenta("successfully conection DB...👍👍"));
    
   
} catch (error) {
       return console.log("fiald conection DB.😥😥😥😥",error);

}
};
export default cheakConnectionDB