const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const express = require("express");
const cookiePaser = require("cookie-parser");

const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");

const {
  checkForAuthenticationCookie,
} = require("./middlewares/authentication");

const app = express();
const PORT = process.env.PORT || 8000;

const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGO_URL)
  .then((e) => console.log("MongoDB Connected"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookiePaser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve(__dirname, "public")));

app.use("/api/user", userRoute);
app.use("/api/blog", blogRoute);

app.get("/user/logout", (req, res) => {
  return res.clearCookie("token").redirect("/");
});

const clientDistPath = path.resolve(__dirname, "../frontend/dist");
app.use(express.static(clientDistPath));

app.get(/^(?!\/(?:api|images|uploads)(?:\/|$)).*/, (req, res) => {
  return res.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(PORT, () => console.log(`Server Started at PORT:${PORT}`));
