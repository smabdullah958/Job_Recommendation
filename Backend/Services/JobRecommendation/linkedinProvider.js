let ApifyProvider = require("../../Config/apify");

let LinkedInProvider = async (
  Role,
  Country = "Pakistan",
  maxItems = 10,
  PostedIn = "pastWeek",
) => {
  let run = await ApifyProvider.actor(
    "curious_coder/linkedin-jobs-scraper",
  ).call({
    keywords: Role,
    location: Country,
    limitPerSource: maxItems,
    datePosted: PostedIn,
  });

  let items = await ApifyProvider.dataset(run.defaultDatasetId).listItems({
    clean: true,
  });

  return items.items;
};

module.exports = LinkedInProvider;
