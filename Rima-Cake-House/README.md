# Rima Cake House — Premium full-stack cake shop

Rima Cake House is a responsive React/Vite storefront with an Express/MongoDB API. This update preserves the existing cart, checkout, product catalogue, order tracking and admin workflows while connecting previously un-routed pages and adding customer accounts, product editing and a premium animation layer.

## Technology

- React 18 + Vite + React Router
- Framer Motion for route and component transitions
- GSAP for hero motion and staggered entrance effects
- Swiper for touch / drag / autoplay / looping 3D coverflow product carousels
- CSS keyframes for the reusable floating decoration layer and hover states
- Node.js + Express + MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- Socket.IO for authenticated private chat and real-time notifications

Three.js is intentionally not added: the requested 3D presentation is achieved with Swiper coverflow, CSS perspective and card tilt, which are lighter and better suited to this product catalogue.

## Features and routes

### Customer website

- `/` — animated homepage, featured products and 3D carousel
- `/shop` — product search, category filters, sorting, wishlist, quick view and cart actions
- `/finder` — cake finder quiz with budget-aware product recommendations
- `/customize` — guest-count cake size calculator, flavour/finish choices and Bengali/English message preview
- `/festivals` — Bangladesh festival calendar and themed collections
- `/gift/create` and `/gift/:slug` — create and open QR surprise gift pages
- `/gallery` — customer photo submission and approved gallery
- `/memories` — locally stored birthday / anniversary reminders
- `/rewards` — browser-based demo points and referral code
- `/subscriptions` — subscription and corporate enquiry form
- `/wishlist`, `/cart`, `/checkout`, `/track`, `/about`
- `/login`, `/register`, `/account` — customer authentication and a 9-section customer dashboard:
  Overview, My Orders, Tracking, Custom Cake, Wishlist, Celebrations, Rewards, Support Chat and Profile
- Customer dashboard navigation is client-side (no full-page reload); mobile sidebar and shared Light / Dark theme are supported.
- Authenticated customer support chat is private to the signed-in customer and the staff inbox. Messages are stored in MongoDB, delivered through Socket.IO, and refreshed every 10 seconds as a fallback.

### Admin / co-admin

