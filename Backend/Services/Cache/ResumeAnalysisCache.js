const { redisClient } = require("../../Config/redis");

const TTL_Time = 40 * 60; // 40 mint

const GetResumeAnalysisCache = async (key) => {
  try {
    const cachedData = await redisClient.get(key);

    if (!cachedData) {
      return null;
    }

    return JSON.parse(cachedData);
  } catch (error) {
    console.error("Resume analysis cache read error:", error);
    return null;
  }
};

const SetResumeAnalysisCache = async (key, analysis) => {
  try {
    await redisClient.set(key, JSON.stringify(analysis), {
      EX: TTL_Time,
    });

    return true;
  } catch (error) {
    console.error("Resume analysis cache write error:", error);
    return false;
  }
};

module.exports = {
  GetResumeAnalysisCache,
  SetResumeAnalysisCache,
};
