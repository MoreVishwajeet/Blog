const { Router } = require("express");
const User = require("../models/user");
const { validateToken } = require("../services/authentication");

const router = Router();

router.get("/me", (req, res) => {
  return res.json({ user: req.user || null });
});

router.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  try {
    const token = await User.matchPasswordAndGenerateToken(email, password);
    const user = validateToken(token);

    return res.cookie("token", token).json({ user });
  } catch (error) {
    console.log(error);
    return res.status(401).json({
      error: "Incorrect Email or Password",
    });
  }
});

router.post("/logout", (req, res) => {
  return res.clearCookie("token").json({ message: "Logged out" });
});

router.get("/logout", (req, res) => {
  return res.clearCookie("token").json({ message: "Logged out" });
});

router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    await User.create({
      fullName,
      email,
      password,
    });
    return res.status(201).json({ message: "Account created" });
  } catch (error) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

module.exports = router;
