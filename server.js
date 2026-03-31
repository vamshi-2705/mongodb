const express = require("express");
const bcrypt = require("bcrypt");
const path = require("path");
require("dotenv").config();

const connectDB = require("./database");
const User = require("./models/User");

const app = express();
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

/* ======================
   FETCH USER (by email)
====================== */
app.get("/user/:email", async (req, res) => {
  const user = await User.findOne({ email: req.params.email });
  res.json(user);
});

/* ======================
   REGISTER USER
====================== */
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.send("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    name,
    email,
    password: hashedPassword
  });

  await user.save();
  res.redirect("/login.html");
});

/* ======================
   VALIDATE / LOGIN USER
====================== */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.send("User not found");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.send("Invalid password");
  }

  res.redirect("/welcome.html");
});

/* ======================
   SERVER START
====================== */
app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});