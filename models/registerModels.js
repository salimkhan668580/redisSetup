const mongoose = require("mongoose");
const { Schema } = mongoose;
const bcrypt = require('bcrypt');
const { isActive } = require("../corns/deleteOpt");

const registerSchema=new Schema({
    name:{type:String,required:true},
    mobile:{type:String,required:true,unique:true},
    email:{type:String,required:true},
    age:{type:Number,required:true},
    gender:{
        type:String,
        enum:["male","female","other"],
        required:true
    },
    height:{
        scale:{
            type:String,
            required:true,
            enum:["ft","cm"]
        },
        value:{type:Number,required:true}
    },
    weight:{
        scale:{
            type:String,
            required:true,
            enum:["kg","lbs"]
        },
        value:{type:Number,required:true}
    },
    lifeStyle:{
        type:String,
        enum:["active","sedentary","very_active"],

    },
  fitnessGoals: {
    type: [String], 
    default: [],   
  },
  workoutType:{

    type: [String], 
    default: [],
  },

  avalEquipement:{

    type: [String], 
    default: [],
  },
  dayPerWaek:{
    type:Number,

  },
  workoutDuration:{
    type:Number,
    enum:[30,60,90]
  },
  currentInjuries:{
    type:Boolean,
    default:false
  },
  injuriesDetails:{
    type:String,
    default:""
  },
  recoveryScore:{
    type:String,
    enum:["low","medium","high"],
    default:"low"
  },
  gender:{
    type:String,
    enum:["male","female"],
    required:true
  },
  musclePriority:{
    type:[String],
    enum:["chest","back","shoulders","arms","legs","abs","core","calves"],
    required:true
  },
    password:{type:String,required:true},
    subscription:{
        plan:String,
        price:Number,
        nextBillingDate:Date,
        isPlanActive:{type:Boolean,default:true}
    },
    isActive:{
        type:String,
        enum:["active","inactive","suspended"],
        default:"active"
    }

},{timestamps:true});

registerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});


const User = mongoose.model("User", registerSchema);
module.exports = User;