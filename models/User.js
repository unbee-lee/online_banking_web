// -------------------------------------------------
// User Model
// -------------------------------------------------
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userID: {
        type: String,
        required: true,
        unique: true, // prevents duplicate user IDs
        trim: true    // removes leading/trailing whitespace
    },
    password: {
        type: String,
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    // Personal information (optional, can be updated later)
    address: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }
}, { timestamps: true });
// timestamp : for createdAt and updatedAt

module.exports = mongoose.model('User', userSchema);