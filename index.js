const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const authRoute = require("./router/auth/authRoute");
const responseHelper=require("./helper/responseHelper");
const dbConnections = require("./db/dbConnections");
const jobs = require("./corns/deleteOpt");
const userRoute=require("./router/adminRoute/userRoute");
const cookieParser = require("cookie-parser");
const cors=require("cors");
const { connectRedis, getRedisClient } = require("./db/redisClient");


jobs.start();


dotenv.config();
const app = express();
const PORT = process.env.PORT||3000;


// Allow multiple origins for development
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173", // Vite
  "http://localhost:4200", // Angular
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials:true
}));
dbConnections();

// Initialize Redis connection on startup (optional via ENABLE_REDIS)
if (process.env.ENABLE_REDIS !== "false" && process.env.ENABLE_REDIS !== "0") {
connectRedis()
.then(() => console.log("Redis connected"))
.catch((err) => console.error("Failed to connect Redis:", err.message));
}

app.use(express.json());
app.use(cookieParser());

app.use(morgan("dev"));
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/admin/users",userRoute)

// Health check for Redis
app.get("/health/redis", async (req, res) => {
    try {
        if (process.env.ENABLE_REDIS === "false" || process.env.ENABLE_REDIS === "0") {
            return res.status(200).json({ ok: true, disabled: true });
        }
        const client = getRedisClient();
        const pong = await client.ping();
        return res.status(200).json({ ok: true, ping: pong, disabled: false });
    } catch (err) {
        return res.status(500).json({ ok: false, error: err.message });
    }
});

app.use((err, req, res, next) => {
    console.error("❌ ERROR CAUGHT IN GLOBAL HANDLER:");
    console.error("Error Message:", err.message);
    console.error("Error Stack:", err.stack);
    console.error("Request URL:", req.url);
    console.error("Request Method:", req.method);
responseHelper.sendErrorResponse(res,500,err.message);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ UNCAUGHT EXCEPTION:');
  console.error('Error Message:', error.message);
  console.error('Error Stack:', error.stack);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED PROMISE REJECTION:');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
});

app.listen(PORT, () => {
  console.log(`App is running on ${PORT}`);
});
