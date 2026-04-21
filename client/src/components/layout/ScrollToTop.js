import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    const resetScroll = () => {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    };
    resetScroll();
    const timeoutId = setTimeout(resetScroll, 10);
    return () => clearTimeout(timeoutId);
  }, [pathname]);

  return null;
}