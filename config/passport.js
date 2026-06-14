// -------------------------------------------------
// Authentication using Passport.js (Local Strategy)
// Passwords are encrypted using bcrypt
// -------------------------------------------------
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/User');

module.exports = function (passport) {
    passport.use(
        new LocalStrategy({ usernameField: 'userID' }, async (userID, password, done) => {
            try {
                // 1. Find users
                const user = await User.findOne({ userID: userID });
                if (!user) {
                    return done(null, false, { message: 'ID is not registered.' });
                }

                if (user.status === 'Inactive') {
                    return done(null, false, { message: 'Your account is deactivated. Please contact the administrator.' });
                }

                // 2. Compare encrypted password with plain text password
                const isMatch = await bcrypt.compare(password, user.password);
                if (isMatch) {
                    return done(null, user);
                } else {
                    return done(null, false, { message: 'Incorrect password.' });
                }
            } catch (err) {
                return done(err);
            }
        })
    );

    // store session id information into the session
    passport.serializeUser((user, done) => done(null, user.id));
    // retrive user information from the session
    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    });
};