// PropTypes for reusable components

// StatCard Props
export const StatCardPropTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  suffix: PropTypes.string,
  prefix: PropTypes.string,
  trend: PropTypes.string,
  trendUp: PropTypes.bool,
  color: PropTypes.oneOf(['indigo', 'violet', 'sky', 'emerald', 'amber']),
  className: PropTypes.string,
};

// GlassCard Props
export const GlassCardPropTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['light', 'dark', 'colored', 'gradient']),
  className: PropTypes.string,
};

// StatusBadge Props
export const StatusBadgePropTypes = {
  status: PropTypes.oneOf([
    'pending', 'accepted', 'completed', 'cancelled', 
    'rejected'
  ]).isRequired,
  className: PropTypes.string,
};

// LoadingButton Props
export const LoadingButtonPropTypes = {
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  type: PropTypes.oneOf(['submit', 'button', 'reset']),
  className: PropTypes.string,
  onClick: PropTypes.func,
};

// Toast helpers - use react-toastify instead
export const toastHelper = {
  success: (message) => console.log('✓', message),
  error: (message) => console.error('✕', message),
  warning: (message) => console.warn('⚠', message),
  info: (message) => console.info('ℹ', message),
};

// ErrorBoundary Props
export const ErrorBoundaryPropTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
};

// Modal Props
export const ModalPropTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  showClose: PropTypes.bool,
  closeOnOverlay: PropTypes.bool,
};

// FormInput Props
export const FormInputPropTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  touched: PropTypes.bool,
  placeholder: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  icon: PropTypes.elementType,
  className: PropTypes.string,
};

// Avatar Props
export const AvatarPropTypes = {
  src: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
  onClick: PropTypes.func,
};

// Re-export all components
export { default as StatCard } from './StatCard';
export { default as GlassCard } from './GlassCard';
export { default as StatusBadge } from './StatusBadge';
export { default as LoadingButton } from './LoadingButton';
export { default as ErrorBoundary } from './ErrorBoundary';
export { default as ErrorMessage } from './ErrorMessage';
export { default as Modal } from './Modal';
export { default as FormInput } from './FormInput';
export { default as Avatar } from './Avatar';
export { default as Dropdown } from './Dropdown';
export { default as Checkbox } from './Checkbox';
export { default as LoadingSkeleton } from './LoadingSkeleton';
export { default as DataTable } from './DataTable';
export { default as PageTransition } from './PageTransition';
export { default as SectionReveal } from './SectionReveal';
export { default as SmokeBackground } from './SmokeBackground';
export { default as Footer } from './Footer';