- `/admin/login` — staff sign-in by email or phone
- `/admin` — 8-section sidebar dashboard: Overview, Orders, Products, Requests, Gallery, Kitchen Schedule, Customers and Support Inbox.
- Overview includes Total Orders, Live Products, Pending Orders, Paid Revenue, Revenue Snapshot, Recent Activity, Quick Links, Finance & P/L, Activity Logs and Notifications.
- Orders include order/payment status, delivery assignment and tracking, plus printable invoices (use the browser's Save as PDF option).
- Products include the existing product editor plus ingredient inventory, low-stock indicators and supplier management.
- Customers include order totals, customer status and internal notes. The primary Admin can assign individual Co-admin permissions.
- Support Inbox displays private customer conversations. Socket.IO provides live message updates; a 10-second refresh fallback is also enabled.
- Existing storefront appearance controls remain available under Overview, including hero slides, logo, stickers, background motion and accent colour.
- Staff roles: `admin` and `coadmin`. Customer registration always creates the `customer` role. Co-admin API access is checked against the saved permission list.

### API routes

- `/api/auth` — register, login, current user and profile update
- `/api/products` — public catalogue and protected admin catalogue management
- `/api/orders` — guest/customer order creation, customer order history, phone-based order tracking, protected admin order management
- `/api/admin` — dashboard statistics, finance/P&L, expense records, customer management, co-admin permissions, activity logs, notifications and report summary
- `/api/inventory` — ingredient stock and supplier records
- `/api/chat` — authenticated customer/admin conversations and messages
- `/api/notifications` — authenticated customer/staff notification centre
- `/api/gifts` — surprise gift creation and retrieval
- `/api/gallery` — customer image submissions and protected moderation
- `/api/inquiries` — subscription/corporate enquiries and protected admin inbox
- `/api/settings/public` — public brand, hero-slide and appearance settings
- `/api/settings` — protected Admin / Co-admin storefront appearance editor

## Local production build (Windows PowerShell)

For localhost testing, run `./BUILD-LOCAL-PRODUCTION.ps1` from the extracted project root. It creates missing local `.env` files, generates a random JWT secret, offers to rotate Admin and Co-admin passwords (and requires new ones if placeholders remain), installs dependencies, and runs the Vite production build. If MongoDB is running, you can choose to seed the staff accounts.

After the script finishes, start the API in one terminal with `cd backend; npm start`, and start the built frontend in another with `cd frontend; npm run preview -- --host 127.0.0.1`. Open `http://localhost:4173`. The API health endpoint is `http://localhost:5000/api/health`.

The script does not include passwords or JWT secrets in the ZIP. Do not reuse passwords that have been pasted into chats; create new unique passwords when prompted.

## Local setup

Requirements: Node.js 20+ and MongoDB (local or Atlas).

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Edit `backend/.env` before seeding. Set a strong unique `JWT_SECRET`, MongoDB URI and strong Admin / Co-admin passwords. The seed creates the configured staff accounts and sample cakes if the catalogue is empty.

### 2. Frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Staff accounts

The backend environment example is prefilled with the Admin and Co-admin contact emails and phone numbers supplied for this project. Set new unique passwords in `backend/.env` before running `npm run seed`. The seed script refuses placeholder or short passwords.

Change the placeholder passwords before using any public or production deployment. Do not commit `.env` files.

## Brand and appearance

The storefront brand is **Rima Cake House**. Customers can switch between Light and Dark themes; the choice is saved in that browser. Admin / Co-admin can edit the homepage hero slide text and image URLs, logo URL, floating stickers, ambient background motion and accent colour from the Website Appearance Studio. These storefront settings are saved in MongoDB and shared with all visitors.

## Contact and social links

The frontend defaults are configured for the supplied Rima Cake House contact details:

- WhatsApp: `01785039400`
- Facebook page: `https://www.facebook.com/profile.php?id=61587524031940`
- Admin Facebook: `https://www.facebook.com/md.akash.islam.61460`
- Co-admin Facebook: `https://www.facebook.com/rima.yeasmin.9887`
- Instagram: `https://www.instagram.com/akash1_official22/`

These can be overridden through `frontend/.env`.

## Important production notes

- bKash / Nagad currently collect a transaction reference and mark an order `payment_pending`; this is not a live merchant gateway. Obtain official merchant credentials and implement provider checkout + server-side callback verification before accepting automated payments.
- Product photos are edited through image URLs in the admin product editor. A managed upload service such as Cloudinary or S3 must be configured for secure direct image uploads.
- The gift page photo field supports image URLs / small base64 uploads as implemented by the existing API. Music requires a valid hosted audio URL.
- Browser reminders and demo reward points are stored locally in the visitor's browser. They are not server-side email/SMS campaigns or tamper-proof loyalty balances.
- PDF invoices and reports open a print-friendly page; select **Save as PDF** in the browser print dialog.
- Finance P/L currently calculates all-time verified paid order revenue minus expenses entered in the Finance panel (optional date filters are supported by the API). Ingredient stock is maintained as a separate manual stock ledger; automatic recipe-based deduction is not configured.
- Customer gallery uploads are held for admin approval. Configure storage and moderation limits before production-scale use.
- Configure HTTPS, production CORS origins, database backups, privacy/terms/refund policies, delivery service areas, and real catalogue data before launch.
- Respect reduced-motion preferences: automatic hero/carousel animation and decorative CSS motion are disabled or reduced when the device requests reduced motion.

## Verification

The backend JavaScript files were syntax-checked and all frontend JSX/JavaScript files were parsed with the installed TypeScript parser. A complete Vite production build and live MongoDB/API/Socket.IO test require installing the npm dependencies and connecting to a running MongoDB instance on the deployment machine. Dependency installation timed out in the build environment, so those runtime checks are explicitly not claimed as passed.
