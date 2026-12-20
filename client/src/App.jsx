import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminPortalPage from './pages/AdminPortalPage';
import AntiCravePage from './pages/AntiCravePage';
import CampusPoolsPage from './pages/CampusPoolsPage';
import CartPage from './pages/CartPage';
import CraveMatchPage from './pages/CraveMatchPage';
import DelayShieldPage from './pages/DelayShieldPage';
import FoodDetailPage from './pages/FoodDetailPage';
import HomePage from './pages/HomePage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import NotificationsPage from './pages/NotificationsPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import RestaurantsPage from './pages/RestaurantsPage';
import RunnerPortalPage from './pages/RunnerPortalPage';
import { clearAuth, restoreSession, setCredentials } from './store/authSlice';
import { loadCart, resetLocalCart } from './store/cartSlice';
import {
  fetchNotifications,
  pushLiveNotification,
  resetNotifications,
} from './store/notificationSlice';
import { addToast } from './store/toastSlice';
import { disconnectSocket, getSocket } from './services/socketClient';
import { ToastContainer } from './components/ui';

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const initialized = useSelector((state) => state.auth.initialized);

  useEffect(() => {
    dispatch(restoreSession());

    const handleTokenRefreshed = (e) => {
      dispatch(setCredentials(e.detail));
    };
    const handleSessionExpired = () => {
      dispatch(clearAuth());
      dispatch(resetLocalCart());
    };

    window.addEventListener('scc:token-refreshed', handleTokenRefreshed);
    window.addEventListener('scc:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('scc:token-refreshed', handleTokenRefreshed);
      window.removeEventListener('scc:session-expired', handleSessionExpired);
    };
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      dispatch(loadCart());
      dispatch(fetchNotifications());
      const socket = getSocket();
      if (socket) {
        const handleNotif = (notif) => {
          dispatch(pushLiveNotification(notif));
          dispatch(addToast({ title: notif.title, description: notif.message, variant: 'info' }));
        };
        const handleDelay = (alert) => {
          dispatch(
            addToast({
              title: `DelayShield Alert (${alert.orderNumber})`,
              description: alert.coarseZoneLabel || 'Updated ETA available',
              variant: 'warning',
            })
          );
        };
        const handleReconnect = () => {
          dispatch(loadCart());
          dispatch(fetchNotifications());
        };
        socket.on('notification:new', handleNotif);
        socket.on('delayshield:alert', handleDelay);
        window.addEventListener('scc:socket-reconnected', handleReconnect);
        return () => {
          socket.off('notification:new', handleNotif);
          socket.off('delayshield:alert', handleDelay);
          window.removeEventListener('scc:socket-reconnected', handleReconnect);
        };
      }
    } else {
      dispatch(resetLocalCart());
      dispatch(resetNotifications());
      disconnectSocket();
    }
    return undefined;
  }, [user, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            !initialized ? (
              <div className="min-h-screen bg-[#F8FAFC]" />
            ) : !user ? (
              <LandingPage />
            ) : String(user.role || '').toUpperCase() === 'RUNNER' ? (
              <Navigate to="/runner" replace />
            ) : (
              <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                <HomePage />
              </ProtectedRoute>
            )
          }
        />
        <Route
          path="/restaurants"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <RestaurantsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/anti-crave"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <AntiCravePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crave-match"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <CraveMatchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crave-match/:roomCode"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <CraveMatchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pools"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <CampusPoolsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pools/:poolCode"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <CampusPoolsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurants/:id"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <RestaurantDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foods/:id"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <FoodDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/delay-shield/:orderId"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <DelayShieldPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'RUNNER', 'ADMIN']}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/runner"
          element={
            <ProtectedRoute allowedRoles={['RUNNER', 'ADMIN']}>
              <RunnerPortalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminPortalPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
