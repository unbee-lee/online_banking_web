// -------------------------------------------------
// Account Routes
// -------------------------------------------------
const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const Account = require('../models/Account');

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

// --------------------------------------------------------------------------------
// middleware 2: Only account owner can access 
// - Find the account in the DB using req.params.id
// - Check ownership using req.user._id.equals(account.createdBy)
// - If passed, store the account object in req.account and pass it to the next function
// --------------------------------------------------------------------------------
const ensureOwner = async (req, res, next) => {
    try {
        const account = await Account.findById(req.params.id);
        if (!account) {
            req.flash('error', 'Could not find the account.');
            return res.redirect('/accounts');
        }
        // Check ownership
        if (!req.user._id.equals(account.createdBy)) {
            req.flash('error', 'You do not have permission to access this account.');
            return res.redirect('/accounts');
        }
        req.account = account; // Pass the account object to the next function
        next();
    } catch (err) {
        console.error(err);
        res.redirect('/accounts');
    }
};

// Apply login check to all routes
router.use(ensureAuthenticated);

// GET /accounts: List of accounts
router.get('/', accountController.getAccounts);

// GET /accounts/search: Search function
router.get('/search', accountController.searchTransactions);

// GET /accounts/new: Form to open a new account
router.get('/new', accountController.getNewAccountForm);

// POST /accounts/new: Process to open a new account
router.post('/new', accountController.createAccount);

// GET /accounts/:id: Account details + transactions (owner only)
router.get('/:id', ensureOwner, accountController.getAccountDetail);

// GET /accounts/:id/transact: Deposit/withdrawal form (owner only)
router.get('/:id/transact', ensureOwner, accountController.getTransactForm);

// POST /accounts/:id/transact: Process deposit/withdrawal (owner only)
router.post('/:id/transact', ensureOwner, accountController.postTransaction);

// GET /accounts/:id/transfer: Transfer form (owner only)
router.get('/:id/transfer', ensureOwner, accountController.getTransferForm);

// POST /accounts/:id/transfer: Process transfer (owner only)
router.post('/:id/transfer', ensureOwner, accountController.postTransfer);

// POST /accounts/:id/toggle: Toggle account status (owner only)
router.post('/:id/toggle', ensureOwner, accountController.toggleStatus);

module.exports = router;
