// -------------------------------------------------
// Account Management
// -------------------------------------------------
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Joi = require('joi');

// -------------------------------------------------
// Validation Schema - Input Validation using Joi
// -------------------------------------------------
const accountSchema = Joi.object().keys({
    accountType: Joi.string().valid('Savings', 'Checking', 'Business').required().messages({
        'any.only': 'Please select a valid account type.',
        'any.required': 'Account type is required.'
    })
});

const transactionSchema = Joi.object().keys({
    type: Joi.string().valid('Deposit', 'Withdrawal').required(),
    amount: Joi.number().positive().required().messages({
        'number.base': 'Amount must be a number.',
        'number.positive': 'Amount must be greater than 0.',
        'any.required': 'Amount is required.'
    }),
    description: Joi.string().required().messages({
        'string.empty': 'Description is required.'
    })
});

const transferSchema = Joi.object().keys({
    toAccountId: Joi.string().required().messages({ 'string.empty': 'Please select an account to transfer to.' }),
    amount: Joi.number().positive().required().messages({
        'number.base': 'Amount must be a number.',
        'number.positive': 'Amount must be greater than 0.',
        'any.required': 'Amount is required.'
    }),
    description: Joi.string().required().messages({
        'string.empty': 'Description is required.'
    })
});

// List all accounts
exports.getAccounts = async (req, res) => {
    try {
        const accounts = await Account.find({ createdBy: req.user._id });
        res.render('accounts/index', { accounts });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading accounts.');
        res.redirect('/');
    }
};

// Search transactions
exports.searchTransactions = async (req, res) => {
    try {
        const { search, accountNumber, type, fromDate, toDate, minAmount, maxAmount } = req.query;

        // Secure: Collect only my account IDs
        const myAccounts = await Account.find({ createdBy: req.user._id });
        const myAccountIds = myAccounts.map(acc => acc._id);

        // Search query assembly
        let query = { accountID: { $in: myAccountIds } };

        // Description search (Regex partial match)
        if (search) {
            query.description = { $regex: search, $options: 'i' };
        }

        // Account number filtering (partial match)
        if (accountNumber) {
            // Extract all account IDs that include the entered number
            const targetIds = myAccounts
                .filter(a => a.accountNumber.includes(accountNumber))
                .map(a => a._id);

            if (targetIds.length > 0) {
                query.accountID = { $in: targetIds };
            } else {
                // If no matching account number is found
                return res.render('accounts/search', { transactions: [], myAccounts, query: req.query });
            }
        }

        // Transaction type (Deposit, Withdrawal, Transfer)
        if (type) {
            query.type = type;
        }

        // Amount range filtering
        if (minAmount || maxAmount) {
            query.amount = {};
            if (minAmount) query.amount.$gte = parseFloat(minAmount);
            if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
        }

        // Date range filtering
        if (fromDate || toDate) {
            query.date = {};
            if (fromDate) query.date.$gte = new Date(fromDate);
            if (toDate) {
                const endOfDay = new Date(toDate);
                endOfDay.setUTCHours(23, 59, 59, 999);
                query.date.$lte = endOfDay;
            }
        }

        // Search execution
        const transactions = await Transaction.find(query).populate('accountID').sort({ date: -1 });

        res.render('accounts/search', {
            transactions,
            myAccounts,
            query: req.query
        });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error searching transactions.');
        res.redirect('/accounts');
    }
};

// Create account - New account form (GET)
exports.getNewAccountForm = (req, res) => {
    res.render('accounts/new');
};

// Create account (POST)
exports.createAccount = async (req, res) => {
    // Input validation - Joi
    const result = accountSchema.validate(req.body);
    if (result.error) {
        req.flash('error', result.error.details[0].message);
        return res.redirect('/accounts/new');
    }

    try {
        const { accountType } = req.body;
        const accountNumber = Math.floor(10000000 + Math.random() * 90000000).toString();

        const newAccount = new Account({
            accountNumber,
            accountType,
            balance: 0,
            createdBy: req.user._id
        });

        await newAccount.save();
        req.flash('success', `${accountType} is created successfully!`);
        res.redirect('/accounts');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error creating account.');
        res.redirect('/accounts/new');
    }
};

// Account detail and transactions (GET /accounts/:id)
exports.getAccountDetail = async (req, res) => {
    try {
        const account = req.account; // ensureOwner middleware already fetched
        const transactions = await Transaction.find({ accountID: account._id }).sort({ date: -1 });
        res.render('accounts/detail', { account, transactions });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error loading account details.');
        res.redirect('/accounts');
    }
};

// Deposit/withdrawal form (GET /accounts/:id/transact)
exports.getTransactForm = (req, res) => {
    if (req.account.status === 'Inactive') {
        req.flash('error', 'You cannot transact with an inactive account.');
        return res.redirect(`/accounts/${req.account._id}`);
    }
    res.render('accounts/transact', { account: req.account });
};

