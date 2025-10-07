const User=require("../../models/registerModels");
const responseHelper=require("../../helper/responseHelper");
const {statusCode}=require("../../helper/responseHelper/statusCode");
const {ObjectId}=require("mongodb");
const { redisGetSafe,redisSetSafe } = require("../../helper/helper");

const USER_CACHE_TTL = parseInt(process.env.USER_CACHE_TTL || "5", 10);






module.exports={

userList:async(req,res)=>{
 const {
  search = '',          
  limit = 10,          
  page = 1,           
  status = '',         
  goal = '',
  subscription = ''    
} = req.query;


const finalLimit = Number(limit) || 10;
const finalPage = Number(page) || 1;
const matchOptions={};
if(search){
    matchOptions.$or=[
        {name:{$regex:search,$options:"i"}},
        {email:{$regex:search,$options:"i"}},
    ]
}

if(goal){
    matchOptions.fitnessGoals={ $in: [goal] };;
}


        try {
           const cacheKey = `user:list:${search}:${finalLimit}:${finalPage}:${status}:${goal}:${subscription}`;
           const cachedJson = await redisGetSafe(cacheKey);
           if (cachedJson) {
               const cached = JSON.parse(cachedJson);
               console.log("userList response served from Redis cache", { cacheKey });
               return responseHelper.sendResponseWithData(res,cached,statusCode.OK,"User List (cache)");
           }
           const userList = await User.aggregate([
                {
                    $match: matchOptions
                },
                 { $sort: { createdAt: -1 } },
                {
                 $project:{
                    name:1,
                    email:1,
                    mobile:1,
                    age:1,
                    gender:1,
                
                    lifeStyle:1,
                    fitnessGoals:1,
                    workoutType:1,
                  
                    dayPerWaek:1,
                    subscription:1,
                    isActive:1
                 }
                 
                },
                
                {
                  $skip: (finalPage - 1) * finalLimit
                },
                {
                  $limit: finalLimit
                }
              ]);


              const totaldocuments = await User.countDocuments(matchOptions);
              const totalPages = Math.ceil(totaldocuments / finalLimit);
             
            const pagination={
                totalDocuments:totaldocuments,
                totalPages:totalPages,
                currentPage:finalPage,
                limit:finalLimit
            }
           const payload = {userList,pagination};
           await redisSetSafe(cacheKey, JSON.stringify(payload), USER_CACHE_TTL);
           console.log("userList response served from MongoDB and cached", { cacheKey, ttl: USER_CACHE_TTL });
            return responseHelper.sendResponseWithData(res,payload,statusCode.OK,"User List");
            
        } catch (error) {
            console.error("❌ ERROR IN userList:");
            console.error("Error Message:", error.message);
            console.error("Error Stack:", error.stack);
            return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
            
        }

    },

    userById:async(req,res)=>{
 const {
  userId
} = req.params


        try {

            if(!userId) return responseHelper.sendErrorResponse(res,statusCode.BAD_REQUEST,"User id is required");
            const cacheKey = `user:byId:${userId}`;
            const cachedJson = await redisGetSafe(cacheKey);
            if (cachedJson) {
                const cached = JSON.parse(cachedJson);
                console.log("userById response served from Redis cache", { cacheKey });
                return responseHelper.sendResponseWithData(res,cached,statusCode.OK,"User details Fetched Successfully (cache)");
            }
            const userList = await User.aggregate([
                 {
                    $match: { _id: new ObjectId(userId) }
                },
                {
                 $project:{
                  _v:0,
                  password:0
                 }
                 
                }
            ])
         


      


            await redisSetSafe(cacheKey, JSON.stringify(userList), USER_CACHE_TTL);
            console.log("userById response served from MongoDB and cached", { cacheKey, ttl: USER_CACHE_TTL });
            return responseHelper.sendResponseWithData(res,userList,statusCode.OK,"User details Fetched Successfully");
            
        } catch (error) {
            console.error("❌ ERROR IN userById:");
            console.error("Error Message:", error.message);
            console.error("Error Stack:", error.stack);
            return responseHelper.sendErrorResponse(res,statusCode.INTERNAL_SERVER_ERROR,"Something went wrong");
            
        }

    },

   

}