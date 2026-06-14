// -------------------------------------------------
// Admin Routes
// -------------------------------------------------
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Admin authentication middleware - It should be active as well
const isAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.isAdmin) {
        if (req.user.status === 'Inactive') {
            req.logout((err) => {
                req.flash('error', 'Your admin account has been deactivated.');
                return res.redirect('/users/login');
            });
            return;
        }
        return next();
    }
    req.flash('error', 'You do not have permission to access this page.');
    res.redirect('/');
};

// Apply isAdmin middleware to all admin routes
router.use(isAdmin);

// Dashboard
router.get('/', adminController.getDashboard);

// Users Management
router.get('/users', adminController.getUsers);
router.post('/users/:id/toggle', adminController.toggleUserStatus);

// Accounts Management
router.get('/accounts', adminController.getAccounts);
router.post('/accounts/:id/toggle', adminController.toggleAccountStatus);

// Transactions Management
router.get('/transactions', adminController.getTransactions);

module.exports = router;
