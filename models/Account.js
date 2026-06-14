// -------------------------------------------------
// Account Model
// -------------------------------------------------
const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    accountNumber: {
        type: String,
        required: true,
        unique: true
    },
    accountType: {
        type: String,
        required: true,
        enum: ['Savings', 'Checking', 'Business'] // enum: Only one of these values can be selected
    },
    balance: {
        type: Number,
        default: 0,
        min: 0 // min: Prevent negative balance
    },
    status: {
        type: String,
        default: 'Active',
        enum: ['Active', 'Inactive']
    },
    // Use createdBy field in the Account model to link each account to a user (1:N)
    createdBy: {
        type: mongoose.Schema.Types.ObjectId, // Reference to User Model
        ref: 'User',
        required: true
    }
}, { timestamps: true }); //createdAt, updatedAt are automatically added

module.exports = mongoose.model('Account', accountSchema);