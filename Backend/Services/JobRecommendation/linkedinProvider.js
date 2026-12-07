let ApifyProvider = require("../../Config/apify");

let LinkedInProvider = async (
  Role,
  Country = "Pakistan",
  maxItems = 7,
  PostedIn = "pastWeek",
) => {
  let items = await ApifyProvider(async (client) => {
    let run = await client.actor("curious_coder/linkedin-jobs-scraper").call({
      keywords: Role,
      location: Country,
      limitPerSource: maxItems,
      datePosted: PostedIn,
    });

    let result = await client.dataset(run.defaultDatasetId).listItems({
      clean: true,
    });

    return result.items;
  });

  return items;
};

module.exports = LinkedInProvider;
