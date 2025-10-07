const mongoose = require("mongoose");
const { Schema } = mongoose;
const bcrypt = require("bcrypt");

const moduleEnum = [
  "userManagement",
  "dashboard",
  "workoutPlan",
  "nutritionDatabase",
  "recoveryPlan",
  "analytics",
  "userFeedback",
  "content",
  "accessControl",
];

const adminSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["admin", "sub_admin"],
    required: true,
    default: "sub_admin",
  },
  permission: [
    {
      module: {
        type: String,
        required: true,
        enum: moduleEnum,
      },
      readAccess: { type: Boolean, default: false },
      fullAccess: { type: Boolean, default: false },
    },
  ],
},{timestamps:true});


adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

module.exports = mongoose.model("Admin", adminSchema);
