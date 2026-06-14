// -------------------------------------------------
// User Controller
// -------------------------------------------------
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const Joi = require('joi');

// -------------------------------------------------
// Validation Schema - Input Validation using Joi
// -------------------------------------------------
const registerSchema = Joi.object().keys({
    userID: Joi.string().max(100).required().messages({
        'string.empty': 'Please enter your ID.',
        'string.max': 'ID must be less than 100 characters.',
        'any.required': 'ID is required.'
    }),
    password: Joi.string().min(8).required().messages({
        'string.min': 'Password must be at least 8 characters long.',
        'any.required': 'Password is required.'
    }),
    confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
        'any.only': 'Passwords do not match.',
        'any.required': 'Confirm password is required.'
    })
});

const loginSchema = Joi.object().keys({
    userID: Joi.string().required().messages({ 'string.empty': 'Please enter your ID.' }),
    password: Joi.string().required().messages({ 'string.empty': 'Please enter your password.' })
});

const profileSchema = Joi.object().keys({
    address: Joi.string().trim().max(200).allow('').optional().messages({
        'string.max': 'Address must be less than 200 characters.'
    }),
    phone: Joi.string().pattern(/^[0-9]{10}$/).allow('').optional().messages({
        'string.pattern.base': 'Phone number must be 10 digits only.(e.g 0412345678)'
    })
});

// Register User
exports.registerUser = async (req, res) => {
    // Input validation - Joi
    const result = registerSchema.validate(req.body);
    if (result.error) {
        req.flash('error', result.error.details[0].message);
        return res.redirect('/users/register');
    }

    const { userID, password } = req.body;
    try {
        // Check if user already exists
        let user = await User.findOne({ userID });
        if (user) {
            req.flash('error', 'User already exists.');
            return res.redirect('/users/register');
        }

        // Create new model instance
        const newUser = new User({ userID, password });

        // Password hashing (bcrypt)
        const salt = await bcrypt.genSalt(10);
        newUser.password = await bcrypt.hash(password, salt);

        // Save to DB
        await newUser.save();

        req.flash('success', 'Successfully registered. Please log in!');
        res.redirect('/users/login');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error registering user.');
        res.redirect('/users/register');
    }
};

// Login
exports.loginUser = (req, res, next) => {
    // Input validation - Joi
    const result = loginSchema.validate(req.body);
    if (result.error) {
        req.flash('error', result.error.details[0].message);
        return res.redirect('/users/login');
    }

    passport.authenticate('local', {
        successRedirect: '/accounts',
        failureRedirect: '/users/login',
        failureFlash: true
    })(req, res, next);
};

// Profile GET
exports.getProfile = (req, res) => {
    res.render('users/profile', { user: req.user });
};

// Profile update POST
exports.updateProfile = async (req, res) => {
    // Input validation - Joi, abortEarly -> get every error
    const result = profileSchema.validate(req.body, { abortEarly: false });

    if (result.error) {
        // Join all error messages into one string
        const errorMessage = result.error.details.map(detail => detail.message).join(' / ');

        return res.render('users/profile', {
            user: req.user,
            formData: req.body,
            error: errorMessage
        });
    }

    try {
        const { address, phone } = req.body;

        // Check if phone number is already in use
        if (phone && phone !== '') {
            const existingUser = await User.findOne({ phone: phone, _id: { $ne: req.user._id } });
            if (existingUser) {
                return res.render('users/profile', {
                    user: req.user,
                    formData: req.body,
                    error: 'This phone number is already in use.'
                });
            }
        }

        await User.findByIdAndUpdate(req.user._id, { address, phone });
        req.flash('success', 'Profile updated successfully.');
        res.redirect('/users/profile');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error updating profile.');
        res.redirect('/users/profile');
    }
};

// Logout
exports.logoutUser = (req, res) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash('success', 'Logged out successfully.');
        res.redirect('/users/login');
    });
};