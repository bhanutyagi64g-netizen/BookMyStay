
const express = require("express");
const path = require("path");
const dns = require("dns");
const session = require("express-session");

const MongoStore = require("connect-mongo").default;
const multer = require("multer");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const DB_PATH = "mongodb+srv://bhanutyagi64g_db_user:0nbW3KGlf32ZglDz@cluster0.4xzy8tl.mongodb.net/airbnb";

const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const hostRouter = require("./routes/hostRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/error");
const storeRouter = require("./routes/storeRouter");
const authRouter = require("./routes/authRouter");

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");

// MongoDB Session Store
const store = MongoStore.create({
  mongoUrl: DB_PATH,
  collectionName: "sessions"
});

// Random String Generator
const randomString = (length) => {
  const characters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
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
  storage: storage
};

const upload = multer(multerOptions);

// Body Parser
app.use(express.urlencoded());

// Multer Middleware
app.use(upload.single("photo"));

app.use('/uploads',express.static(path.join(rootDir,'uploads')))
app.use('/host/uploads',express.static(path.join(rootDir,'uploads')))
app.use('/homes/uploads',express.static(path.join(rootDir,'uploads')))

// Session
app.use(session({
  secret: "KnowledgeGate AI with Complete Coding",
  resave: false,
  saveUninitialized: false,
  store: store
}));

// Cookie Middleware
app.use(cookieParser());

// Login Status Middleware
app.use((req, res, next) => {
  console.log("Cookie:", req.cookies);
  console.log("Session ID:", req.sessionID);
  console.log("Session Login Status:", req.session.isLoggedIn);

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

// 404
app.use(errorsController.pageNotFound);

const PORT = 3000;

mongoose
  .connect(DB_PATH)
  .then(() => {
    console.log("Connected to Mongo");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error while connecting to Mongo", err);
  });
