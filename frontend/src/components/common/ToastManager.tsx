import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CheckCircle, XCircle, Info, AlertTriangle, User } from 'lucide-react';
import clsx from 'clsx';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  role?: 'admin' | 'manager' | 'operator' | 'driver';
}

interface ToastContextProps {
  showToast: (message: string, type?: Toast['type'], role?: Toast['role']) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);
let toastId = 0;

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: Toast['type'] = 'info', role?: Toast['role']) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type, role }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const getIcon = (type: Toast['type']) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 mr-2" />;
      case 'error': return <XCircle className="w-5 h-5 mr-2" />;
      case 'info': return <Info className="w-5 h-5 mr-2" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 mr-2" />;
    }
  };

  const getRoleBadge = (role?: Toast['role']) => {
    if (!role) return null;
    const colors: Record<string, string> = {
      admin: 'bg-purple-500',
      manager: 'bg-blue-500',
      operator: 'bg-green-500',
      driver: 'bg-yellow-500'
    };
    return (
      <span className={clsx("ml-2 text-white text-xs px-2 py-0.5 rounded-full", colors[role])}>
        {role.toUpperCase()}
      </span>
    );
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-5 right-5 flex flex-col gap-2 z-50">
        {toasts.map(t => (
          <div
            key={t.id}
            className={clsx(
              "flex items-center px-4 py-2 rounded-lg shadow-lg transform transition-all duration-500 opacity-100 scale-110",
              t.type === 'success' && 'bg-green-500 text-white',
              t.type === 'error' && 'bg-red-500 text-white',
              t.type === 'info' && 'bg-blue-500 text-white',
              t.type === 'warning' && 'bg-yellow-500 text-black'
            )}
            style={{ animation: 'toast-pop 0.3s ease-out' }}
          >
            {getIcon(t.type)}
            <span>{t.message}</span>
            {getRoleBadge(t.role)}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
export const ToastManager: React.FC = () => {
  return null; // Composant vide, le ToastProvider gère tout
};  