//it is used to get credits for a login
let GetCreditsForRegistration = require("../../Utilis/GetCreditsForRegistration");
let Sentry = require("../../Config/sentry");
let UserModel = require("../../Model/Auth");
let jwt = require("jsonwebtoken");
let bcrypt = require("bcrypt");
let Login = async (req, res) => {
  try {
    let { Email, Password, deviceType } = req.body;
    if (!Email || !Password) {
      return res.status(400).status({ message: "all the field are required" });
    }
    let ExistUser = await UserModel.findOne({ Email });
    if (!ExistUser) {
      return res.status(400).json({ message: "user not exist" });
    }

    if (
      ExistUser.Password === null ||
      ExistUser.Password === undefined ||
      ExistUser.Password === ""
    ) {
      return res.status(400).json({
        message:
          "This account was created with Google. Please sign in with Google",
      });
    }

    let MatchPassword = await bcrypt.compare(Password, ExistUser.Password);
    if (!MatchPassword) {
      return res.status(400).json({ message: "wrong email or password" });
    }

    //generate a token
    let token = jwt.sign(
      {
        Email,
        UserId: ExistUser._id,
        Role: ExistUser.Role,
      },
      process.env.SecretKey,
      {
        expiresIn: "1w",
      },
    );
    //send token or a cookie toa  frontend
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000, //for 7 days
    });

    let LastActiveDate = await UserModel.findByIdAndUpdate(ExistUser._id, {
      LastActiveAt: new Date(),
      DeviceType: deviceType,
    });

    console.log(LastActiveDate);

    //check the credits through user id
    let remainingCalls = await GetCreditsForRegistration(ExistUser._id);

    console.log(remainingCalls);
    return res.status(200).json({
      message: "user is login",
      IsLoggIn: true, //when user is login than pass the islogin true
      Role: ExistUser.Role,
      remainingCalls,
      UserId: ExistUser._id,
    });
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "auth_login");
      Sentry.captureException(error);
    });
    console.log("some thing went wrong", error);
    res.status(500).json({ message: "some thing went wrong" });
  }
};
module.exports = Login;
