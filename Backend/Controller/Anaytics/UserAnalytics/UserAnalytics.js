const NonNegativeAnalytics = require("../../../Services/Analytics/NonNegativeAnalytics");
const Sentry = require("../../../Config/sentry");
let Model = require("../../../Model/Auth");

//active user
const {
  WeeklyActiveUser,
  MonthlyActiveUser,
  YearlyActiveUser,
} = require("../../../Services/Analytics/UserAnalytics/ActiveUser");

const {
  WeeklyNewUser,
  MonthlyNewUser,
  YearlyNewUser,
} = require("../../../Services/Analytics/UserAnalytics/NewUser");

const {
  WeeklyUserGrowth,
  MonthlyUserGrowth,
  YearlyUserGrowth,
} = require("../../../Services/Analytics/UserAnalytics/UserGrowth");

//find retein rate trend
let {
  WeeklyRetentionRate,
  MonthlyRetentionRate,
  YearlyRetentionRate,
} = require("../../../Services/Analytics/UserAnalytics/RetentionRateTrend");

//In Active User
let InActiveUser = require("../../../Services/Analytics/UserAnalytics/InActiveUser");

//RetentionRate
let RetentionRate = require("../../../Services/Analytics/UserAnalytics/RetentionRate");

//total User
let TotalUser = require("../../../Services/Analytics/UserAnalytics/TotalUser");

//analtyice the user device
let DeviceAnalytics = require("../../../Services/Analytics/UserAnalytics/DeviceAnalytics");

//analyze user by teir country
let UserByCountry = require("../../../Services/Analytics/UserAnalytics/UserByCountry");

let UserAnalytics = async (req, res) => {
  try {
    let StartDate = new Date();
    let EndDate = new Date();
    EndDate.setDate(EndDate.getDate() - 1);
    EndDate.setHours(23, 59, 59, 999);
    let Period = req.query.period;

    //for weekly
    if (Period === "7d") {
      let [
        Active_User,
        Total_User,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      ] = await Promise.all([
        WeeklyActiveUser(Model, StartDate, EndDate),
        TotalUser(Model, EndDate),
        WeeklyNewUser(Model, StartDate, EndDate),
        WeeklyUserGrowth(Model, EndDate),
        DeviceAnalytics(EndDate),
        UserByCountry("7daysAgo", "yesterday"),
        WeeklyRetentionRate(Model, EndDate),
      ]);

      const In_Active_User = InActiveUser(Total_User, Active_User);

      const Retention_Rate = RetentionRate(Total_User, Active_User);

      console.log(
        "so the weekly resturn data is : ",
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      );
      res.status(200).json(NonNegativeAnalytics({
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      }));
    }

    //for monthly
    if (Period === "30d") {
      let [
        Active_User,
        Total_User,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      ] = await Promise.all([
        MonthlyActiveUser(Model, StartDate, EndDate),
        TotalUser(Model, EndDate),
        MonthlyNewUser(Model, StartDate, EndDate),
        MonthlyUserGrowth(Model, EndDate),
        DeviceAnalytics(EndDate),
        UserByCountry("30daysAgo", "yesterday"),
        MonthlyRetentionRate(Model, EndDate),
      ]);

      const In_Active_User = InActiveUser(Total_User, Active_User);

      const Retention_Rate = RetentionRate(Total_User, Active_User);

      console.log(
        "so the monthly resturn data is : ",
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      );
      res.status(200).json(NonNegativeAnalytics({
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      }));
    }

    //for yearly
    if (Period === "1y") {
      let [
        Active_User,
        Total_User,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      ] = await Promise.all([
        YearlyActiveUser(Model, StartDate, EndDate),
        TotalUser(Model, EndDate),
        YearlyNewUser(Model, StartDate, EndDate),
        YearlyUserGrowth(Model, EndDate),
        DeviceAnalytics(EndDate),
        UserByCountry("365daysAgo", "yesterday"),
        YearlyRetentionRate(Model, EndDate),
      ]);

      const In_Active_User = InActiveUser(Total_User, Active_User);

      const Retention_Rate = RetentionRate(Total_User, Active_User);

      console.log(
        "so the yearly resturn data is : ",
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      );
      res.status(200).json(NonNegativeAnalytics({
        Active_User,
        Total_User,
        In_Active_User,
        Retention_Rate,
        New_User,
        User_Growth,
        Device_Analytics,
        UserBy_Country,
        Retention_Rate_Trend,
      }));
    }
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "user_analytics");
      Sentry.captureException(error);
    });
    console.log("interanl error has been occur ina  controller ", error);
  }
};

module.exports = UserAnalytics;
