
import React, { useState, useMemo } from 'react';
import { Order, OrderStatus } from '../types';

interface PickerDashboardProps {
  orders: Order[];
  onUpdateStatus: (id: string, s: OrderStatus) => void;
}

const PickerDashboard: React.FC<PickerDashboardProps> = ({ orders, onUpdateStatus }) => {
  const [activeTab, setActiveTab] = useState<'individual' | 'batch'>('individual');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Group items by product for "Batch Picking"
  const batchPickingList = useMemo(() => {
    const list: Record<string, { name: string, qty: number }> = {};
    orders.forEach(o => {
      o.items.forEach(item => {
        if (!list[item.productId]) {
          list[item.productId] = { name: item.productName, qty: 0 };
        }
        list[item.productId].qty += item.quantity;
      });
    });
    return Object.entries(list).map(([id, data]) => ({ id, ...data }));
  }, [orders]);

  return (
    <div className="flex flex-col h-full bg-slate-900 min-h-screen text-slate-100">
      <div className="p-6 bg-slate-800 border-b border-slate-700">
        <h2 className="text-2xl font-black italic tracking-tight text-teal-400 mb-1">LISTA DE SEPARAÇÃO</h2>
        <p className="text-slate-400 text-sm font-medium">Foco total: zero erros de entrega.</p>
      </div>

      <div className="flex p-4 gap-2 bg-slate-900 sticky top-0 z-40">
        <button 
          onClick={() => setActiveTab('individual')}
          className={`flex-1 py-4 rounded-2xl font-bold transition-all ${activeTab === 'individual' ? 'bg-teal-500 text-white' : 'bg-slate-800 text-slate-500'}`}
        >
          POR PEDIDO
        </button>
        <button 
          onClick={() => setActiveTab('batch')}
          className={`flex-1 py-4 rounded-2xl font-bold transition-all ${activeTab === 'batch' ? 'bg-teal-500 text-white' : 'bg-slate-800 text-slate-500'}`}
        >
          POR PRODUTO
        </button>
      </div>

      {activeTab === 'individual' ? (
        <div className="p-4 space-y-4">
          {orders.length === 0 ? (
            <div className="py-20 text-center text-slate-600 font-bold uppercase tracking-widest">Nada para separar.</div>
          ) : (
            orders.map(o => (
              <div key={o.id} className="bg-slate-800 rounded-3xl overflow-hidden border border-slate-700">
                <div className="p-5 flex justify-between items-center border-b border-slate-700/50">
                  <div>
                    <h3 className="font-black text-xl text-teal-400">{o.id}</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{o.clientName}</p>
                  </div>
                  <button 
                    onClick={() => onUpdateStatus(o.id, OrderStatus.SENT)}
                    className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter"
                  >
                    CONCLUIR ENVIO
                  </button>
                </div>
                <div className="p-5 space-y-4">
                  {o.items.map((item, idx) => {
                    const checkKey = `${o.id}-${item.productId}`;
                    return (
                      <div 
                        key={idx} 
                        onClick={() => toggleCheck(checkKey)}
                        className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${checkedItems[checkKey] ? 'bg-slate-700/30 opacity-40' : 'bg-slate-700'}`}
                      >
                        <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center ${checkedItems[checkKey] ? 'border-teal-500 bg-teal-500' : 'border-slate-500'}`}>
                          {checkedItems[checkKey] && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"/></svg>}
                        </div>
                        <div className="flex-1">
                          <span className={`text-lg font-black block ${checkedItems[checkKey] ? 'line-through' : ''}`}>{item.quantity} UNIDADES</span>
                          <span className="text-sm font-bold text-slate-400">{item.productName}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="p-4 space-y-4">
          <div className="bg-teal-500/10 border border-teal-500/20 rounded-2xl p-4 text-teal-400 text-sm font-bold mb-4">
            Esta lista agrupa todos os pedidos aprovados para você coletar no estoque de uma vez.
          </div>
          {batchPickingList.map(item => (
            <div key={item.id} className="bg-slate-800 p-5 rounded-3xl flex items-center justify-between border border-slate-700">
              <div className="flex-1">
                <span className="text-3xl font-black text-teal-400 block">{item.qty} UN.</span>
                <span className="font-bold text-slate-300">{item.name}</span>
              </div>
              <div className="w-12 h-12 bg-slate-700 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PickerDashboard;
