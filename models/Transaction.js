// -------------------------------------------------
// Transaction Model
// -------------------------------------------------
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    // Reference to Account Model
    accountID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Deposit', 'Withdrawal', 'Transfer']
    },
    amount: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true // Ex: "ATM Deposit", "Transfer to friend"
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Transaction', transactionSchema);