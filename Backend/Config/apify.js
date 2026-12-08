require("dotenv").config();

const { ApifyClient } = require("apify-client");

const ApifyKeys = [
  process.env.APIFY_First_API_KEY,
  process.env.APIFY_Second_API_KEY,
  process.env.APIFY_Third_API_KEY,
  process.env.APIFY_Fourth_API_KEY,
  process.env.APIFY_Fifth_API_KEY,
].filter(Boolean);

const isRateLimitError = (error) => {
  const status = error.statusCode || error.status || error.response?.status;

  return status === 429;
};

const ApifyProvider = async (operation) => {
  if (ApifyKeys.length === 0) {
    throw new Error("No Apify API keys configured");
  }

  let lastError;

  for (let i = 0; i < ApifyKeys.length; i++) {
    const client = new ApifyClient({
      token: ApifyKeys[i],
    });

    try {
      console.log(`Using Apify API key ${i + 1}`);

      return await operation(client);
    } catch (error) {
      lastError = error;

      if (!isRateLimitError(error)) {
        return new Error("plz try again later");
      }

      console.log(`Apify key ${i + 1} rate limit reached. Trying next key...`);
    }
  }

  return new Error("plz try again later");
};

module.exports = ApifyProvider;
