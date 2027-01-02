# DevRank Local Setup Guide (MongoDB Edition)

## Prerequisites
- Node.js 18+ (tested on Node 24)
- npm 9+
- Free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB instance)
- Judge0 endpoint (self-hosted Docker Judge0 CE recommended, or RapidAPI Judge0)

## Step 1: Configure Environment Variables
1. Create `backend/.env` using `.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/devrank?retryWrites=true&w=majority
   JWT_SECRET=your-random-secret-at-least-32-characters
   JWT_EXPIRES_IN=7d
   JUDGE0_API_URL=https://ce.judge0.com
   ```
2. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

## Step 2: Seed MongoDB
```bash
cd backend
npm install
npm run seed
```
This seeds 30 original problems, their visible + hidden test cases, 12 badges, and today's daily challenge.

To promote a user to admin after registering (in MongoDB Atlas shell / Compass):
```js
db.users.updateOne({ username: "your_username" }, { $set: { role: "admin" } })
```

## Step 3: Start Backend & Frontend
```bash
# Terminal 1
cd backend
npm test
npm run dev

# Terminal 2
cd frontend
npm install
npm run dev
```
