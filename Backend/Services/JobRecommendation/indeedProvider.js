let { Indeedclient } = require("../../Config/apify");

let IndeedProvider = async (
  Role,
  Country = "PK",
  maxItems = 7,
  PostedIn = "7",
) => {
  let run = await Indeedclient.actor("deltaspider/indeed-scraper").call({
    query: Role,
    country: Country,
    maxItems: maxItems,
    fromDays: PostedIn,
  });

  let items = await Indeedclient.dataset(run.defaultDatasetId).listItems({
    clean: true,
  });

  return items.items;
};

module.exports = IndeedProvider;
