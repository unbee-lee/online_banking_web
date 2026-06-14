// -------------------------------------------------
//  Entry Point of Banking Application
// -------------------------------------------------

// 1. Import modules and routers
require('dotenv').config({ quiet: true });
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const flash = require('connect-flash');
const path = require('path');
const bodyParser = require('body-parser');
const userRouter = require('./routes/users');
const accountRouter = require('./routes/accounts');
const adminRouter = require('./routes/admin');

// 2. Apply passport settings
require('./config/passport')(passport);

// 3. Create Express app instance
const app = express();
const PORT = process.env.PORT || 3000;
const { MONGODB_URI, SESSION_SECRET } = process.env;

if (!MONGODB_URI || !SESSION_SECRET) {
   console.error('Missing required environment variables: MONGODB_URI and SESSION_SECRET must be set.');
   process.exit(1);
}

// 4. Set view engine (Pug)
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// 5. Set global middleware (Body Parser & Static Files)
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 6. Session & Flash Messages
app.use(session({
   secret: SESSION_SECRET,
   resave: false,
   saveUninitialized: false
}));
app.use(flash());

// 7. Set up Passport (Authentication)
app.use(passport.initialize());
app.use(passport.session());

// 8. Template Global Variables (User Authentication State & Notifications)
app.use((req, res, next) => {
   res.locals.currentUser = req.user;
   res.locals.error = req.flash('error');
   res.locals.success = req.flash('success');
   next();
});

// 9. Database Connection
mongoose.connect(MONGODB_URI)
   .then(() => console.log('Connected to MongoDB...'))
   .catch(err => console.error('Could not connect to MongoDB...', err));

// 10. Routers (Connect after all middleware is set up)
app.use('/users', userRouter);
app.use('/accounts', accountRouter);
app.use('/admin', adminRouter);

// 11. Main Page Route
app.get('/', (req, res) => {
   res.render('index', { title: 'Home' });
});

// 12. Start Server
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
