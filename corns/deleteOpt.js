const { CronJob } = require('cron');
const OTPSchema = require('../models/ResetOTP');

const job = new CronJob('0 * * * * *', async () => {
  try {
    const result = await OTPSchema.deleteMany({ expiresAt: { $lt: new Date() } });
    // console.log('Expired OTPs deleted:', result.deletedCount);
  } catch (err) {
    console.error('Error deleting expired OTPs:', err);
  }
  
});

module.exports = job;
