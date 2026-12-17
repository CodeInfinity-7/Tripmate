# TripMate

TripMate is a travel buddy web app where people can discover trips, ask to join a group, plan travel details, chat with trip members, and browse tour packages.

**Live demo:** ADD-YOUR-TRIPMATE-URL  
**GitHub repository:** ADD-YOUR-TRIPMATE-REPOSITORY

## Features

- Create an account and sign in
- Create, edit, and cancel trips with destinations, dates, budgets, available spots, descriptions, and day-by-day plans
- Browse and search trips by title or destination
- Filter by date, budget, and saved trips
- Request to join a trip; the host can approve or decline requests
- Leave trips and view trip members
- Chat with members of a trip
- Set expected per-person travel costs and see the total
- Receive in-app notifications about trip requests and changes
- View member profiles, bios, city, tags, wishlists, and trip photos
- Review a host after a trip ends
- Browse tour information and packages

## Technologies

MongoDB, Mongoose, Express, Node.js, React, Vite, JWT, bcrypt, and Leaflet.

## Architecture

```text
client/   React app built with Vite
  src/    App screens, profile, trip map, API helper, and styles
server/   Express API
  routes/ Authentication, users, trips, and tour packages
  models/  User, Trip, and Package
  middleware/ JWT authentication
```

In development, Vite proxies `/api` requests to the Express server on port 5000. In production, Express serves the built React app from `client/dist`.

## Setup and run

Requirements: Node.js 18 or later and MongoDB, either local or MongoDB Atlas.

Create `server/.env` with your own values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/tripmates
JWT_SECRET=replace-with-a-long-random-secret
```

Install dependencies and start the API:

```bash
cd server
npm install
npm run dev
```

In a second terminal, start the React app:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

## Production build

Build the client:

```bash
cd client
npm install
npm run build
```

Then start the server from the project root:

```bash
cd server
npm install
npm start
```

Set `MONGO_URI`, `JWT_SECRET`, and `PORT` in the hosting provider’s environment settings.

## Testing

This project currently has no automated test suite. Test the main workflows manually: account creation and sign-in, posting and editing a trip, requesting to join, host approval, trip chat, saved trips, and tour packages.

## Known limitations

- Trip chat refreshes by polling every four seconds rather than using WebSockets.
- The project does not currently include automated tests.
- The development-only reset option does not verify account ownership.

## Screenshots

Add screenshots to a `screenshots/` folder in the project root, then update these filenames if needed.

![TripMate home page](screenshots/home.png)
![Group trips](screenshots/grouptrips.png)
![my bookings](screenshots/mybookings.png)
![login](screenshots/login.png)
![Tour packages](screenshots/tourism.png)

## AI development experience (Code0)

The rows below are examples of possible activities. Keep only the ones that accurately describe how you used Code0, and update the verification and outcome details to match what you did.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Trip planning workflow | Example: Code0 helped me think through the trip creation and join-request flow. | Example: I checked the host approval and member access behavior in the app. | Example: I refined the trip workflow and its user-facing states. |
| Trip search and filtering | Example: Code0 helped me build or refine search and filter controls. | Example: I tried searches by destination and title and checked the date, budget, and saved-trip filters. | Example: Users can narrow the trip list to relevant options. |
| Profile and photo handling | Example: Code0 helped me work through profile editing and browser-side photo resizing. | Example: I checked profile updates and the photo size limits. | Example: Profiles support editable details and compact photos. |
| Tour package flow | Example: Code0 helped me connect package forms and API routes. | Example: I checked package creation, searching, and owner-only deletion. | Example: Agencies can publish and manage tour packages. |