# Lee Online Banking

A full-stack online banking web application built with Node.js, Express, MongoDB, Passport.js, and Pug. The app supports customer registration, secure login, account management, deposits, withdrawals, transfers, transaction history, search filters, and an admin panel for managing users, accounts, and transactions.

## Features

- User registration and login with Passport Local Strategy
- Password hashing with bcrypt
- Session-based authentication and flash messages
- User profile management with address and phone updates
- Create Savings, Checking, and Business accounts
- View account balances and transaction history
- Deposit and withdraw funds
- Transfer funds between the logged-in user's active accounts
- Search transactions by description, account number, type, date range, and amount range
- Activate or deactivate user-owned accounts
- Admin dashboard with user, account, and transaction statistics
- Admin management pages for users, accounts, and all transactions
- Joi validation for registration, login, profile, account, transaction, and transfer forms

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** Passport.js, passport-local
- **Password Security:** bcryptjs
- **Validation:** Joi
- **Templating:** Pug
- **Styling:** Bootstrap 5 and custom CSS

## Screenshots

### Home Page

![Home Page](screenshots/home.png)

### Account Detail

![Account Detail](screenshots/account_detail.png)

### Transaction Search

![Transaction Search](screenshots/search.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin.png)

## Project Structure

```text
banking-assignment/
├── app.js
├── config/
│   └── passport.js
├── controllers/
│   ├── accountController.js
│   ├── adminController.js
│   └── userController.js
├── models/
│   ├── Account.js
│   ├── Transaction.js
│   └── User.js
├── public/
│   └── css/
│       └── style.css
├── routes/
│   ├── accounts.js
│   ├── admin.js
│   └── users.js
├── screenshots/
│   ├── account_detail.png
│   ├── admin.png
│   ├── home.png
│   └── search.png
├── views/
│   ├── accounts/
│   ├── admin/
│   ├── users/
│   ├── index.pug
│   └── layout.pug
├── package.json
└── package-lock.json
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB database, either local or MongoDB Atlas

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd banking-assignment
```

2. Install dependencies:

```bash
npm install
```

3. Create your local environment file:

```bash
cp .env.example .env
```

4. Add your MongoDB connection string and session secret to `.env`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/bankingDB?retryWrites=true&w=majority
SESSION_SECRET=replace-this-with-a-long-random-secret
PORT=3000
```

The application loads these values with `dotenv`. The `.env` file is ignored by Git so local credentials are not committed.

5. Start the application:

```bash
npm start
```

For development with automatic restart:

```bash
npm run dev
```

6. Open the app in your browser:

```text
http://localhost:3000
```

## Available Scripts

```bash
npm start
```

Runs the app using `node app.js`.

```bash
npm run dev
```

## Main Routes

### Public and User Routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/` | Home page |
| GET | `/users/register` | Registration form |
| POST | `/users/register` | Create a new user |
| GET | `/users/login` | Login form |
| POST | `/users/login` | Authenticate user |
| GET | `/users/logout` | Log out current user |
| GET | `/users/profile` | View user profile |
| POST | `/users/profile` | Update user profile |

### Account Routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/accounts` | View current user's accounts |
| GET | `/accounts/search` | Search current user's transactions |
| GET | `/accounts/new` | New account form |
| POST | `/accounts/new` | Create a new account |
| GET | `/accounts/:id` | View account details and transactions |
| GET | `/accounts/:id/transact` | Deposit or withdrawal form |
| POST | `/accounts/:id/transact` | Process deposit or withdrawal |
| GET | `/accounts/:id/transfer` | Transfer form |
| POST | `/accounts/:id/transfer` | Process account transfer |
| POST | `/accounts/:id/toggle` | Activate or deactivate account |

### Admin Routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/admin` | Admin dashboard |
| GET | `/admin/users` | View all users |
| POST | `/admin/users/:id/toggle` | Activate or deactivate a user |
| GET | `/admin/accounts` | View all accounts |
| POST | `/admin/accounts/:id/toggle` | Activate or deactivate an account |
| GET | `/admin/transactions` | View all transactions |

## Data Models

### User

- `userID`
- `password`
- `isAdmin`
- `address`
- `phone`
- `status`
- `createdAt`
- `updatedAt`

### Account

- `accountNumber`
- `accountType`
- `balance`
- `status`
- `createdBy`
- `createdAt`
- `updatedAt`

### Transaction

- `accountID`
- `type`
- `amount`
- `description`
- `date`

## Security Notes

Sensitive values are loaded from environment variables and should not be committed to source control:

- Keep `.env` local.
- Commit `.env.example` only with placeholder values.
- Use a long, random value for `SESSION_SECRET`.

## Future Improvements

- Add automated tests for controllers, routes, and model validation
- Add stronger account-number collision handling
- Add transaction rollback support for transfers
- Add admin user creation or seeding workflow
- Add more detailed audit logs for financial operations
