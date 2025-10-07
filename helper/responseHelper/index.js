
const sendResponseWithData=(res,data,status=200,message)=>{
   return res.status(status).json(
        {
            code:status,
            success:true,
            message,
            data
        }
    )
}



const sendResponseWithoutData=(res,status=200,message)=>{
   return res.status(status).json(
        {
            code:status,
            success:true,
            message
        }
    )
}

 const sendErrorResponse=(res,status=500,message)=>{
   return  res.status(status).json(
        {
            code:status,
            success:false,
            message
        }
    )
}


module.exports = { sendResponseWithData, sendResponseWithoutData, sendErrorResponse };
