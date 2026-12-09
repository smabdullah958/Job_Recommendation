const { redisClient } = require("../../Config/redis");

const GetJobRecommendationCache = async (CacheKey) => {
  try {
    const CachedJobs = await redisClient.get(CacheKey);

    return CachedJobs ? JSON.parse(CachedJobs) : null;
  } catch (error) {
    console.error("Get Recommendation Cache Error:", error.message);
    return null;
  }
};

const SetJobRecommendationCache = async (CacheKey, Jobs) => {
  try {
    await redisClient.set(CacheKey, JSON.stringify(Jobs), {
      EX: 6 * 60 * 60,
    });

    return true;
  } catch (error) {
    console.error("Set Recommendation Cache Error:", error.message);
    return false;
  }
};

module.exports = {
  GetJobRecommendationCache,
  SetJobRecommendationCache,
};
