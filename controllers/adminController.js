// -------------------------------------------------
// Admin Controller
// -------------------------------------------------
const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// Show admin dashboard
exports.getDashboard = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const accountCount = await Account.countDocuments();
        const transactionCount = await Transaction.countDocuments();

        res.render('admin/index', {
            title: 'Admin Dashboard',
            userCount,
            accountCount,
            transactionCount
        });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading dashboard.');
        res.redirect('/');
    }
};

// Show all users
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.render('admin/users', { title: 'Manage Users', users });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading user list.');
        res.redirect('/admin');
    }
};

// Toggle user status
exports.toggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            req.flash('error', 'Could not find the user.');
            return res.redirect('/admin/users');
        }

        user.status = user.status === 'Active' ? 'Inactive' : 'Active';
        await user.save();

        req.flash('success', `The status of user ${user.userID} has been changed to ${user.status}.`);
        res.redirect('/admin/users');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error changing user status.');
        res.redirect('/admin/users');
    }
};

// Show all accounts
exports.getAccounts = async (req, res) => {
    try {
        const accounts = await Account.find().populate('createdBy', 'userID').sort({ createdAt: -1 });
        res.render('admin/accounts', { title: 'Manage Accounts', accounts });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading accounts.');
        res.redirect('/admin');
    }
};

// Toggle account status
exports.toggleAccountStatus = async (req, res) => {
    try {
        const account = await Account.findById(req.params.id);
        if (!account) {
            req.flash('error', 'Could not find the account.');
            return res.redirect('/admin/accounts');
        }

        account.status = account.status === 'Active' ? 'Inactive' : 'Active';
        await account.save();

        req.flash('success', `The status of account ${account.accountNumber} has been changed to ${account.status}.`);
        res.redirect('/admin/accounts');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error changing account status.');
        res.redirect('/admin/accounts');
    }
};

// Show all transactions
exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate({
                path: 'accountID',
                select: 'accountNumber createdBy',
                populate: { path: 'createdBy', select: 'userID' }
            })
            .sort({ date: -1 });

        res.render('admin/transactions', { title: 'All Transactions', transactions });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading transactions.');
        res.redirect('/admin');
    }
};
