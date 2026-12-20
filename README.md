<div align="center">

# Swiggy Campus Connect

**From Craving to Hostel Delivery — A Full-Stack MERN + Socket.IO Campus Food Ecosystem**

[![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=0F172A)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Modern_UI-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![Tests](https://img.shields.io/badge/Tests-Jest%20%7C%20Supertest%20%7C%20RTL-C21325?logo=jest&logoColor=white)](#testing--quality-assurance)

*Built for Indian university campuses — combining elimination-first food discovery, real-time group swiping, 15-minute hostel pools, verified student runners, and automated delay protection across **Student**, **Campus Runner**, and **Admin** portals.*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Model (25 Collections)](#database-model-25-collections)
- [Real-Time Socket.IO Events](#real-time-socketio-events)
- [API Route Groups](#api-route-groups)
- [Demo Accounts](#demo-accounts)
- [Quick Start (Local Setup)](#quick-start-local-setup)
- [Environment Variables](#environment-variables)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Deployment Guide](#deployment-guide)
- [Security & Simulation Notes](#security--simulation-notes)

---

## Overview

Ordering food inside a large university campus is different from standard city delivery: external delivery partners typically stop at the **campus gate**, hostel groups struggle to agree on **what to order**, and students often want to filter out heavy/fried/spicy food during exams or late nights.

**Swiggy Campus Connect** solves this end-to-end with three role-based portals:

| Portal | Primary Users | Capabilities |
| :--- | :--- | :--- |
| **Student Portal** | Verified College Students | Browse kitchens, Anti-Crave filtering, Crave-Match rooms, 15-min Campus Pools, cart & Razorpay Test Mode checkout, live order tracking, DelayShield claims, Swiggy Money wallet |
| **Campus Runner Portal** | Approved Student Runners | Online/offline toggle, atomic gate-to-hostel assignment claiming, 2-stage 4-digit OTP handoff verification, earnings ledger & trip history |
| **Admin Command Center** | Campus Operations Admins | Student & Runner ID verification, college/hostel/gate/fee configuration, restaurant & Anti-Crave catalog CRUD, live Order & Delivery Simulator, DelayShield review & Pilot Analytics |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["client/ (React + Vite + Redux Toolkit)"]
        UI["Student, Runner & Admin Portals"]
        SOCK_C["Socket.IO Client"]
        API_C["Axios Client (JWT + Refresh)"]
    end

    subgraph Server["server/ (Node.js + Express + Socket.IO)"]
        ROUTES["REST API (/api/*)"]
        AUTH["JWT + RBAC Middleware"]
        SVCS["Business & Transaction Services"]
        SLA["DelayShield SLA Monitor (60s)"]
        SOCK_S["Authenticated Socket.IO Rooms"]
    end

    subgraph Infra["Data & Integrations"]
        MONGO[("MongoDB Atlas\n25 Mongoose Models")]
        CLOUD["Cloudinary\n(Local uploads/ fallback)"]
        RZP["Razorpay Test Mode\n(HMAC Verification)"]
    end

    UI --> API_C --> ROUTES --> AUTH --> SVCS --> MONGO
    UI --> SOCK_C <--> SOCK_S <--> SVCS
    SLA --> SVCS
    SVCS --> CLOUD
    SVCS --> RZP
```

---

## Core Features

### 1. Anti-Crave Food Discovery (`/anti-crave`)
- **Deterministic exclusion engine** powered by structured MongoDB `FoodItem` attributes (zero external AI dependency).
- **4 Exclusion Filters**: `No Deep-Fried`, `No Heavy Gravy`, `No Extra Spicy`, `No Maida`.
- Additional controls: `maxPrice`, `maxTotalTimeMins`, and **Strict Verified Only** (excludes `INCOMPLETE` ingredient entries; unverified items display an amber warning badge).
- **4 Built-In Mood Presets**: *Exam Night Light*, *Month-End Budget*, *Quick Between Classes*, and *Late-Night Cravings*.
- **Custom Preset CRUD**: Save, edit, delete, and restore personalized presets in MongoDB.

### 2. Crave-Match Group Swiping (`/crave-match`)
- Real-time collaborative rooms for **2–10 participants** via authenticated Socket.IO rooms with unique join codes and shareable links.
- Swipe deck with `LIKE`, `DISLIKE`, and `SUPER_LIKE` persisted in MongoDB with duplicate-swipe protection.
- **Consensus Engine**: Unanimous match detection, **60% majority threshold**, and a **top-3 tie-breaker** when no dish reaches 60%.
- Individual item confirmation, quantity updates, and fair per-participant payment splitting.

### 3. 15-Minute Campus Pools (`/pools`)
- Server-controlled **15-minute countdown** with synchronized Socket.IO updates, one-time **5-minute extension**, and a **3-minute post-expiry payment window**.
- **Configurable External Delivery Fee Tiers**:

| Pool Subtotal | Minimum Participation | External Delivery Fee |
| :--- | :--- | :--- |
| `< ₹299` or `< 2` participants | Standard order | Standard fee (`₹40`) |
| `₹299 – ₹499` | `≥ 3` participants | **50% off** (`₹20`) |
| `≥ ₹500` | `≥ 4` participants or `≥ 3` hostel rooms | **FREE (`₹0`)** |

- Campus Runner fee remains clearly separated; GST and coupons distribute proportionally.
- Unpaid participants are automatically pruned during settlement using **atomic MongoDB transactions**.

### 4. Ordering, Payments & Order Lifecycle Simulator (`/cart`, `/orders`, `/admin`)
- Supports **`SOLO`**, **`CRAVE_MATCH`**, and **`CAMPUS_POOL`** order flows with preserved historical item price snapshots.
- **Swiggy Money Wallet** & **Razorpay Test Mode** checkout with server-side HMAC signature verification and idempotency keys.
- **Simulated Order Progression**:
  `PLACED` → `PREPARING` → `PARTNER_EN_ROUTE` → `AT_CAMPUS_GATE` → `COLLECTED_BY_RUNNER` → `OUT_FOR_HOSTEL` → `DELIVERED`

### 5. Campus Runner Last-Mile Portal (`/runner`)
- Runner onboarding with college ID upload, emergency contact, hostel zones, safety agreement, and Admin approval gate.
- **Atomic assignment claiming** prevents two runners from accepting the same order concurrently.
- **Dual 4-Digit OTP Verification**:
  1. **Gate Handover OTP** (external partner → campus runner at gate)
  2. **Student Delivery OTP** (campus runner → student at hostel)
- Credits configurable runner earnings **exactly once**, enforces campus operating hours, parcel limits, and OTP attempt limits.

### 6. DelayShield SLA Protection (`/delay-shield/:orderId`)
- Background SLA job monitors active orders every **60 seconds**.
- Tracks promised vs. revised ETA and safe status reasons (`HEAVY_GATE_TRAFFIC`, `RESTAURANT_PREP_BACKLOG`, `WEATHER_HOLD`, `CAMPUS_SECURITY_CHECK`) using **coarse zone labels** — never exposing exact GPS coordinates or personal phone numbers.
- **Compensation Rules** (transactional & idempotent):
  - **15–29 min delay**: `₹30` coupon (**auto-resolved**)
  - **30+ min delay**: Delivery fee refund + `₹40` coupon (**`HUMAN_REVIEW`**)
- Cloudinary evidence upload with duplicate-complaint prevention.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS, React Router, Redux Toolkit, Axios, React Hook Form + Zod, Lucide React |
| **Backend** | Node.js, Express, MongoDB, Mongoose, Socket.IO, JWT + HTTP-only cookies, `bcryptjs` (12 salt rounds), Multer |
| **Integrations** | MongoDB Atlas, Cloudinary (uploads with local fallback), Razorpay Test Mode (HMAC verification) |
| **Testing** | Jest, Supertest, MongoDB Memory Server, Socket.IO Client, React Testing Library |
| **Hosting** | Vercel (Frontend SPA) + Render Web Service (Backend + persistent Socket.IO) |

---

## Project Structure

Each application is fully isolated with its own `node_modules/`, `.gitignore`, `.env`, `.env.example`, `package.json`, and `package-lock.json`.

```text
Swiggy/
├── client/                          # React + Vite frontend
│   ├── public/images/               # Local photorealistic food & hero assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                # ProtectedRoute & role guards
│   │   │   ├── landing/             # LandingHero, LandingEcosystem, LandingFooter, landingData
│   │   │   ├── layout/              # PortalLayout, Sidebar, Navbar, BottomNav, portalConfig
│   │   │   ├── profile/             # ProfileEditModal, VerificationCard, WalletSection
│   │   │   └── ui/                  # Reusable Button, Badge, Card, Input, Modal, Table, Toast, etc.
│   │   ├── config/                  # API base URL config
│   │   ├── hooks/                   # useToast
│   │   ├── pages/                   # Landing, Auth, Student, Runner & Admin pages
│   │   ├── services/                # Axios API modules & Socket.IO client
│   │   ├── store/                   # Redux Toolkit slices (auth, cart, notification, toast, app)
│   │   ├── utils/                   # Formatters & foodImages helper
│   │   └── __tests__/               # Jest + React Testing Library suite
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── vercel.json                  # SPA routing rewrites for Vercel
│   └── vite.config.js
│
├── server/                          # Node.js + Express + Socket.IO backend
│   ├── src/
│   │   ├── config/                  # Environment, MongoDB (with DNS SRV fallback)
│   │   ├── controllers/             # Auth & health controllers
│   │   ├── middleware/              # JWT auth, RBAC, Multer upload, error handler
│   │   ├── models/                  # 25 Mongoose schemas with indexes & constraints
│   │   ├── routes/                  # Modular Express API routers
│   │   ├── seeds/                   # Idempotent seedData.js for all 25 collections
│   │   ├── services/                # Domain, transaction, Socket.IO, Cloudinary & SLA services
│   │   └── utils/                   # ApiError, asyncHandler, token & transaction helpers
│   ├── tests/                       # Jest + Supertest + MongoDB Memory Server e2e suite
│   ├── uploads/                     # Multer staging & local upload fallback (.gitkeep)
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── render.yaml                  # Render Web Service config
│
├── package.json                     # Root convenience scripts (--prefix client / server)
└── README.md
```

---

## Database Model (25 Collections)

| Domain | Mongoose Collections |
| :--- | :--- |
| **Users & Campus** | `Users`, `Colleges`, `Hostels`, `CampusConfigurations`, `UserPreferences` |
| **Catalog** | `Restaurants`, `FoodItems` |
| **Crave-Match** | `CraveMatchRooms`, `CraveMatchParticipants`, `CraveMatchSwipes` |
| **Campus Pools** | `CampusPools`, `PoolParticipants` |
| **Orders & Payments** | `Carts`, `Orders`, `OrderItems`, `Payments` |
| **Runner Operations** | `CampusRunners`, `DeliveryAssignments`, `DeliveryHandoffs`, `RunnerEarnings` |
| **DelayShield & Comms** | `DelayEvents`, `EvidenceFiles`, `SupportTickets`, `CompensationRecords`, `Notifications` |

---

## Real-Time Socket.IO Events

All connections are JWT-authenticated and scoped to authorized rooms with REST recovery after reconnects:

- `crave:participant_joined` · `crave:swipe_progress` · `crave:matches_ready`
- `pool:updated` · `pool:locked`
- `order:status_changed`
- `runner:assignment_offer`
- `delayshield:alert`
- `notification:new`

---

## API Route Groups

| Base Path | Responsibility |
| :--- | :--- |
| `/api/health` | Service health check |
| `/api/auth` | Register, login, logout, refresh rotation, current user & ID upload |
| `/api/campus` | Cities, colleges, hostels & campus configurations |
| `/api/catalog` · `/api/restaurants` | Restaurants, menus, search, pagination & dish details |
| `/api/anti-crave` | Exclusion filters, mood presets & custom preset CRUD |
| `/api/crave-match` | Room lifecycle, swiping, consensus & split checkout |
| `/api/pools` | Campus Pool creation, sub-carts, extensions & settlement |
| `/api/cart` · `/api/orders` · `/api/payments` | Cart, orders, wallet ledger, Razorpay Test Mode HMAC verify & refunds |
| `/api/runner` | Runner onboarding, availability, atomic claim, dual OTPs & earnings |
| `/api/delay-shield` | Delay timeline, evidence uploads, complaints & compensation |
| `/api/notifications` | Persistent notifications, unread counts & mark-read |
| `/api/admin` | Verifications, campus/catalog/SLA CRUD, simulator & pilot analytics |

---

## Demo Accounts

All demo accounts are seeded with password **`Password123!`**:

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Verified Student** | `student@campus.edu` | `Password123!` | Verified ID, `₹500` Swiggy Money |
| **Unverified Student** | `student2@campus.edu` | `Password123!` | Pending Admin College ID verification |
| **Campus Runner** | `runner@campus.edu` | `Password123!` | Approved runner for gate-to-hostel handoffs |
| **Admin** | `admin@swiggy.com` | `Password123!` | Full Ops Console, Approvals & Order Simulator |

---

## Quick Start (Local Setup)

```bash
# 1. Install dependencies inside client/ and server/
npm run install:mern

# 2. Create environment files from templates
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Seed MongoDB (all 25 collections, campuses, menus & demo accounts)
npm run seed --prefix server

# 4. Start backend & frontend in separate terminals
npm run dev:server   # Express + Socket.IO → http://localhost:5000
npm run dev:client   # React + Vite       → http://localhost:5173
```

> **Tip:** If your local DNS struggles with MongoDB Atlas `mongodb+srv://` lookups, `server/src/config/db.js` automatically falls back to public DNS (`8.8.8.8`, `1.1.1.1`).

---

## Environment Variables

### `server/.env` ([template](./server/.env.example))

| Variable | Description |
| :--- | :--- |
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB Atlas or local connection string |
| `JWT_SECRET` | Strong secret for 15-minute access tokens |
| `JWT_REFRESH_SECRET` | Separate strong secret for 7-day refresh cookies |
| `CLIENT_URL` | Comma-separated allowed CORS origins (e.g., Vercel URL + `http://localhost:5173`) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Optional — enables Cloudinary uploads (falls back to `server/uploads/` locally) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay Test Mode credentials for HMAC verification |

### `client/.env` ([template](./client/.env.example))

| Variable | Description |
| :--- | :--- |
| `VITE_API_BASE_URL` | Backend REST API URL ending in `/api` |
| `VITE_SOCKET_URL` | Backend Socket.IO server URL |
| `VITE_RAZORPAY_KEY_ID` | Razorpay Test Mode public key ID |

---

## Testing & Quality Assurance

```bash
# Backend end-to-end audit (Jest + Supertest + MongoDB Memory Server + Socket.IO)
npm test --prefix server

# Frontend component & page tests (Jest + React Testing Library)
npm test --prefix client

# Frontend production build
npm run build --prefix client
```

**Latest Verified Results:**
- **Server (`npm test --prefix server`)**: `1` suite, `7/7` tests passed (auth, RBAC, ID verification, Anti-Crave, Crave-Match Socket.IO consensus, Campus Pools, Razorpay HMAC & rollback, runner claiming, dual OTPs, DelayShield, security guards).
- **Client (`npm test --prefix client`)**: `1` suite, `6/6` tests passed.
- **Client Build (`npm run build --prefix client`)**: `1769` modules transformed cleanly.

---

## Deployment Guide

1. **Database**: Provision a **MongoDB Atlas** cluster and whitelist your backend host IP (or `0.0.0.0/0` for Render). Run `npm run seed --prefix server` once against production/demo DB.
2. **Backend (Render)**: Deploy `server/` using [server/render.yaml](./server/render.yaml) (Web Service required for persistent Socket.IO). Configure all `server/.env` variables in Render's dashboard.
3. **Frontend (Vercel)**: Deploy `client/` using [client/vercel.json](./client/vercel.json) (includes SPA fallback rewrites). Set `VITE_API_BASE_URL`, `VITE_SOCKET_URL`, and `VITE_RAZORPAY_KEY_ID`.
4. **CORS & Cookies**: Ensure `CLIENT_URL` on Render includes your exact Vercel deployment domain so HTTP-only refresh cookies and Socket.IO handshakes succeed.

---

## Security & Simulation Notes

- **Security**: `bcryptjs` (12 salt rounds), short-lived JWT access tokens (`15m`), HTTP-only refresh cookie rotation (`7d`), strict RBAC (`STUDENT` / `RUNNER` / `ADMIN`), resource ownership checks, CORS origin allowlisting, Helmet security headers, rate limiting, and zero password/token leakage in API responses.
- **Simulation Disclaimer**: Swiggy Campus Connect does **not** use private commercial Swiggy APIs. External restaurant acceptance, kitchen prep, delivery partner dispatch, and gate arrival are powered by the authenticated **Admin/Demo Simulator**. Payment flows use **Razorpay Test Mode** and Swiggy Money wallet simulation.
