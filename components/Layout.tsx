
import React from 'react';
import { UserProfile, UserRole } from '../types';

interface LayoutProps {
  // Fix: Change 'User' to 'UserProfile' as defined in types.ts
  user: UserProfile;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ user, onLogout, children }) => {
  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.CLIENT: return 'Cliente';
      case UserRole.SALES: return 'Vendedora';
      case UserRole.PICKER: return 'Separador';
      case UserRole.ADMIN: return 'Administrador';
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-teal-600 tracking-tight">ZAPORDER</h1>
            <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              {getRoleLabel(user.role)} • {user.name}
            </p>
          </div>
          <button 
            onClick={onLogout}
            className="text-sm font-medium text-slate-500 hover:text-red-500 transition-colors"
          >
            Sair
          </button>
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-7xl mx-auto md:p-6">
        {children}
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around py-3 px-2 z-50">
        <button className="flex flex-col items-center gap-1 text-teal-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
          <span className="text-[10px] font-medium uppercase">Início</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          <span className="text-[10px] font-medium uppercase">Pedidos</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
          <span className="text-[10px] font-medium uppercase">Perfil</span>
        </button>
      </nav>
    </div>
  );
};
