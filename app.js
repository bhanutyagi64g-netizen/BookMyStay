
require("dotenv").config();
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const multer = require("multer");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const hostRouter = require("./routes/hostRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/error");
const storeRouter = require("./routes/storeRouter");
const authRouter = require("./routes/authRouter");

const app = express();

// EJS Configuration
app.set("view engine", "ejs");
app.set("views", "views");

// Environment Variables
const DB_PATH = process.env.MONGODB_URI;
const PORT = process.env.PORT || 3000;

// MongoDB Session Store
const store = MongoStore.create({
  mongoUrl: DB_PATH,
  collectionName: "sessions"
});

// Random String Generator
const randomString = (length) => {
  const characters =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let randomStr = "";

  for (let i = 0; i < length; i++) {
    randomStr += characters.charAt(
      Math.floor(Math.random() * characters.length)
    );
  }

  return randomStr;
};

// Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(null, randomString(10) + "-" + file.originalname);
  }
});

// File Filter
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

// Multer Options
const multerOptions = {
  storage: storage,
  fileFilter: fileFilter
};

const upload = multer(multerOptions);

// Body Parser
app.use(express.urlencoded({ extended: true }));

// Multer Middleware
app.use(upload.single("photo"));

// Static Upload Files
app.use("/uploads", express.static(path.join(rootDir, "uploads")));
app.use("/host/uploads", express.static(path.join(rootDir, "uploads")));
app.use("/homes/uploads", express.static(path.join(rootDir, "uploads")));

// Trust Render Proxy
app.set("trust proxy", 1);

// Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: store,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

// Cookie Middleware
app.use(cookieParser());

// Login Status Middleware
app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.isLoggedIn = req.isLoggedIn;

  next();
});

// Store Routes
app.use(storeRouter);

// Protect Host Routes
app.use("/host", (req, res, next) => {
  if (req.isLoggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
});

// Host Routes
app.use("/host", hostRouter);

// Auth Routes
app.use(authRouter);

// Static Files
app.use(express.static(path.join(rootDir, "public")));

// 404 Handler
app.use(errorsController.pageNotFound);

// Connect MongoDB and Start Server
mongoose
  .connect(DB_PATH)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error while connecting to MongoDB:", err);
  });
