require("dotenv").config();

let { ApifyClient } = require("apify-client");

const client = new ApifyClient({
  token: process.env.APIFY_API_KEY, // Get it from https://my.apify.com/account
});

module.exports = client;
