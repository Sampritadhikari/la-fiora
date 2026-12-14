# LA FIORA — Luxury European Boutique Cafe

> **"Where Every Moment Blooms."**

La Fiora is a full-stack web application and management suite crafted for an international luxury European boutique cafe brand. It combines a refined customer-facing storefront (digital menu, cart & checkout, table reservations, visual gallery, guest reviews, contact concierge, and guest account dashboard) with a dedicated role-protected Admin Dashboard backed by Node.js, Express, and MongoDB.

---

## Technology Stack

### Frontend
- **React.js** (React 18, Hooks & Context API)
- **Vite** (Fast dev server & production bundler)
- **Tailwind CSS** (Custom luxury palette & typography tokens)
- **React Router** (`react-router-dom` v7)
- **Axios** (API client with JWT Bearer interceptor)
- **Lucide React** (Minimalist iconography)

### Backend & Database
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JWT** (`jsonwebtoken`) & **Bcrypt** (`bcryptjs`)
- **Multer** (Product, gallery, and logo image uploads)
- **express-rate-limit** & **cors**

---

## Project Structure

```text
la-fiora/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   │   └── seedData.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── admin/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (LTS recommended) and **npm**
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on `mongodb://127.0.0.1:27017` OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URI)

---

## MongoDB Setup

### Option A: Local MongoDB Community Server
1. Install **MongoDB Community Server** for your OS and start the `mongod` service.
2. Confirm MongoDB is listening on `mongodb://127.0.0.1:27017`.
3. Set `MONGO_URI=mongodb://127.0.0.1:27017/la_fiora` in `backend/.env`.

### Option B: MongoDB Atlas (Cloud)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow your IP address in **Network Access**.
3. Copy the connection string (`mongodb+srv://<username>:<password>@...`) and paste it into `backend/.env` as `MONGO_URI`.

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/la_fiora
JWT_SECRET=replace_with_a_long_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_SEED_EMAIL=admin@lafiora.com
ADMIN_SEED_PASSWORD=LaFioraAdmin@2026
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=/api
VITE_MEDIA_URL=
```

> During local development, Vite proxies `/api` and `/uploads` directly to `http://localhost:5000`. In separate-origin production deployments, set `VITE_API_URL=https://your-api-domain.com/api` and `VITE_MEDIA_URL=https://your-api-domain.com`.

---

## Installation & Commands

### 1. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Seed Database (Optional / Automatic on Fresh DB)
The server automatically initializes default settings, 12 categories, 36 menu products, curated gallery images, guest reviews, sample orders/reservations, and the initial admin account when started against an empty database.

To manually seed or reset the database:
```bash
cd backend
npm run seed          # Seeds only if database has no users
npm run seed -- --force   # Clears existing collections and re-seeds fresh data
```

### 3. Run Backend Server
```bash
cd backend
npm run dev     # Starts Express API with nodemon on http://localhost:5000
# or for production:
npm start
```

### 4. Run Frontend Server
```bash
cd frontend
npm run dev     # Starts Vite dev server on http://localhost:5173
```

---

## Admin Account & Demo Credentials

After initial seeding:
- **Admin Portal URL:** `http://localhost:5173/admin/login`
- **Admin Email:** `admin@lafiora.com` (or `ADMIN_SEED_EMAIL` from `.env`)
- **Admin Password:** `LaFioraAdmin@2026` (or `ADMIN_SEED_PASSWORD` from `.env`)

Sample Customer Account (for testing `/login` & `/account`):
- **Customer Email:** `aarav@example.com`
- **Customer Password:** `Customer@2026`

> **Security Note:** Change the seeded administrator password and `JWT_SECRET` before deploying to production.

---

## Editable Placeholder Business Content

Address, phone number, email, opening hours, WhatsApp link, and social handles come pre-filled with clearly labeled placeholder values (`14 Rue Royale Heritage Lane (Placeholder Address)`, `+91 98000 00000 (Placeholder)`, `concierge@lafiora-cafe.example`). You can update all business details live at any time from **Admin Dashboard → Settings**, which immediately updates the Footer, Contact page, and Checkout calculations.

---

## Deployment Instructions

### Option A: All-in-One on Vercel (Vercel Services — Beta)

The root [`vercel.json`](vercel.json) configures **Vercel Services** to deploy both `frontend` (React + Vite) and `backend` (Express) together under a single URL (`/api/*` and `/uploads/*` routed to `backend`, all other routes to `frontend`):

1. **Database:** Add **MongoDB Atlas** via Vercel Marketplace (`vercel integration add mongodb-atlas`, which sets `MONGODB_URI`) or supply your Atlas connection string as `MONGO_URI`.
2. **Import Repo at Root (`.`):** Link the GitHub repository on Vercel with the root directory left empty (`.`).
3. **Environment Variables:** Configure `MONGO_URI` (or `MONGODB_URI`), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `ADMIN_SEED_EMAIL`, and `ADMIN_SEED_PASSWORD`.

> **Note:** On serverless runtimes, image uploads written to `/tmp` are ephemeral across cold starts; for persistent custom uploads in production, configure remote image URLs or object storage.

### Option B: Separate Backend (Render) + Frontend (Vercel)

1. **Database:** Provision a free MongoDB Atlas cluster and obtain its `MONGO_URI`.
2. **Backend (Render via included `render.yaml`):**
   - Click **New → Blueprint** on [Render](https://render.com) and select this GitHub repository (`render.yaml` is already configured with `rootDir: backend`).
   - Set environment variables: `MONGO_URI`, `CLIENT_URL` (your Vercel frontend URL, no trailing slash), and `ADMIN_SEED_PASSWORD`.
   - Copy your deployed Render backend URL (e.g., `https://la-fiora-backend.onrender.com`).
3. **Frontend (Vercel via included `frontend/vercel.json`):**
   - Import this GitHub repository on [Vercel](https://vercel.com) or deploy using `vercel` CLI inside `frontend/`.
   - Set **Root Directory** to `frontend` (`frontend/vercel.json` handles SPA routing rewrites automatically).
   - Configure environment variables:
     - `VITE_API_URL=https://your-backend-domain.onrender.com/api`
     - `VITE_MEDIA_URL=https://your-backend-domain.onrender.com`
