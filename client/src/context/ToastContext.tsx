import { createContext } from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastContextType {
  open: (content: string, type: ToastType) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);