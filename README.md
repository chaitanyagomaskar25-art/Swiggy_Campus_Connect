# Swiggy Campus Connect

> **From Craving to Hostel Delivery — Modular MERN + Socket.IO Campus Food Ecosystem**

Swiggy Campus Connect is a full-stack campus food ordering platform with **Student**, **Campus Runner**, and **Admin** portals, real-time **Socket.IO** synchronization, **MongoDB/Mongoose** persistence, **Cloudinary** uploads, and **Razorpay Test Mode** checkout.

---

## Folder Structure

Each workspace is self-contained with its own `node_modules/`, `.gitignore`, `.env`, `.env.example`, `package.json`, and `package-lock.json`:

```text
Swiggy/
├── client/                     # React + Vite + Tailwind CSS + Redux Toolkit frontend
│   ├── src/
│   │   ├── components/         # Reusable UI primitives (ui/), auth guards, PortalLayout
│   │   ├── config/             # API base URL configuration
│   │   ├── hooks/              # Custom hooks (useToast)
│   │   ├── pages/              # LandingPage, Student, Runner & Admin portal pages
│   │   ├── services/           # Axios API clients & Socket.IO client
│   │   ├── store/              # Redux Toolkit slices (auth, cart, notifications, toast, app)
│   │   ├── utils/              # Formatters & helpers
│   │   └── __tests__/          # Jest + React Testing Library suite
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json             # SPA routing rewrites for Vercel
│   └── vite.config.js
│
├── server/                     # Node.js + Express + Mongoose + Socket.IO backend
│   ├── src/
│   │   ├── config/             # DB, Cloudinary, Razorpay, environment setup
│   │   ├── controllers/        # Route controllers for auth, catalog, pools, orders, etc.
│   │   ├── jobs/               # Background DelayShield SLA monitor (60s interval)
│   │   ├── middleware/         # JWT auth, RBAC, rate limiters, upload & error handlers
│   │   ├── models/             # 25 Mongoose schemas with indexes & relationships
│   │   ├── routes/             # Express API routers
│   │   ├── seed/               # Realistic campus, hostel, restaurant, dish & user seeds
│   │   ├── services/           # Transactional & business logic services
│   │   └── sockets/            # Authenticated Socket.IO rooms & event handlers
│   ├── tests/                  # Jest + Supertest + MongoDB Memory Server + Socket.IO tests
│   ├── uploads/                # Local fallback upload directory (.gitkeep)
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── render.yaml             # Render Web Service deployment config
│
├── .gitignore
├── package.json                # Root convenience scripts (--prefix client / server)
└── README.md                   # Main project documentation
```

---

## Core Features & Portals

1. **Public Landing & Authentication (`/`, `/login`, `/register`)**:
   - Modern landing page with feature showcase and portal entry points.
   - JWT access tokens (15m) + HTTP-only refresh cookie rotation (7d), `bcryptjs` (12 salt rounds), and role-based access (`STUDENT`, `RUNNER`, `ADMIN`).
   - Student college ID upload (Cloudinary) with Admin approval/rejection.
2. **Anti-Crave Discovery (`/anti-crave`)**:
   - Deterministic elimination filters (`No Deep-Fried`, `No Heavy Gravy`, `No Extra Spicy`, `No Maida`), `maxPrice`, `maxTotalTimeMins`, and `Strict Verified Only`.
   - Built-in mood presets (`Exam Night Light`, `Month-End Budget`, `Quick Between Classes`, `Late-Night Cravings`) plus custom preset CRUD in MongoDB.
3. **Crave-Match (`/crave-match`)**:
   - Real-time Socket.IO group swiping rooms (2–10 participants), `LIKE` / `DISLIKE` / `SUPER_LIKE`, 60% majority matching + top-three tie-breaker, and fair participant-level payment splitting.
4. **Campus Pools (`/pools`)**:
   - Server-controlled 15-minute hostel pools with dynamic delivery fee tiers (`< ₹299` standard, `₹299–₹499` with 3+ participants = 50% off, `₹500+` with 4+ participants or 3+ rooms = ₹0 external delivery fee).
5. **Ordering, Payments & Simulator (`/cart`, `/orders`, `/admin`)**:
   - Supports `SOLO`, `CRAVE_MATCH`, and `CAMPUS_POOL` orders with Swiggy Money and Razorpay Test Mode HMAC verification.
   - Authenticated Admin Simulator advances orders from `PLACED` → `PREPARING` → `PARTNER_EN_ROUTE` → `AT_CAMPUS_GATE` → `COLLECTED_BY_RUNNER` → `OUT_FOR_HOSTEL` → `DELIVERED`.
6. **Campus Runner Portal (`/runner`)**:
   - Runner onboarding, Admin approval, online/offline toggle, atomic assignment claiming, 2-stage 4-digit OTP verification (Gate Handover + Student Delivery), and earnings ledger.
7. **DelayShield (`/delay-shield/:orderId`) & Admin Command Center (`/admin`)**:
   - Automated 60-second SLA monitoring, coarse zone labels (no exact GPS or phone exposure), Cloudinary evidence upload, auto-resolution (15–29m delay) & Human Review (30m+ delay), and Pilot Analytics.

---

## Local Setup & Commands

```bash
# 1. Install dependencies inside client/ and server/
npm run install:mern

# 2. Configure environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Seed MongoDB with realistic campuses, hostels, restaurants, dishes & users
npm run seed --prefix server

# 4. Run development servers (separate terminals)
npm run dev:server   # Express + Socket.IO on http://localhost:5000
npm run dev:client   # React + Vite on http://localhost:5173
```

### Testing & Production Build

```bash
# Backend integration & Socket.IO tests (Jest + Supertest + MongoDB Memory Server)
npm test --prefix server

# Frontend component & page tests (Jest + React Testing Library)
npm test --prefix client

# Frontend production build
npm run build --prefix client
```

---

## Demo Accounts

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Verified Student** | `student@campus.edu` | `Password123!` | Verified college ID, ₹500 Swiggy Money |
| **Unverified Student** | `student2@campus.edu` | `Password123!` | Pending college ID verification |
| **Campus Runner** | `runner@campus.edu` | `Password123!` | Approved runner for gate-to-hostel handoffs |
| **Admin** | `admin@swiggy.com` | `Password123!` | Full Ops Console, Verifications & Order Simulator |

---

## Environment Variables & Deployment

- **Server (`server/.env`)**: `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (see [server/.env.example](file:///home/pratiksha/Desktop/Swiggy/server/.env.example)).
- **Client (`client/.env`)**: `VITE_API_BASE_URL`, `VITE_SOCKET_URL`, `VITE_RAZORPAY_KEY_ID` (see [client/.env.example](file:///home/pratiksha/Desktop/Swiggy/client/.env.example)).
- **Hosting**: Deploy `server/` as a Render Web Service ([server/render.yaml](file:///home/pratiksha/Desktop/Swiggy/server/render.yaml)) for persistent Socket.IO, and `client/` on Vercel ([client/vercel.json](file:///home/pratiksha/Desktop/Swiggy/client/vercel.json)) with MongoDB Atlas.
- **Note**: External restaurant and delivery partner operations run through the authenticated Admin/Demo Simulator (no commercial Swiggy API credentials).
