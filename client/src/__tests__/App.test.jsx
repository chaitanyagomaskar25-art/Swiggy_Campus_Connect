import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import appReducer from '../store/appSlice';
import authReducer from '../store/authSlice';
import cartReducer from '../store/cartSlice';
import notificationReducer from '../store/notificationSlice';
import toastReducer from '../store/toastSlice';
import { Button, Badge, EmptyState } from '../components/ui';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import CartPage from '../pages/CartPage';
import HomePage from '../pages/HomePage';
import AntiCravePage from '../pages/AntiCravePage';
import * as cartService from '../services/cartService';
import * as healthService from '../services/healthService';
import * as antiCraveService from '../services/antiCraveService';

jest.mock('../services/cartService');
jest.mock('../services/healthService');
jest.mock('../services/antiCraveService');

const renderWithProviders = (ui, preloadedState = {}) => {
  const store = configureStore({
    reducer: {
      app: appReducer,
      auth: authReducer,
      cart: cartReducer,
      notifications: notificationReducer,
      toast: toastReducer,
    },
    preloadedState,
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );
};

describe('Swiggy Campus Connect — Client Design System & Portal Tests', () => {
  it('renders reusable Button, Badge, and EmptyState components', () => {
    const onAction = jest.fn();
    render(
      <div>
        <Button>Order Now</Button>
        <Badge variant="emerald">VERIFIED</Badge>
        <EmptyState
          title="No Dishes"
          description="Try clearing filters"
          actionLabel="Reset"
          onAction={onAction}
        />
      </div>
    );
    expect(screen.getByText('Order Now')).toBeInTheDocument();
    expect(screen.getByText('VERIFIED')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Reset'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('renders LoginPage with quick-fill demo buttons and validation', async () => {
    renderWithProviders(<LoginPage />, {
      auth: { user: null, runnerProfile: null, accessToken: null, initialized: true, loading: false },
    });
    expect(screen.getByText(/Sign in to Swiggy Campus Connect/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Verified Student'));
    expect(screen.getByPlaceholderText('student@campus.edu')).toHaveValue('student@campus.edu');
  });

  it('renders CartPage bill breakdown (Subtotal, Packaging, GST, Delivery, Total)', async () => {
    const cartPayload = {
      restaurant: { _id: 'r1', name: 'Bowl & Balance' },
      items: [
        {
          foodItem: { _id: 'f1', name: 'Dal Khichdi', price: 150 },
          qty: 2,
          lineTotal: 300,
        },
      ],
      pricing: { subtotal: 300, gst: 15, packagingFee: 15, deliveryFee: 40, totalAmount: 370 },
    };
    cartService.fetchCart.mockResolvedValueOnce(cartPayload);

    renderWithProviders(<CartPage />, {
      auth: {
        user: { _id: 'u1', name: 'Aarav', role: 'STUDENT' },
        runnerProfile: null,
        accessToken: 'tok',
        initialized: true,
        loading: false,
      },
      cart: { ...cartPayload, loading: false },
      notifications: { items: [], unreadCount: 0, loading: false },
    });

    await waitFor(() => {
      expect(screen.getByText('Dal Khichdi')).toBeInTheDocument();
    });
    expect(screen.getByText('Bill Details')).toBeInTheDocument();
    expect(screen.getByText('₹370')).toBeInTheDocument();
  });

  it('renders HomePage after login without crashing', async () => {
    healthService.checkHealth.mockResolvedValueOnce({
      service: 'swiggy-campus-connect-server',
      status: 'ok',
      database: 'connected',
    });

    renderWithProviders(<HomePage />, {
      auth: {
        user: {
          _id: 'u1',
          name: 'Aarav',
          role: 'STUDENT',
          collegeVerificationStatus: 'VERIFIED',
          collegeId: { name: 'IIT Delhi' },
          hostelId: { name: 'Nilgiri Hostel' },
          roomNumber: '204',
        },
        runnerProfile: null,
        accessToken: 'tok',
        initialized: true,
        restoring: false,
        loading: false,
      },
      cart: { restaurant: null, items: [], pricing: { subtotal: 0, gst: 0, packagingFee: 0, deliveryFee: 0, totalAmount: 0 }, loading: false },
      notifications: { items: [], unreadCount: 0, loading: false },
    });

    await waitFor(() => {
      expect(screen.getByText(/Welcome,/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Browse Restaurants')).toBeInTheDocument();
  });

  it('renders AntiCravePage and fetches dishes once without infinite loop', async () => {
    antiCraveService.getAntiCraveDishes.mockResolvedValue({
      verifiedDishes: [
        {
          _id: 'd1',
          name: 'Classic Dal Khichdi Comfort',
          description: 'Light moong dal khichdi',
          price: 149,
          isVeg: true,
          totalTimeMins: 25,
          restaurantId: { name: 'Bowl & Balance' },
        },
      ],
      unverifiedDishes: [],
    });
    antiCraveService.getPresets.mockResolvedValue({
      builtInPresets: [
        { id: 'exam', name: 'Exam Night Light', description: 'Light meals', exclusions: [] },
      ],
      customPresets: [],
    });

    renderWithProviders(<AntiCravePage />, {
      auth: {
        user: { _id: 'u1', name: 'Aarav', role: 'STUDENT' },
        runnerProfile: null,
        accessToken: 'tok',
        initialized: true,
        restoring: false,
        loading: false,
      },
      cart: { restaurant: null, items: [], pricing: { subtotal: 0, gst: 0, packagingFee: 0, deliveryFee: 0, totalAmount: 0 }, loading: false },
      notifications: { items: [], unreadCount: 0, loading: false },
    });

    await waitFor(() => {
      expect(screen.getByText('Classic Dal Khichdi Comfort')).toBeInTheDocument();
    });
    expect(antiCraveService.getAntiCraveDishes).toHaveBeenCalledTimes(1);
  });

  it('renders modern LandingPage with hero headline and portal links', () => {
    renderWithProviders(<LandingPage />, {
      auth: { user: null, runnerProfile: null, accessToken: null, initialized: true, loading: false },
    });
    expect(screen.getByText(/Order campus food/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Create Student Account/i).length).toBeGreaterThan(0);
  });
});
