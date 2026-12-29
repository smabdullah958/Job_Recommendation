const User = require("../../Model/Auth");
const Sentry = require("../../Config/sentry");
const jwt = require("jsonwebtoken");
const GetCreditsForRegistration = require("../../Utilis/GetCreditsForRegistration");

let SendNotification = require("../../Utilis/UserNotification"); //to send a notificaiton to a user

let SendAdminNotification = require("../../Utilis/AdminNotification"); //to send a notificaiton to a admin

const SendGA4Event = require("../../Utilis/SendGA4Event");

const CreateAccountThroughGoogle = async (req, res) => {
  try {
    const { Name, Email, GoogleId, Provider, deviceType } = req.body;

    if (!Name || !Email || !GoogleId || !Provider) {
      return res.status(400).json({
        message: "Required information is missing. Please try again.",
      });
    }

    // Check if user already exists
    let user = await User.findOne({ Email });

    if (user) {
      return res
        .status(400)
        .json({ message: "Your account already exists. Please login." });
    }

    user = await User.create({
      Name,
      Email,
      GoogleId,
      Provider,
      Password: null,
      Role: "User",
      DeviceType: deviceType,
    });

    // Give free credits only once
    await GetCreditsForRegistration(user._id);

    //call a ga4 event for a credeits
    await SendGA4Event(
      process.env.Client_ID,
      "credits_allocated",
      {
        credits_allocated: 10,
        allocation_type: "signup",
      },
      user._id,
    );

    // Generate JWT
    const token = jwt.sign(
      {
        UserId: user._id,
        Email: user.Email,
        Role: user.Role,
      },
      process.env.SecretKey,
      {
        expiresIn: "7d",
      },
    );

    // Save Cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Get Remaining Credits
    const remainingCalls = await GetCreditsForRegistration(user._id);

    //send notificaiton to  a user
    let notification = await SendNotification(
      user._id,
      "New_User",
      "Welcome to our platform",
      "Thank you for signing up! We are excited to have you on board. Explore our features and enjoy your experience.",
    );

    console.log("notification sent to user : ", notification);

    //send notification to admin
    let adminNotification = await SendAdminNotification(
      "New_User",
      "A new user has signed up",
      `User ${user.Name} has signed up for an account.`,
    );

    console.log("notification sent to admin : ", adminNotification);

    console.log(user.Role, remainingCalls);

    return res.status(200).json({
      message: "Google authentication successful",
      IsLoggIn: true,
      Role: user.Role,
      remainingCalls,
      UserId: user._id,
    });
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "google_account_creation");
      Sentry.captureException(error);
    });
    console.log("internal error ", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = CreateAccountThroughGoogle;
