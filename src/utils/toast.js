import { toast as hotToast } from 'react-hot-toast'

const base = {
  duration: 2500,
  position: 'top-right',
  iconTheme: { primary: '#111827', secondary: '#fff' },
  style: {
    background: 'var(--color-card, #111827)',
    color: 'var(--color-card-foreground, #fff)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.08)'
  }
}

export const toast = {
  success: (msg, opts={}) => hotToast.success(msg, { ...base, ...opts }),
  error: (msg, opts={}) => hotToast.error(msg, { ...base, ...opts }),
  warning: (msg, opts={}) => hotToast(msg, { ...base, ...opts, icon: '⚠️' }),
  info: (msg, opts={}) => hotToast(msg, { ...base, ...opts })
}

export default toast
