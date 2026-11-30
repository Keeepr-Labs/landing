import React, { useState, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import CookieConsent from 'react-cookie-consent';
import './App.css';

// Import page components
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import Feedback from './pages/Feedback';
import WaitlistAndroid from './pages/WaitlistAndroid';
import LandingV3 from './pages/landing/LandingV3';
import HERO_REF_PHOTOS from './pages/landing/heroRefPhotos';

// Lazy-load the admin support app so its ~200KB chat SDK chunk only
// downloads when someone actually visits /admin/support — landing page
// bundle is unaffected.
const AdminSupport = React.lazy(() => import('./pages/admin/support/SupportApp'));

// Home page component
function Home() {
  const [email, setEmail] = useState('');

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the email to your backend
    console.log('Email submitted:', email);
    alert('Thank you, you are now on the waitlist!');
    setEmail('');
  };

  return (
    <div className="landing-page">
      {/* Animated gradient background - moved to top of component */}
      {/* Gradient is now applied directly to the landing-page element */}
      
      {/* Background SVG as a positioned element */}
      <div className="background-container">
        {/* SVG for desktop */}
        <img 
          src={process.env.PUBLIC_URL + '/images/twirlWhite.svg'} 
          alt="Background" 
          className="background-svg desktop-bg" 
        />
        {/* Also using SVG for mobile to maintain color consistency */}
        <img 
          src={process.env.PUBLIC_URL + '/images/twirlWhite.svg'} 
          alt="Background" 
          className="background-svg mobile-bg" 
        />
      </div>
      
      <div className="content">
        {/* Initial viewport - what's visible on first load */}
        <div className="initial-viewport">
          <div className="logo-container">
            <div className="logo-wrapper">
              <img 
                src={process.env.PUBLIC_URL + '/images/LogoWhite.svg'} 
                alt="Logo" 
                className="logo" 
              />
              <span className="beta-label">beta</span>
            </div>
          </div>
          
          <h2 className="subtitle overline-semibold">Stick to your workouts, always</h2>
          
          <p className="subtitle-text body-one-regular">
            iykyk
          </p>
          
          <form onSubmit={handleSubmit} className="signup-form">
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Enter your email"
              required
              className="email-input body-one-regular"
            />
            <button type="submit" className="signup-button body-one-semibold">
              Sign up to the waitlist
            </button>
          </form>
        </div>
        
        {/* No need for a spacer anymore */}
      </div>
      
      <footer className="footer">
        <div className="footer-links">
          <Link to="/terms-of-service" className="footer-link body-two-regular">Terms of Use</Link>
          <span className="separator">|</span>
          <Link to="/privacy-policy" className="footer-link body-two-regular">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}

// Main App component with routing
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* The new landing, in review. Moves to "/" once approved. */}
        <Route path="/new" element={<LandingV3 />} />
        {/* Review only: /new with Nike's and Strava's photos in the hero. Remove before launch. */}
        <Route path="/new-ref" element={<LandingV3 heroPhotos={HERO_REF_PHOTOS} noindex />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsAndConditions />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/waitlistAndroid" element={<WaitlistAndroid />} />
        <Route
          path="/admin/support/*"
          element={
            <Suspense fallback={<div style={{ padding: 24, fontFamily: '-apple-system, sans-serif' }}>Loading…</div>}>
              <AdminSupport />
            </Suspense>
          }
        />
      </Routes>

      <MarketingCookieConsent />
    </Router>
  );
}

// GDPR banner for the public marketing pages only. The /admin support tool
// sets no analytics cookies, and the banner eats half the screen on phones.
function MarketingCookieConsent() {
  const location = useLocation();
  // Path-segment match, not a raw prefix — a future marketing route like
  // /administration-tips must keep its banner.
  const { pathname } = location;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null;

  return (
      <CookieConsent
        location="bottom"
        buttonText="Accept"
        declineButtonText="Decline"
        enableDeclineButton
        cookieName="keeepGDPRConsent"
        style={{
          background: "rgba(0, 0, 0, 0.85)",
          fontSize: "14px",
          padding: "20px",
        }}
        buttonStyle={{
          background: "#4CAF50",
          color: "white",
          fontSize: "14px",
          padding: "10px 30px",
          borderRadius: "5px",
          border: "none",
          cursor: "pointer",
        }}
        declineButtonStyle={{
          background: "transparent",
          color: "white",
          fontSize: "14px",
          padding: "10px 30px",
          borderRadius: "5px",
          border: "1px solid white",
          cursor: "pointer",
        }}
        expires={365}
        onAccept={() => {
          console.log("User accepted cookies");
          // Future: Initialize analytics here when needed
        }}
        onDecline={() => {
          console.log("User declined cookies");
        }}
      >
        This website uses cookies to enhance the user experience. By continuing to use this site, you consent to our use of cookies. See our{" "}
        <Link to="/privacy-policy" style={{ color: "#4CAF50", textDecoration: "underline" }}>
          Privacy Policy
        </Link>{" "}
        for more information.
      </CookieConsent>
  );
}

export default App;
