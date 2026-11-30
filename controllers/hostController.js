const Home = require('../models/home');
const fs = require('fs');

// Add Home Page
exports.getAddHome = (req, res, next) => {
  res.render('host/edit-home', {
    editing: false,
    pageTitle: 'Add Home to Airbnb',
    isLoggedIn: req.isLoggedIn,
    user: req.session.user
  });
};

// Edit Home Page
exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === 'true';

  Home.findById(homeId)
    .then(home => {
      if (!home) {
        return res.redirect('/host/host-home-list');
      }

      res.render('host/edit-home', {
        home: home,
        pageTitle: 'Edit Your Home',
        editing: editing,
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error while finding home:", err);
      next(err);
    });
};

// Host Homes List
exports.getHostHomes = (req, res, next) => {
  Home.find()
    .then(registeredHomes => {
      res.render('host/host-home-list', {
        registeredHomes: registeredHomes,
        pageTitle: 'Host Homes List',
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error while fetching homes:", err);
      next(err);
    });
};

// Add Home
exports.postAddHome = (req, res, next) => {
  const { houseName, price, location, rating, description } = req.body;

  if (!req.file) {
    console.log("No image provided");
    return res.redirect("/host/add-home");
  }

  const photo = req.file.path;

  const home = new Home({
    houseName,
    price,
    location,
    rating,
    photo,
    description
  });

  home.save()
    .then(() => {
      console.log('Home saved successfully');
      res.redirect('/host/host-home-list');
    })
    .catch(err => {
      console.log("Error while saving home:", err);
      next(err);
    });
};

// Edit Home
exports.postEditHome = (req, res, next) => {
  const { id, houseName, price, location, rating, description } = req.body;

  const photo = req.file ? req.file.path : null;

  Home.findById(id)
    .then(home => {
      if (!home) {
        return res.redirect('/host/host-home-list');
      }

      // Delete old photo only when a new photo is uploaded
      if (photo && home.photo) {
        fs.unlink(home.photo, (err) => {
          if (err) {
            console.log("Error while deleting old file:", err);
          }
        });
      }

      home.houseName = houseName;
      home.price = price;
      home.location = location;
      home.rating = rating;
      home.description = description;

      // Update photo only if a new photo is uploaded
      if (photo) {
        home.photo = photo;
      }

      return home.save();
    })
    .then(result => {
      if (result) {
        console.log('Home updated successfully');
      }

      res.redirect('/host/host-home-list');
    })
    .catch(err => {
      console.log("Error while updating home:", err);
      next(err);
    });
};

// Delete Home
exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findByIdAndDelete(homeId)
    .then(() => {
      res.redirect('/host/host-home-list');
    })
    .catch(err => {
      console.log("Error while deleting home:", err);
      next(err);
    });
};