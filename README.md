<div align="center">

<img src="Rima-Cake-House/frontend/public/rima-cake-logo.svg" alt="Rima Cake House" width="420" />

# Rima Cake House
<img src="Rima-Cake-House/frontend/public/rima-cake-logo.svg" alt="Rima Cake House" width="420" />

### A premium, animated, full-stack cake ordering and store management platform

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-Private-lightgrey)](#license)

**Live Preview:** `https://YOUR-FRONTEND-DOMAIN` <!-- Replace with your deployed frontend URL -->

**Backend Health:** `https://YOUR-BACKEND-DOMAIN/api/health` <!-- Replace with your deployed backend URL -->

</div>

---

## About the Project

**Rima Cake House** is a responsive full-stack cake shop website built with React, Vite, Node.js, Express, and MongoDB. It combines a customer-facing storefront with authenticated customer and staff dashboards.

The project includes product discovery, cart and checkout flows, order tracking, custom cake tools, customer support chat, order administration, inventory and supplier management, finance records, and role-based co-admin permissions.

> **Live preview note:** GitHub displays this README but does not host the full-stack application. Deploy the frontend and backend first, then replace the two placeholder URLs above with your real deployment URLs.

## Live Preview

| Service | URL |
|---|---|
| Customer Website | `https://YOUR-FRONTEND-DOMAIN` |
| Backend API Health | `https://YOUR-BACKEND-DOMAIN/api/health` |
| GitHub Repository | `https://github.com/YOUR-USERNAME/YOUR-REPOSITORY` |

Replace the sample URLs after deployment. Do not publish private environment variables, database credentials, JWT secrets, or staff passwords.

## Main Features

### Customer Storefront

- Animated homepage with featured cakes and product carousel
- Product catalogue with search, category filters, sorting, quick view, wishlist, and cart
- Cake Finder with budget-aware recommendations
- Custom cake size calculator and flavour/finish selections
- Bangladesh festival collections
- Surprise gift pages with QR sharing
- Customer photo gallery with admin approval
- Birthday and anniversary reminders
- Subscription and corporate enquiry form
- Order checkout and order tracking
- Bengali and English message support in the custom cake flow
- Light and Dark themes
- Responsive layouts for desktop and mobile

### Customer Dashboard — 9 Sidebar Sections

| Menu | Purpose |
|---|---|
| Overview | Account and order summary |
| My Orders | View personal orders |
| Tracking | Check current order status |
| Custom Cake | Create a personalised cake request |
| Wishlist | Save favourite cakes |
| Celebrations | Manage birthday and special-day reminders |
| Rewards | View demo loyalty points and referral code |
| Support Chat | Private conversation with the store team |
| Profile | Update account information |

Customers must sign in to access their account and private support conversation. Customer dashboard navigation changes sections without a full-page reload.

### Admin / Co-admin Dashboard — 8 Sidebar Sections

| Menu | Purpose |
|---|---|
| Overview | Business summary and management shortcuts |
| Orders | Manage orders, payment status, delivery assignment, and tracking |
| Products | Add, edit, and remove cake products |
| Requests | Review customer and subscription enquiries |
| Gallery | Approve or reject customer photo submissions |
| Kitchen Schedule | Review orders and their preparation stages |
| Customers | View customer records, order totals, and internal notes |
| Support Inbox | Read and reply to private customer conversations |

The Overview includes order and revenue summaries, recent activity, finance information, activity logs, and notifications. The primary Admin can manage individual Co-admin permissions.

### Additional Management Features

- Finance and Profit/Loss summary
- Expense records
- Ingredient stock ledger and low-stock indicators
- Supplier records
- Delivery assignment and tracking details
- Co-admin permission controls
- Printable invoices and reports (browser **Print → Save as PDF**)
- Admin activity logs
- Notification centre
- Authenticated private chat between customers and staff
- Socket.IO live message events with a 10-second refresh fallback

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 6, React Router |
| UI and Motion | Framer Motion, Swiper, CSS animations |
| Icons and HTTP | Lucide React, Axios |
| Backend | Node.js 20+, Express 4 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time communication | Socket.IO |
| Security | Helmet, CORS, Express Rate Limit |

## Project Structure

```text
Rima-Cake-House/
├── frontend/
│   ├── public/
│   │   ├── rima-cake-logo.svg
│   │   └── ...
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── BUILD-LOCAL-PRODUCTION.ps1
└── README.md
```

## Getting Started Locally

### Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas database

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd Rima-Cake-House
```

Change the repository URL and folder name if yours are different.

### 2. Configure the backend

```bash
cd backend
```

Create a `.env` file by copying `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Set the values in `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rimecake_house
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173

ADMIN_NAME=Rima Cake Admin
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PHONE=01XXXXXXXXX
ADMIN_PASSWORD=SET_A_UNIQUE_PASSWORD_12_CHARS_OR_LONGER

COADMIN_NAME=Rima Cake Co-admin
COADMIN_EMAIL=your-coadmin-email@example.com
COADMIN_PHONE=01XXXXXXXXX
COADMIN_PASSWORD=SET_ANOTHER_UNIQUE_PASSWORD_12_CHARS_OR_LONGER
```

Use your own values. Create strong, unique staff passwords (at least 12 characters) and a long random JWT secret. Never commit `.env` to GitHub.

Install dependencies, seed the database, and start the API:

```bash
npm install
npm run seed
npm run dev
```

The API normally runs at `http://localhost:5000`.

Health check:

```text
http://localhost:5000/api/health
```

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
```

Create `frontend/.env` from `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Set the API URL:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WHATSAPP_NUMBER=YOUR_WHATSAPP_NUMBER
VITE_FACEBOOK_PAGE=YOUR_FACEBOOK_PAGE_URL
```

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal (normally `http://localhost:5173`).

## Production Deployment

The application is a full-stack project. Deploy the **frontend**, **backend**, and **database** separately.

### 1. Database — MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user with a strong password.
3. Copy the MongoDB connection string.
4. Set it as `MONGO_URI` in your backend hosting provider.
5. Configure Atlas Network Access for your hosting provider. For a quick test, Atlas may allow `0.0.0.0/0`; use the narrowest supported access policy for production.

### 2. Backend — Render (or another Node.js host)

Create a Web Service using the GitHub repository:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Add these environment variables in the hosting dashboard:

```env
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=https://YOUR-FRONTEND-DOMAIN
ADMIN_NAME=Rima Cake Admin
ADMIN_EMAIL=YOUR_ADMIN_EMAIL
ADMIN_PHONE=YOUR_ADMIN_PHONE
ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
COADMIN_NAME=Rima Cake Co-admin
COADMIN_EMAIL=YOUR_COADMIN_EMAIL
COADMIN_PHONE=YOUR_COADMIN_PHONE
COADMIN_PASSWORD=YOUR_STRONG_COADMIN_PASSWORD
```

The host normally provides `PORT` automatically. Do not hardcode a production port unless your host specifically requires it.

After the first deployment, run the seed command **once** from the backend service shell:

```bash
npm run seed
```

Only seed after checking the configured staff emails and passwords. Keep the backend URL for the next step.

### 3. Frontend — Netlify

Create a new Netlify site from the same GitHub repository:

| Setting | Value |
|---|---|
| Base directory | `frontend` |
| Build command | `npm run build` |
| Publish directory | `dist` |

Add the frontend environment variable:

```env
VITE_API_URL=https://YOUR-BACKEND-DOMAIN/api
VITE_WHATSAPP_NUMBER=YOUR_WHATSAPP_NUMBER
VITE_FACEBOOK_PAGE=YOUR_FACEBOOK_PAGE_URL
```

For React Router direct-route refresh support on Netlify, create this file:

`frontend/public/_redirects`

```text
/* /index.html 200
```

Deploy or trigger a new deploy after setting the environment variables. Then update the backend's `CLIENT_ORIGIN` with the exact deployed frontend origin (for example, `https://your-site.netlify.app`) and redeploy the backend if needed.

### 4. Verify the deployment

1. Open the frontend deployment URL.
2. Open `https://YOUR-BACKEND-DOMAIN/api/health` and confirm the API responds with a healthy status.
3. Test customer registration and login.
4. Test product browsing, cart, checkout, and order tracking.
5. Test Admin login and dashboard permissions.
6. Test private chat from a customer account and the staff inbox.
7. Test the site on mobile and desktop.

## API Route Groups

| Route | Purpose |
|---|---|
| `/api/health` | Backend health check |
| `/api/auth` | Registration, login, current user, and profile |
| `/api/products` | Public products and protected product management |
| `/api/orders` | Order creation, customer order history, tracking, and admin order management |
| `/api/admin` | Dashboard data, finance, expenses, customers, permissions, logs, and reports |
| `/api/inventory` | Ingredient stock and supplier records |
| `/api/chat` | Authenticated customer and staff conversations |
| `/api/notifications` | Customer and staff notifications |
| `/api/gifts` | Surprise gift creation and retrieval |
| `/api/gallery` | Customer photo submissions and moderation |
| `/api/inquiries` | Subscription/corporate enquiries |
| `/api/settings` | Public settings and protected appearance management |

## Important Production Notes

- **Payment gateway:** bKash/Nagad currently collect a transaction reference and mark an order as `payment_pending`. This is not a live merchant payment gateway. Official merchant integration and server-side payment verification are required before accepting automated payments.
- **Image uploads:** Product images are managed through image URLs. Configure a managed upload service such as Cloudinary or S3 before enabling production-scale uploads.
- **Rewards and reminders:** Demo reward points and celebration reminders are stored in the visitor's browser. They are not server-side loyalty balances or email/SMS campaigns.
- **Invoices and reports:** These use a print-friendly page. Choose **Print → Save as PDF** in the browser.
- **Finance:** The current P/L summary calculates verified paid order revenue minus expenses entered in the Finance panel. Ingredient stock is a manual stock ledger; automatic recipe-based stock deduction is not configured.
- **Security:** Use HTTPS, production CORS origins, strong credentials, database backups, and current dependencies. Never expose `.env` files or secrets in a public repository.
- **Policies:** Add and publish your own privacy, terms, refund, and delivery policies before public launch.

## Verification Status

The project documentation reports that backend JavaScript syntax and frontend JSX/JavaScript parsing were checked. A full production build and live MongoDB/API/Socket.IO test must be completed in the deployment environment after installing dependencies and configuring MongoDB. Do not treat deployment as verified until those checks pass.

## License

This repository is currently intended for private project use. Add a license file only if you have permission to distribute the project under a specific license.

---

<div align="center">

**Rima Cake House**  
*Made with care, for every sweet celebration.*

</div>
