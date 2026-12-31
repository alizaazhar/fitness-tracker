import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageTransition from './components/PageTransition';
import ProtectedRoute from './components/ProtectedRoute';
const AppLayout = lazy(() => import('./components/AppLayout'));
const AdminLayout = lazy(() => import('./components/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminTickets = lazy(() => import('./pages/admin/AdminTickets'));
import Toasts from './components/Toasts';
import ScrollProgress from './components/ScrollProgress';
import RouteCurtain from './components/RouteCurtain';
const ScrollScene = lazy(() => import('./components/ScrollScene'));

import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Programs from './pages/Programs';
import Pricing from './pages/Pricing';
import Faq from './pages/Faq';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

const Dashboard = lazy(() => import('./pages/app/Dashboard'));
const Workouts = lazy(() => import('./pages/app/Workouts'));
const Nutrition = lazy(() => import('./pages/app/Nutrition'));
const Progress = lazy(() => import('./pages/app/Progress'));
const Analytics = lazy(() => import('./pages/app/Analytics'));
const Search = lazy(() => import('./pages/app/Search'));
const Reports = lazy(() => import('./pages/app/Reports'));
const Reminders = lazy(() => import('./pages/app/Reminders'));
const Notifications = lazy(() => import('./pages/app/Notifications'));
const Profile = lazy(() => import('./pages/app/Profile'));
const Settings = lazy(() => import('./pages/app/Settings'));
const Support = lazy(() => import('./pages/app/Support'));

export default function App() {
  const location = useLocation();
  const isApp = /^\/(app|admin)(\/|$)/.test(location.pathname);
  // top-level key: one per public page, a single key for the whole /app area
  const key = isApp ? (location.pathname.startsWith('/admin') ? 'admin' : 'app') : location.pathname;
  const isAuth = ['/login', '/register'].includes(location.pathname);
  const chrome = !isApp && !isAuth; // public site pages get the navbar + footer

  useEffect(() => { if (!location.hash) window.scrollTo({ top: 0 }); }, [location.pathname, location.hash]);

  const page = (el) => <PageTransition>{el}</PageTransition>;

  return (
    <>
      {chrome && <><Suspense fallback={null}><ScrollScene /></Suspense><ScrollProgress /></>}
      <RouteCurtain routeKey={key} />
      {chrome && <Navbar />}
      <main className="site-main"><Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={key}>
          <Route path="/" element={page(<Home />)} />
          <Route path="/about" element={page(<About />)} />
          <Route path="/features" element={page(<Features />)} />
          <Route path="/programs" element={page(<Programs />)} />
          <Route path="/pricing" element={page(<Pricing />)} />
          <Route path="/faq" element={page(<Faq />)} />
          <Route path="/contact" element={page(<Contact />)} />
          <Route path="/privacy" element={page(<Legal type="privacy" />)} />
          <Route path="/terms" element={page(<Legal type="terms" />)} />
          <Route path="/login" element={page(<Login />)} />
          <Route path="/register" element={page(<Register />)} />
          <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="workouts" element={<Workouts />} />
            <Route path="nutrition" element={<Nutrition />} />
            <Route path="progress" element={<Progress />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="search" element={<Search />} />
            <Route path="reports" element={<Reports />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="support" element={<Support />} />
          </Route>
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="tickets" element={<AdminTickets />} />
          </Route>
          <Route path="*" element={page(<NotFound />)} />
        </Routes>
      </AnimatePresence>
      </Suspense></main>
      {chrome && <Footer />}
      <Toasts />
    </>
  );
}
