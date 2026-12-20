import { Bike, CreditCard, HeartHandshake, ShieldCheck, Sparkles, Users } from 'lucide-react';

export const CATEGORY_STRIP = [
  { label: 'Dal Khichdi', image: '/images/dish-khichdi.jpg' },
  { label: 'Paneer Tikka', image: '/images/dish-paneer.jpg' },
  { label: 'Masala Dosa', image: '/images/dish-dosa.jpg' },
  { label: 'Handi Biryani', image: '/images/dish-biryani.jpg' },
  { label: 'Campus Feast', image: '/images/hero-feast.jpg' },
  { label: 'Exam Light', image: '/images/dish-khichdi.jpg' },
];

export const SWIGGY_PILLARS = [
  {
    title: 'ANTI-CRAVE',
    subtitle: 'FILTER BY EXCLUSIONS',
    offer: 'VERIFIED MENUS',
    to: '/login',
    image: '/images/dish-khichdi.jpg',
    icon: Sparkles,
  },
  {
    title: 'CRAVE-MATCH',
    subtitle: 'GROUP FOOD SWIPING',
    offer: '60% CONSENSUS',
    to: '/login',
    image: '/images/dish-paneer.jpg',
    icon: HeartHandshake,
  },
  {
    title: 'CAMPUS POOLS',
    subtitle: '15-MIN HOSTEL ORDERS',
    offer: '₹0 DELIVERY FEE',
    to: '/login',
    image: '/images/dish-biryani.jpg',
    icon: Users,
  },
];

export const TOP_RESTAURANTS = [
  {
    id: 'bowl',
    name: 'Bowl & Balance',
    cuisine: 'North Indian · Khichdi · Healthy Bowls',
    rating: '4.8',
    time: '20–25 mins',
    offer: 'NO DEEP-FRIED · NO MAIDA',
    image: '/images/dish-khichdi.jpg',
    location: 'Main Gate Zone',
  },
  {
    id: 'tandoor',
    name: 'Tandoor Junction',
    cuisine: 'North Indian · Char-Grilled · Kebabs',
    rating: '4.7',
    time: '22–28 mins',
    offer: 'HIGH PROTEIN SPECIALS',
    image: '/images/dish-paneer.jpg',
    location: 'North Campus',
  },
  {
    id: 'dakshin',
    name: 'Dakshin Express',
    cuisine: 'South Indian · Dosa · Filter Coffee',
    rating: '4.9',
    time: '15–20 mins',
    offer: 'QUICK BETWEEN CLASSES',
    image: '/images/dish-dosa.jpg',
    location: 'Academic Block',
  },
  {
    id: 'nizam',
    name: "Nizam's Campus Kitchen",
    cuisine: 'Hyderabadi · Biryani · Late-Night',
    rating: '4.8',
    time: '25–30 mins',
    offer: '₹0 FEE ON ₹500+ POOL',
    image: '/images/dish-biryani.jpg',
    location: 'Hostel Avenue',
  },
];

export const PROJECT_PILLARS = [
  {
    step: '01',
    id: 'anti-crave',
    label: 'Anti-Crave Engine',
    tagline: 'Elimination-first food discovery',
    icon: Sparkles,
    description:
      'Filter out deep-fried, heavy gravy, extra spicy, or maida dishes with deterministic MongoDB ingredient checks and mood presets.',
    bullets: [
      '4 exclusion filters + maxPrice & maxTotalTimeMins',
      'Exam Night Light, Month-End Budget & Late-Night presets',
      'Strict Verified Only mode + custom saved presets',
    ],
  },
  {
    step: '02',
    id: 'crave-match',
    label: 'Crave-Match Rooms',
    tagline: 'Real-time Socket.IO group swiping',
    icon: HeartHandshake,
    description:
      'Create a room with up to 10 hostel friends, swipe Like / Super-Like / Dislike live, and let 60% consensus or a top-3 tie-breaker decide.',
    bullets: [
      'Live participant progress & swipe sync via Socket.IO',
      'Individual item confirmation & quantity control',
      'Fair per-participant payment splitting',
    ],
  },
  {
    step: '03',
    id: 'campus-pools',
    label: '15-Min Campus Pools',
    tagline: 'Hostel group ordering that drops fees to ₹0',
    icon: Users,
    description:
      'Start or join an active hostel pool with a server-controlled 15-minute countdown. As more hostelmates join, external delivery fees drop automatically.',
    bullets: [
      '₹299+ with 3+ participants → 50% off external delivery',
      '₹500+ with 4+ participants or 3+ rooms → ₹0 external delivery',
      'Atomic MongoDB checkout & 3-min payment window',
    ],
  },
  {
    step: '04',
    id: 'runners',
    label: 'Campus Runners',
    tagline: 'Verified student last-mile delivery',
    icon: Bike,
    description:
      'Admin-approved student runners claim gate-to-hostel handoffs atomically, verify two independent 4-digit OTPs, and earn configurable trip payouts.',
    bullets: [
      'Gate Handover OTP + Student Delivery OTP verification',
      'Atomic task claiming prevents double-assignment',
      'Live earnings dashboard & trip history',
    ],
  },
  {
    step: '05',
    id: 'delayshield',
    label: 'DelayShield SLA',
    tagline: 'Automated delay tracking & compensation',
    icon: ShieldCheck,
    description:
      'A background SLA monitor checks active orders every 60 seconds, updates coarse zone labels without exposing GPS/phones, and handles claims.',
    bullets: [
      '15–29 min verified delay → ₹30 auto-resolved coupon',
      '30+ min delay → delivery fee refund + ₹40 review',
      'Cloudinary photo evidence & duplicate-claim guard',
    ],
  },
  {
    step: '06',
    id: 'payments-admin',
    label: 'Payments & Admin Ops',
    tagline: 'Razorpay Test Mode, Simulator & Pilot Analytics',
    icon: CreditCard,
    description:
      'End-to-end checkout via Swiggy Money or Razorpay Test Mode HMAC verification, paired with an Admin Command Center and live order simulator.',
    bullets: [
      'Solo, Crave-Match & Campus Pool order lifecycle',
      'College ID & Runner verification approvals',
      'Campus fee rules, Anti-Crave CRUD & Pilot KPIs',
    ],
  },
];
