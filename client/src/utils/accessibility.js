// Accessibility utilities for enhanced user experience

// Focus management for modals and route changes
export const focusableElements = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
];

export const trapFocus = (container) => {
  const focusable = container.querySelectorAll(focusableElements.join(','));
  const firstElement = focusable[0];
  const lastElement = focusable[focusable.length - 1];

  const handleKeyDown = (e) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };

  container.addEventListener('keydown', handleKeyDown);
  return () => container.removeEventListener('keydown', handleKeyDown);
};

// Skip to main content link
export const SkipLink = () => (
  <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-indigo focus:text-white rounded-lg"
  >
    Skip to main content
  </a>
);

// Live region for announcements
export const createAnnouncer = () => {
  let timeout;
  
  return (message, priority = 'polite') => {
    const announcer = document.createElement('div');
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', priority);
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.textContent = message;
    
    document.body.appendChild(announcer);
    
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      document.body.removeChild(announcer);
    }, 1000);
  };
};

// Keyboard navigation helpers
export const handleArrowKeyNavigation = (e, items, currentIndex, onSelect) => {
  const key = e.key;
  let newIndex = currentIndex;

  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      e.preventDefault();
      newIndex = (currentIndex + 1) % items.length;
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      e.preventDefault();
      newIndex = (currentIndex - 1 + items.length) % items.length;
      break;
    case 'Home':
      e.preventDefault();
      newIndex = 0;
      break;
    case 'End':
      e.preventDefault();
      newIndex = items.length - 1;
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      onSelect(items[currentIndex]);
      return;
    default:
      return;
  }

  onSelect(items[newIndex]);
  return newIndex;
};

// High contrast mode check
export const prefersHighContrast = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-contrast: more)').matches;
};

// Reduced motion check  
export const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Color blind safe palettes
export const colorBlindSafeColors = {
  deuteranopia: ['#0077BB', '#33BBEE', '#009988', '#44AA99', '#CCBB44', '#DDCC77', '#CC3311', '#EE7733'],
  protanopia: ['#000000', '#0044BB', '#66CCEE', '#66AA44', '#CCBB44', '#EE7700', '#CC0000', '#AA0000'],
  tritanopia: ['#000000', '#0044DD', '#66AAEE', '#44AA99', '#BBCC44', '#FF8800', '#CC0000', '#990000'],
};

export default {
  trapFocus,
  SkipLink,
  createAnnouncer,
  handleArrowKeyNavigation,
  prefersHighContrast,
  prefersReducedMotion,
  colorBlindSafeColors,
};