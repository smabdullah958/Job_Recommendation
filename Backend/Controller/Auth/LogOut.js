let Sentry = require("../../Config/sentry");

let LogOut = async (req, res) => {
  try {
    res.clearCookie("token", {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
    console.log("Logout Successfully");
    res.status(200).json({ message: "LogOut successfully" });
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "auth_logout");
      Sentry.captureException(error);
    });
    console.log("internal error ", error);
    res.status(500).json({ message: "internal error" });
  }
};

module.exports = LogOut;
