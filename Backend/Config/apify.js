require("dotenv").config();

let { ApifyClient } = require("apify-client");

const Linkedclient = new ApifyClient({
  token: process.env.APIFY_First_API_KEY, // Get it from https://my.apify.com/account
});

const Indeedclient = new ApifyClient({
  token: process.env.APIFY_Second_API_KEY, // Get it from https://my.apify.com/account
});

module.exports = { Linkedclient, Indeedclient };