// Deposit/withdrawal processing (POST /accounts/:id/transact)
exports.postTransaction = async (req, res) => {
    const account = req.account;

    if (account.status === 'Inactive') {
        req.flash('error', 'You cannot transact with an inactive account.');
        return res.redirect(`/accounts/${account._id}`);
    }

    // Input validation (Joi)
    const result = transactionSchema.validate(req.body);
    if (result.error) {
        req.flash('error', result.error.details[0].message);
        return res.redirect(`/accounts/${account._id}/transact`);
    }

    try {
        const { type, amount, description } = req.body;
        const parsedAmount = parseFloat(amount);

        // Withdrawal insufficient balance check
        if (type === 'Withdrawal' && account.balance < parsedAmount) {
            req.flash('error', 'You don\'t have enough balance.');
            return res.redirect(`/accounts/${account._id}/transact`);
        }

        // Update balance (Deposit: +, Withdrawal: -)
        const change = type === 'Deposit' ? parsedAmount : -parsedAmount;
        account.balance += change;
        await account.save();

        // Save transaction record
        await Transaction.create({
            accountID: account._id,
            type,
            amount: parsedAmount,
            description
        });

        req.flash('success', `${type} completed successfully.`);
        res.redirect(`/accounts/${account._id}`);
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error processing transaction.');
        res.redirect(`/accounts/${account._id}/transact`);
    }
};

// Transfer form (GET /accounts/:id/transfer)
exports.getTransferForm = async (req, res) => {
    try {
        if (req.account.status === 'Inactive') {
            req.flash('error', 'You cannot transact with an inactive account.');
            return res.redirect(`/accounts/${req.account._id}`);
        }
        // Other accounts (excluding current account, only active)
        const otherAccounts = await Account.find({
            createdBy: req.user._id,
            _id: { $ne: req.account._id },
            status: 'Active'
        });
        res.render('accounts/transfer', { account: req.account, otherAccounts });
    } catch (err) {
        console.error(err);
        res.redirect(`/accounts/${req.account._id}`);
    }
};

// Transfer processing (POST /accounts/:id/transfer)
exports.postTransfer = async (req, res) => {
    const fromAccount = req.account;

    if (fromAccount.status === 'Inactive') {
        req.flash('error', 'You cannot transact with an inactive account.');
        return res.redirect(`/accounts/${fromAccount._id}`);
    }

    // Input validation (Joi)
    const result = transferSchema.validate(req.body);
    if (result.error) {
        req.flash('error', result.error.details[0].message);
        return res.redirect(`/accounts/${fromAccount._id}/transfer`);
    }

    try {
        const { toAccountId, amount, description } = req.body;
        const parsedAmount = parseFloat(amount);

        // Withdrawal insufficient balance check
        if (fromAccount.balance < parsedAmount) {
            req.flash('error', 'You don\'t have enough balance.');
            return res.redirect(`/accounts/${fromAccount._id}/transfer`);
        }

        // Find recipient account
        const toAccount = await Account.findById(toAccountId);
        if (!toAccount) {
            req.flash('error', 'Could not find the account to transfer to.');
            return res.redirect(`/accounts/${fromAccount._id}/transfer`);
        }

        if (toAccount.status === 'Inactive') {
            req.flash('error', 'The recipient account is inactive, so you cannot transfer to it.');
            return res.redirect(`/accounts/${fromAccount._id}/transfer`);
        }

        // Update balances of both accounts
        fromAccount.balance -= parsedAmount;
        toAccount.balance += parsedAmount;
        await fromAccount.save();
        await toAccount.save();

        // Save 2 transaction records (sending side, receiving side)
        await Transaction.create({
            accountID: fromAccount._id,
            type: 'Transfer',
            amount: parsedAmount,
            description: `Transfer to ${toAccount.accountNumber}: ${description}`
        });
        await Transaction.create({
            accountID: toAccount._id,
            type: 'Transfer',
            amount: parsedAmount,
            description: `Transfer from ${fromAccount.accountNumber}: ${description}`
        });

        req.flash('success', `$${parsedAmount} Transfer completed successfully.`);
        res.redirect(`/accounts/${fromAccount._id}`);
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error processing transfer.');
        res.redirect(`/accounts/${req.account._id}/transfer`);
    }
};

// Toggle account status (POST /accounts/:id/toggle)
exports.toggleStatus = async (req, res) => {
    try {
        const account = req.account;
        account.status = account.status === 'Active' ? 'Inactive' : 'Active';
        await account.save();
        req.flash('success', `The account status has been changed to ${account.status}.`);
        res.redirect(`/accounts/${account._id}`);
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error changing account status.');
        res.redirect(`/accounts/${req.account._id}`);
    }
};
