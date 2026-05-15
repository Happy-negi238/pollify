import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";


interface UserInfo extends Document{
    name: string,
    email: string,
    password?: string,
    googleId?: string,
    refreshToken: string,
}

const userSchema = new mongoose.Schema<UserInfo>({
    name: {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 50
    },
    email:{
        type: String,
        required: true,
        unique: true,
        trim: true,
        minLength: 4,
        maxLength: 50
    },
    googleId: {
        type: String,
        sparse: true,
        unique: true
    },
    refreshToken: {
        type: String,
        select: false
    }
},{
    timestamps: true
})

userSchema.pre("save", async function (){
    if(!this.isModified("refreshToken")) return;
    this.refreshToken = await bcrypt.hash(this.refreshToken, 12)
})

export default mongoose.model("User", userSchema);
