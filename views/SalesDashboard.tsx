
import React, { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { db } from '../firebase';
import { Product, Order, OrderStatus } from '../types';

interface SalesDashboardProps {
  products: Product[];
  orders: Order[];
}

const SalesDashboard: React.FC<SalesDashboardProps> = ({ products, orders }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>('orders');

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      status,
      approvedAt: status === OrderStatus.APPROVED ? serverTimestamp() : null
    });
  };

  const closeBatch = async (productId: string) => {
    if(!confirm("Deseja fechar o lote deste produto manualmente?")) return;
    const prodRef = doc(db, 'products', productId);
    await updateDoc(prodRef, {
      currentLotQuantity: 0 // Reseta para o próximo lote
    });
    alert("Lote fechado! Pedidos deste produto serão enviados para separação.");
  };

  return (
    <div className="flex flex-col bg-slate-50">
      <div className="flex p-4 gap-2 sticky top-[61px] bg-slate-50 z-40">
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-3 rounded-xl font-bold ${activeTab === 'orders' ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-500'}`}
        >
          PEDIDOS NOVOS
        </button>
        <button 
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 py-3 rounded-xl font-bold ${activeTab === 'inventory' ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-500'}`}
        >
          PRODUTOS/LOTES
        </button>
      </div>

      {activeTab === 'orders' ? (
        <div className="p-4 space-y-4">
          {orders.filter(o => o.status === OrderStatus.RECEIVED).map(o => (
            <div key={o.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-black text-slate-800 text-lg uppercase">{o.clientName}</h3>
                  <p className="text-[10px] font-bold text-slate-400">RECEBIDO EM: {o.createdAt?.toDate().toLocaleDateString()}</p>
                </div>
                <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase">NOVO</div>
              </div>
              
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2 mb-4">
                {o.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-sm font-bold text-slate-600">
                    <span>{it.quantity}x {it.productName}</span>
                    <span>R$ {(it.unitPrice * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => updateStatus(o.id!, OrderStatus.APPROVED)}
                  className="flex-1 h-14 bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase shadow-lg shadow-emerald-100"
                >
                  APROVAR PARA SEPARAÇÃO
                </button>
                <button className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {products.map(p => (
            <div key={p.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
              <div className="flex gap-4">
                <img src={p.imageUrl} className="w-16 h-16 rounded-2xl object-cover bg-slate-50" />
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800">{p.name}</h3>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm font-black text-teal-600">Lote: {p.currentLotQuantity} / {p.minLotQuantity}</span>
                    <button 
                      onClick={() => closeBatch(p.id)}
                      className="text-[10px] font-black uppercase bg-slate-800 text-white px-3 py-2 rounded-lg"
                    >
                      Zerar / Fechar Lote
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SalesDashboard;
