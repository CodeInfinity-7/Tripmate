# Tripmates

A travel-buddy web app (MERN). Users sign up, build a profile (photo + bio), post trips for others to join,
chat with trip members, split expenses, and browse or publish tour packages.

## Features
- Register / login (JWT, bcrypt-hashed passwords)
- Profile with photo (resized in the browser) and bio
- Post a trip, join/leave, group chat (polls every 4 seconds), expense tracker with "who owes what"
- Tour packages: agencies and guides publish, anyone can search by destination

## Tech
MongoDB, Express.js, React (Vite), Node.js

## Architecture
```
client/  React UI (src/App.jsx, src/api.js)
server/  Express API: routes/ (auth, users, trips, packages), models/ (Mongoose), middleware/auth.js
```
Browser -> /api (Vite proxy in dev) -> Express -> MongoDB

## Setup
1. Install Node 18+ and MongoDB (or use a free MongoDB Atlas URI).
2. `cd server && cp .env.example .env` and edit values, then `npm install`
3. `cd client && npm install`

## Run
- Terminal 1: `cd server && npm run dev`  (API on :5000)
- Terminal 2: `cd client && npm run dev`  (app on :5173)

## API summary
POST /api/auth/register, /login · GET/PUT /api/users/me · GET/POST /api/trips · GET /api/trips/:id
POST /api/trips/:id/join, /leave, /messages, /expenses · GET/POST/DELETE /api/packages

## Known limitations
- Chat uses polling, not WebSockets.
- Avatars are stored as small data URLs in MongoDB, not in file storage.
- No automated tests yet; add manual test notes below.

## Screenshots
(add yours)

## AI development experience (Code0)
(Write this yourself after using Code0: 3-5 real tasks, how it helped, what you verified, the outcome.)
