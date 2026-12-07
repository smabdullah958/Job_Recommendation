let ApifyProvider = require("../../Config/apify");

let IndeedProvider = async (
  Role,
  Country = "PK",
  maxItems = 7,
  PostedIn = "7",
) => {
  let items = await ApifyProvider(async (client) => {
    let run = await client.actor("deltaspider/indeed-scraper").call({
      query: Role,
      country: Country,
      maxItems: maxItems,
      fromDays: PostedIn,
    });

    let result = await client.dataset(run.defaultDatasetId).listItems({
      clean: true,
    });

    return result.items;
  });

  return items;
};

module.exports = IndeedProvider;
