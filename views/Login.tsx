
import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth } from '../firebase';
import { UserProfile, UserRole } from '../types';

interface LoginProps {
  onMockLogin: (user: UserProfile) => void;
}

const Login: React.FC<LoginProps> = ({ onMockLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Bypass para acesso administrativo solicitado
    if ((email === 'adm' || email === 'adm@zaporder.com') && password === '123456') {
      setTimeout(() => {
        onMockLogin({
          id: 'mock-admin-id',
          name: 'Administrador Demo',
          phone: '00000000000',
          email: 'adm@zaporder.com',
          role: UserRole.ADMIN,
          active: true,
          createdAt: new Date()
        });
        setLoading(false);
      }, 800);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError('E-mail ou senha incorretos. Verifique suas credenciais.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-teal-600 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-teal-600 italic tracking-tighter">ZAPORDER</h1>
          <p className="text-slate-500 font-medium">Gestão Interna de Pedidos</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Acesso (E-mail ou Usuário)</label>
            <input 
              type="text" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 px-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:border-teal-500 focus:ring-0 outline-none transition-all font-medium"
              placeholder="Ex: adm"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 px-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:border-teal-500 focus:ring-0 outline-none transition-all font-medium"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 p-3 rounded-xl border border-red-100">
              <p className="text-red-500 text-[10px] font-bold text-center uppercase tracking-tight">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-16 bg-teal-600 text-white rounded-2xl font-bold text-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center shadow-lg shadow-teal-100"
          >
            {loading ? (
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : 'ENTRAR NO SISTEMA'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-50 text-center space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Acesso Rápido de Teste</p>
            <p className="text-xs font-medium text-slate-600">
              Usuário: <span className="text-teal-600 font-bold">adm</span> | 
              Senha: <span className="text-teal-600 font-bold">123456</span>
            </p>
          </div>
          
          <p className="text-xs text-slate-400 font-medium">
            Sou Cliente e não tenho senha?<br/>
            <span className="text-teal-600 font-bold cursor-pointer hover:underline">Acesse via WhatsApp</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
