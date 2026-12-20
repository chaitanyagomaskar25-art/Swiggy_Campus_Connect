import {
  Activity,
  Bell,
  Bike,
  Compass,
  HeartHandshake,
  LayoutDashboard,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  Users,
} from 'lucide-react';

export const PORTALS = {
  student: {
    id: 'student',
    label: 'Student Portal',
    badgeVariant: 'orange',
    basePath: '/',
    navSections: [
      {
        title: 'Discover',
        items: [
          { to: '/', label: 'Dashboard', icon: Compass },
          { to: '/restaurants', label: 'Restaurants', icon: Store },
          { to: '/anti-crave', label: 'Anti-Crave', icon: Sparkles },
        ],
      },
      {
        title: 'Order Together',
        items: [
          { to: '/pools', label: 'Campus Pools', icon: Users },
          { to: '/crave-match', label: 'Crave-Match', icon: HeartHandshake },
        ],
      },
      {
        title: 'Orders',
        items: [
          { to: '/cart', label: 'My Cart', icon: ShoppingBag, badgeKey: 'cart' },
          { to: '/orders', label: 'My Orders', icon: PackageCheck },
        ],
      },
      {
        title: 'Account',
        items: [
          { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'notifications' },
          { to: '/profile', label: 'Profile & ID', icon: User },
        ],
      },
    ],
  },
  runner: {
    id: 'runner',
    label: 'Campus Runner',
    badgeVariant: 'emerald',
    basePath: '/runner',
    navSections: [
      {
        title: 'Delivery Ops',
        items: [
          { to: '/runner', label: 'Runner Tasks', icon: Bike },
        ],
      },
      {
        title: 'Account',
        items: [
          { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'notifications' },
          { to: '/profile', label: 'Profile', icon: User },
        ],
      },
    ],
  },
  admin: {
    id: 'admin',
    label: 'Admin & Ops',
    badgeVariant: 'slate',
    basePath: '/admin',
    navSections: [
      {
        title: 'Operations',
        items: [
          { to: '/admin', label: 'Ops Console', icon: LayoutDashboard },
        ],
      },
      {
        title: 'Monitor',
        items: [
          { to: '/', label: 'Student View', icon: Compass },
          { to: '/runner', label: 'Runner View', icon: Bike },
        ],
      },
      {
        title: 'Account',
        items: [
          { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'notifications' },
          { to: '/profile', label: 'Profile', icon: User },
        ],
      },
    ],
  },
};

export const PORTAL_SWITCHER = [
  { id: 'student', label: 'Student', to: '/', icon: Sparkles },
  { id: 'runner', label: 'Runner', to: '/runner', icon: PackageCheck },
  { id: 'admin', label: 'Admin', to: '/admin', icon: ShieldCheck },
];

export const BOTTOM_NAV_BY_PORTAL = {
  student: [
    { to: '/', label: 'Home', icon: Compass },
    { to: '/restaurants', label: 'Explore', icon: Store },
    { to: '/pools', label: 'Pools', icon: Users },
    { to: '/orders', label: 'Orders', icon: PackageCheck },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, badgeKey: 'cart' },
  ],
  runner: [
    { to: '/runner', label: 'Tasks', icon: Bike },
    { to: '/notifications', label: 'Alerts', icon: Bell, badgeKey: 'notifications' },
    { to: '/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Ops', icon: LayoutDashboard },
    { to: '/', label: 'Student', icon: Compass },
    { to: '/runner', label: 'Runner', icon: Bike },
    { to: '/notifications', label: 'Alerts', icon: Bell, badgeKey: 'notifications' },
  ],
};

export const SHARED_ICONS = {
  Activity,
  Users,
};
