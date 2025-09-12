const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"], // lowercase only
      default: "user",
    },
    currentToken: { type: String, default: null }, // for strict token checking
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
