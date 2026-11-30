import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function getScrollBehavior() {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'auto';
  }
  return 'smooth';
}

export default function ScrollToTopOnRoute() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const skipNextHashScrollRef = useRef(false);

  useEffect(() => {
    if (hash) {
      if (skipNextHashScrollRef.current) {
        skipNextHashScrollRef.current = false;
        return;
      }
      const timer = setTimeout(() => {
        try {
          const element = document.querySelector(hash);
          if (element) {
            element.scrollIntoView({ behavior: getScrollBehavior() });
          }
        } catch (e) {
          // ignore invalid selector
        }
      }, 100);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  useEffect(() => {
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const targetHash = anchor.getAttribute('href');
      if (!targetHash || targetHash === '#') return;

      try {
        const targetElement = document.querySelector(targetHash);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: getScrollBehavior() });
          if (window.location.hash !== targetHash) {
            skipNextHashScrollRef.current = true;
            navigate({ pathname, search, hash: targetHash }, { replace: true });
          }
        } else if (
          targetHash === '#contact' ||
          targetHash === '#booking-calendar' ||
          targetHash === '#calendarPanel' ||
          targetHash === '#proposalPanel'
        ) {
          e.preventDefault();
          navigate(`/contact${targetHash === '#contact' ? '' : targetHash}`);
        }
      } catch (err) {
        // Fallback
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [navigate, pathname, search]);

  return null;
}
