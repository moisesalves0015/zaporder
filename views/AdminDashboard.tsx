
import React from 'react';
import { Product, Order, UserProfile, UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  // Fix: Change 'User' to 'UserProfile' as defined in types.ts
  users: UserProfile[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ products, orders, users }) => {
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalOrders = orders.length;
  const staffCount = users.filter(u => u.role === UserRole.SALES || u.role === UserRole.PICKER).length;

  const chartData = products.map(p => ({
    name: p.name.split(' ')[0],
    vendas: orders.reduce((acc, o) => {
      const item = o.items.find(i => i.productId === p.id);
      return acc + (item?.quantity || 0);
    }, 0)
  })).sort((a,b) => b.vendas - a.vendas).slice(0, 5);

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Painel Executivo</h2>
        <div className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Atualizado agora</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Vendas Totais</span>
          <span className="text-2xl font-black text-teal-600">R$ {totalRevenue.toFixed(0)}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Pedidos</span>
          <span className="text-2xl font-black text-slate-800">{totalOrders}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Equipe</span>
          <span className="text-2xl font-black text-slate-800">{staffCount}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Taxa Conversão</span>
          <span className="text-2xl font-black text-slate-800">12%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Top Produtos (Volume)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="vendas" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#0d9488' : '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Equipe Ativa</h3>
          <div className="space-y-4">
            {users.filter(u => u.role !== UserRole.CLIENT && u.role !== UserRole.ADMIN).map(u => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-black">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{u.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{u.role}</p>
                  </div>
                </div>
                <button className="text-teal-600 text-[10px] font-black uppercase">Gerenciar</button>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 h-14 bg-slate-800 text-white rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-slate-900 transition-all">
            Adicionar Membro
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
