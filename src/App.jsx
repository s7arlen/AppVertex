import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { StudioDataProvider, useStudioData } from './context/StudioDataContext';
import BackgroundLayer from './components/BackgroundLayer';
import Navbar from './components/Navbar';
import Footer from './components/Footer.jsx';
import BottomDock from './components/BottomDock';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopOnRoute from './components/ScrollToTopOnRoute';
import SeoHead from './components/SeoHead';

import Home from './pages/Home';

const Services = lazy(() => import('./pages/Services'));
const Work = lazy(() => import('./pages/Work'));
const Process = lazy(() => import('./pages/Process'));
const About = lazy(() => import('./pages/About'));
const Upskill = lazy(() => import('./pages/Upskill'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

import './styles/style.css';

function MainLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const { settings } = useStudioData();
  const cleanWa = (settings?.whatsapp || '+91 93229 71253').replace(/[^0-9]/g, '') || '919322971253';

  return (
    <>
      <SeoHead />
      <ScrollToTopOnRoute />
      {!isAdmin && <BackgroundLayer />}
      {!isAdmin && <Navbar />}

      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services.html" element={<Navigate to="/services" replace />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work.html" element={<Navigate to="/work" replace />} />
          <Route path="/process" element={<Process />} />
          <Route path="/process.html" element={<Navigate to="/process" replace />} />
          <Route path="/about" element={<About />} />
          <Route path="/about.html" element={<Navigate to="/about" replace />} />
          <Route path="/upskill" element={<Upskill />} />
          <Route path="/upskill.html" element={<Navigate to="/upskill" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/privacy.html" element={<Navigate to="/privacy" replace />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/terms.html" element={<Navigate to="/terms" replace />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      {!isAdmin && (
        <a
          href={`https://wa.me/${cleanWa}?text=Hi%20AppVertex%21%20I%27m%20interested%20in%20building%20a%20project.`}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-whatsapp-btn"
          aria-label="Chat with AppVertex on WhatsApp"
        >
          <i className="fab fa-whatsapp"></i>
        </a>
      )}

      {!isAdmin && <ScrollToTop />}
      {!isAdmin && <BottomDock />}
      {!isAdmin && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <StudioDataProvider>
          <MainLayout />
        </StudioDataProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
