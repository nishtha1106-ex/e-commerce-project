import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    { name:
         { type: String, 
           required: true,
           trim: true },

     email: 
        { type: String,
          required: true, 
          unique: true, 
          lowercase: true },

     passwordHash: 
        { type: String, 
          required: true, 
          select: false },

     role: 
        { type: String, 
          enum: ["admin", "seller", "customer"], 
          default: "customer" },

    status: 
       { type: String, 
        enum: ["active", "pending", "blocked"], 
        default: "active" },

    refreshTokenHash: { 
       type: String, 
       select: false
   },

    refreshTokenId: {
       type: String, 
      select: false 
    },

    refreshToken: {
     type: String,
     default: null
    },

    resetPasswordToken: {
     type: String,
     default: null
    },

    resetPasswordExpires: {
     type: Date,
     default: null
    },

},
 { timestamps: true });

export default mongoose.model("User", userSchema);
