let { Linkedclient } = require("../../Config/apify");

let LinkedInProvider = async (
  Role,
  Country = "Pakistan",
  maxItems = 7,
  PostedIn = "pastWeek",
) => {
  let run = await Linkedclient.actor(
    "curious_coder/linkedin-jobs-scraper",
  ).call({
    keywords: Role,
    location: Country,
    limitPerSource: maxItems,
    datePosted: PostedIn,
  });

  let items = await Linkedclient.dataset(run.defaultDatasetId).listItems({
    clean: true,
  });

  return items.items;
};

module.exports = LinkedInProvider;
