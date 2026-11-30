const { check, validationResult } = require("express-validator");
const User = require('../models/user');
const bcrypt = require('bcryptjs');

// Login Page
exports.getLogin = (req, res, next) => {
  res.render("auth/login", {
    pageTitle: "Login",
    isLoggedIn: req.session.isLoggedIn || false,
    errors: [],
    oldInput: {
      email: ""
    },
    user: {},
  });
};

// Signup Page
exports.getSignup = (req, res, next) => {
  res.render("auth/signup", {
    pageTitle: "Signup",
    isLoggedIn: req.session.isLoggedIn || false,
    errors: [],
    oldInput: {
      firstName: "",
      lastName: "",
      email: "",
      userType: "guest"
    },
    user: {},
    
  });
};

// Signup
exports.postSignup = [

  // First Name Validation
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First Name should contain only alphabets"),

  // Last Name Validation
  check("lastName")
    .trim()
    .matches(/^[A-Za-z\s]*$/)
    .withMessage("Last Name should contain only alphabets"),

  // Email Validation
  check("email")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  // Password Validation
  check("password")
    .isLength({ min: 8 })
    .withMessage("Password should be at least 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Password should contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password should contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain at least one number")
    .matches(/[\W]/)
    .withMessage("Password should contain at least one special character"),

  // Confirm Password Validation
  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Password and Confirm Password should be same");
      }
      return true;
    }),

  // User Type Validation
  check("userType")
    .notEmpty()
    .withMessage("Please select a user type")
    .isIn(["guest", "host"])
    .withMessage("Invalid user type selected"),

  // Terms & Conditions Validation
  check("terms")
    .custom((value) => {
      if (value !== "on") {
        throw new Error("Please accept the terms and conditions");
      }
      return true;
    }),

  // Final Signup Middleware
  (req, res, next) => {

    const { firstName, lastName, email, password, userType } = req.body;

    const errors = validationResult(req);

    // If validation fails
    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        isLoggedIn: req.session.isLoggedIn || false,
        errors: errors.array(),
        oldInput: {
          firstName,
          lastName,
          email,
          userType
        }
      });
    }

    // Hash Password
    bcrypt.hash(password, 12)
      .then(hashedPassword => {

        // Create User
        const user = new User({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          userType
        });

        // Save User
        return user.save();
      })
      .then(() => {
        res.redirect("/login");
      })
      .catch(err => {
        return res.status(422).render("auth/signup", {
          pageTitle: "Signup",
          isLoggedIn: req.session.isLoggedIn || false,
          errors: [{ msg: err.message }],
          oldInput: {
            firstName,
            lastName,
            email,
            userType
          }
        });
      });
  }
];

// Login
exports.postLogin = async (req, res, next) => {

  const { email, password } = req.body;

  try {

    // Find User
    const user = await User.findOne({ email });

    // If User does not exist
    if (!user) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login",
        isLoggedIn: req.session.isLoggedIn || false,
        errors: [{ msg: "User does not exist" }],
        oldInput: { email }
      });
    }

    // Compare Password
    const doMatch = await bcrypt.compare(password, user.password);

    // If Password does not match
    if (!doMatch) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login",
        isLoggedIn: req.session.isLoggedIn || false,
        errors: [{ msg: "Incorrect password" }],
        oldInput: { email }
      });
    }

    // Login Successful
   req.session.isLoggedIn = true;
req.session.user = {
  userId: user._id.toString(),
  userType: user.userType
};

    return req.session.save(() => {
      res.redirect("/");
    });

  } catch (err) {
    console.log(err);

    return res.status(500).render("auth/login", {
      pageTitle: "Login",
      isLoggedIn: req.session.isLoggedIn || false,
      errors: [{ msg: "Something went wrong. Please try again." }],
      oldInput: { email: req.body.email }
    });
  }
};

// Logout
exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });


};



