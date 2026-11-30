
// const Favourite = require('../models/favourite');
// const Home = require('../models/home');

// // Home Page
// exports.getIndex = (req, res, next) => {
//   Home.find()
//     .then(registeredHomes => {
//       res.render('store/index', {
//         registeredHomes: registeredHomes,
//         pageTitle: 'Airbnb Home',
//         isLoggedIn: req.isLoggedIn,
//         user: req.session.user
//       });
//     })
//     .catch(err => {
//       console.log("Error fetching homes:", err);
//       next(err);
//     });
// };

// // Homes List
// exports.getHomes = (req, res, next) => {
//   Home.find()
//     .then(registeredHomes => {
//       res.render('store/home-list', {
//         registeredHomes: registeredHomes,
//         pageTitle: 'Homes List',
//         isLoggedIn: req.isLoggedIn,
//         user: req.session.user
//       });
//     })
//     .catch(err => {
//       console.log("Error fetching homes:", err);
//       next(err);
//     });
// };

// // Bookings
// exports.getBookings = (req, res, next) => {
//   res.render('store/bookings', {
//     pageTitle: 'My Bookings',
//     isLoggedIn: req.isLoggedIn,
//     user: req.session.user
//   });
// };

// // Favourite List
// exports.getFavouriteList = (req, res, next) => {
//   Favourite.find()
//     .populate('houseId')
//     .then(favourites => {
//       const favouriteHomes = favourites
//         .filter(fav => fav.houseId)
//         .map(fav => fav.houseId);

//       res.render("store/favourite-list", {
//         favouriteHomes: favouriteHomes,
//         pageTitle: "My Favourites",
//         isLoggedIn: req.isLoggedIn,
//         user: req.session.user
//       });
//     })
//     .catch(err => {
//       console.log("Error fetching favourites:", err);
//       next(err);
//     });
// };

// // Add to Favourite
// exports.postAddToFavourite = (req, res, next) => {
//   const homeId = req.body.id;

//   Favourite.findOne({ houseId: homeId })
//     .then(fav => {
//       if (fav) {
//         console.log("Already marked as favourite");
//         return res.redirect("/favourites");
//       }

//       const newFavourite = new Favourite({
//         houseId: homeId
//       });

//       return newFavourite.save();
//     })
//     .then(result => {
//       if (result) {
//         console.log("Favourite added successfully");
//       }

//       res.redirect("/favourites");
//     })
//     .catch(err => {
//       console.log("Error while marking favourite:", err);
//       next(err);
//     });
// };

// // Remove Favourite
// exports.postRemoveFromFavourite = (req, res, next) => {
//   const homeId = req.params.homeId;

//   Favourite.findOneAndDelete({ houseId: homeId })
//     .then(result => {
//       console.log('Favourite removed:', result);
//       res.redirect('/favourites');
//     })
//     .catch(err => {
//       console.log("Error while removing favourite:", err);
//       next(err);
//     });
// };

// // Home Details
// exports.getHomeDetails = (req, res, next) => {
//   const homeId = req.params.homeId;

//   Home.findById(homeId)
//     .then(home => {
//       if (!home) {
//         return res.redirect('/homes');
//       }

//       res.render('store/home-detail', {
//         home: home,
//         pageTitle: 'Home Detail',
//         isLoggedIn: req.isLoggedIn,
//         user: req.session.user
//       });
//     })
//     .catch(err => {
//       console.log("Error fetching home details:", err);
//       next(err);
//     });
// };



const Favourite = require('../models/favourite');
const Home = require('../models/home');

// Home Page
exports.getIndex = (req, res, next) => {
  Home.find()
    .then(registeredHomes => {
      res.render('store/index', {
        registeredHomes: registeredHomes,
        pageTitle: 'Airbnb Home',
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error fetching homes:", err);
      next(err);
    });
};

// Homes List
exports.getHomes = (req, res, next) => {
  Home.find()
    .then(registeredHomes => {
      res.render('store/home-list', {
        registeredHomes: registeredHomes,
        pageTitle: 'Homes List',
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error fetching homes:", err);
      next(err);
    });
};

// Bookings
exports.getBookings = (req, res, next) => {
  res.render('store/bookings', {
    pageTitle: 'My Bookings',
    isLoggedIn: req.isLoggedIn,
    user: req.session.user
  });
};

// Favourite List
exports.getFavouriteList = (req, res, next) => {

  const userId = req.session.user.userId;

  Favourite.find({ userId: userId })
    .populate('houseId')
    .then(favourites => {

      const favouriteHomes = favourites
        .filter(fav => fav.houseId)
        .map(fav => fav.houseId);

      res.render("store/favourite-list", {
        favouriteHomes: favouriteHomes,
        pageTitle: "My Favourites",
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error fetching favourites:", err);
      next(err);
    });
};

// Add to Favourite
exports.postAddToFavourite = (req, res, next) => {

  const homeId = req.body.id;
  const userId = req.session.user.userId;

  Favourite.findOne({
    houseId: homeId,
    userId: userId
  })
    .then(fav => {

      if (fav) {
        console.log("Already marked as favourite");
        return res.redirect("/favourites");
      }

      const newFavourite = new Favourite({
        houseId: homeId,
        userId: userId
      });

      return newFavourite.save();
    })
    .then(result => {

      if (result) {
        console.log("Favourite added successfully");
      }

      res.redirect("/favourites");
    })
    .catch(err => {
      console.log("Error while marking favourite:", err);
      next(err);
    });
};

// Remove Favourite
exports.postRemoveFromFavourite = (req, res, next) => {

  const homeId = req.params.homeId;
  const userId = req.session.user.userId;

  Favourite.findOneAndDelete({
    houseId: homeId,
    userId: userId
  })
    .then(result => {
      console.log('Favourite removed:', result);
      res.redirect('/favourites');
    })
    .catch(err => {
      console.log("Error while removing favourite:", err);
      next(err);
    });
};

// Home Details
exports.getHomeDetails = (req, res, next) => {

  const homeId = req.params.homeId;

  Home.findById(homeId)
    .then(home => {

      if (!home) {
        return res.redirect('/homes');
      }

      res.render('store/home-detail', {
        home: home,
        pageTitle: 'Home Detail',
        isLoggedIn: req.isLoggedIn,
        user: req.session.user
      });
    })
    .catch(err => {
      console.log("Error fetching home details:", err);
      next(err);
    });
};

