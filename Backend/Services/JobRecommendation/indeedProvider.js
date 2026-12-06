let ApifyProvider = require("../../Config/apify");

let IndeedProvider = async (
  Role,
  Country = "PK",
  maxItems = 10,
  PostedIn = "7",
) => {
  let run = await ApifyProvider.actor("deltaspider/indeed-scraper").call({
    query: Role,
    country: Country,
    maxItems: maxItems,
    fromDays: PostedIn,
  });

  let items = await ApifyProvider.dataset(run.defaultDatasetId).listItems({
    clean: true,
  });

  return items.items;
};

module.exports = IndeedProvider;
