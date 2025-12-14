# Fit Plan Hub

A full-stack fitness platform where certified trainers create fitness plans and users can purchase and follow these plans.

## Features

### User & Trainer Authentication
- Signup and login for both trainers and regular users
- Password hashing with bcrypt
- JWT token authentication

### Trainer Dashboard
- Create fitness plans with title, description, price, and duration
- Edit and delete own plans
- View all created plans

### User Subscriptions
- View all available fitness plans
- Purchase/subscribe to plans (simulated payment)
- Access control - only subscribed users can view full plan details

### Follow Trainers
- Users can follow/unfollow trainers
- View list of followed trainers

### Personalized Feed
- Shows plans from followed trainers
- Displays subscribed plans
- Includes trainer information in feed items

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React
- React Router
- Axios for API calls
- Modern CSS with responsive design

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fitplanhub
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Make sure MongoDB is running on your system.

5. Start the backend server:
```bash
npm start
```
Or for development with auto-reload:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional, defaults to localhost:5000):
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Sign up (user or trainer)
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (protected)

### Plans
- `GET /api/plans` - Get all plans
- `GET /api/plans/:id` - Get plan details (with access control)
- `POST /api/plans` - Create plan (trainer only)
- `PUT /api/plans/:id` - Update plan (trainer, own plans only)
- `DELETE /api/plans/:id` - Delete plan (trainer, own plans only)
- `GET /api/plans/trainer/:trainerId` - Get trainer's plans

### Subscriptions
- `POST /api/subscriptions/:planId` - Subscribe to a plan
- `GET /api/subscriptions/my-subscriptions` - Get user's subscriptions
- `GET /api/subscriptions/check/:planId` - Check subscription status

### Trainers
- `GET /api/trainers` - Get all trainers
- `GET /api/trainers/:trainerId` - Get trainer profile
- `POST /api/trainers/:trainerId/follow` - Follow/unfollow trainer
- `GET /api/trainers/:trainerId/follow-status` - Check follow status
- `GET /api/trainers/following/list` - Get followed trainers

### Feed
- `GET /api/feed` - Get personalized feed (user only)

## Frontend Routes

- `/` - Landing page (all plans)
- `/login` - Login page
- `/signup` - Signup page
- `/trainer/dashboard` - Trainer dashboard (protected, trainer only)
- `/plans/:id` - Plan details page
- `/feed` - User personalized feed (protected, user only)
- `/trainers/:id` - Trainer profile page

## Project Structure

```
fitplanhub/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Plan.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── plans.js
│   │   ├── subscriptions.js
│   │   ├── trainers.js
│   │   └── feed.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Usage

1. Start MongoDB
2. Start the backend server
3. Start the frontend development server
4. Open `http://localhost:3000` in your browser
5. Sign up as either a user or trainer
6. If trainer: Create fitness plans in the dashboard
7. If user: Browse plans, subscribe, and follow trainers

## Notes

- Payment simulation: Subscriptions are created without actual payment processing
- Access control: Non-subscribed users see only preview information (title, trainer name, price)
- Subscribed users and plan creators see full plan details including description

