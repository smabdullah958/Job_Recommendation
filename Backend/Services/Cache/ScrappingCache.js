const { redisClient } = require("../../Config/redis");

const GetScrapperCache = async (CacheKey) => {
  try {
    const CachedJobs = await redisClient.get(CacheKey);

    return CachedJobs ? JSON.parse(CachedJobs) : null;
  } catch (error) {
    console.error("Get Job Cache Error:", error.message);
    return null;
  }
};

const SetScrapperCache = async (CacheKey, { indeedJobs, linkedInJobs }) => {
  try {
    await redisClient.set(
      CacheKey,
      JSON.stringify({ indeedJobs, linkedInJobs }),
      {
        EX: 6 * 60 * 60, //6hr
      },
    );

    return true;
  } catch (error) {
    console.error("Set Job Cache Error:", error.message);
    return false;
  }
};

module.exports = {
  GetScrapperCache,
  SetScrapperCache,
};
