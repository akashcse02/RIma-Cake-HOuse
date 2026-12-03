# Local production build status

The project is configured for localhost production preview:

- Frontend API base URL: `http://localhost:5000/api`
- Backend: `http://localhost:5000`
- Vite production preview: `http://localhost:4173`
- Local MongoDB database: `rimecake_house`

A production `frontend/dist` folder has **not** been generated in this environment. Attempting `npm install` here timed out while downloading packages. No build success is claimed.

On the user's Windows computer, run `BUILD-LOCAL-PRODUCTION.ps1` from the project root. The script installs dependencies (including Socket.IO and its browser client), offers to rotate staff passwords and requires new ones if placeholders remain, generates a JWT secret when needed, runs `npm run build`, and optionally runs the database seed if MongoDB is running.

After a successful build, run the backend with `npm start` and frontend with `npm run preview -- --host 127.0.0.1`. Then visit `http://localhost:4173`.

Never place `.env` files, passwords, or JWT secrets in a shared ZIP or Git repository. Rotate any password that has been exposed in a chat.
