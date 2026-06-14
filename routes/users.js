// -------------------------------------------------
// User Routes
// -------------------------------------------------
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// middleware 1: Only logged-in and active users can access
const ensureAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        if (req.user.status === 'Inactive') {
            req.logout((err) => {
                req.flash('error', 'Your account has been deactivated by the administrator.');
                return res.redirect('/users/login');
            });
            return;
        }
        return next();
    }
    req.flash('error', 'Please log in first.');
    res.redirect('/users/login');
};

// GET /users/register: Registration form
router.get('/register', (req, res) => res.render('users/register'));

// GET /users/login: Login form
router.get('/login', (req, res) => res.render('users/login'));

// POST /users/register: Register user
router.post('/register', userController.registerUser);

// POST /users/login: Login user
router.post('/login', userController.loginUser);

// GET /users/logout: Logout user
router.get('/logout', userController.logoutUser);

// GET /users/profile: Profile page (logged-in users only)
router.get('/profile', ensureAuthenticated, userController.getProfile);

// POST /users/profile: Update profile (logged-in users only)
router.post('/profile', ensureAuthenticated, userController.updateProfile);

module.exports = router;