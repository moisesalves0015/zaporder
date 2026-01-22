
import React, { useState } from 'react';
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { db, auth } from '../firebase';
import { Product, Order, OrderItem, OrderStatus } from '../types';

interface ClientDashboardProps {
  products: Product[];
  orders: Order[];
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ products, orders }) => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<'catalog' | 'my-orders'>('catalog');
  const [sending, setSending] = useState(false);

  const updateCart = (productId: string, delta: number) => {
    setCart(prev => {
      const next = Math.max(0, (prev[productId] || 0) + delta);
      if (next === 0) {
        const { [productId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: next };
    });
  };

  const totalCart = Object.entries(cart).reduce((acc, [id, qty]) => {
    const p = products.find(p => p.id === id);
    return acc + (qty * (p?.price || 0));
  }, 0);

  const handleCheckout = async () => {
    if (!auth.currentUser || sending) return;
    setSending(true);

    try {
      const items: OrderItem[] = Object.entries(cart).map(([id, qty]) => {
        const p = products.find(p => p.id === id)!;
        return { productId: id, productName: p.name, quantity: qty, unitPrice: p.price };
      });

      const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

      // 1. Criar pedido no Firestore
      await addDoc(collection(db, 'orders'), {
        clientId: auth.currentUser.uid,
        clientName: auth.currentUser.displayName || 'Loja Parceira',
        items,
        total: totalCart,
        totalQuantity: totalQty,
        status: OrderStatus.RECEIVED,
        createdAt: serverTimestamp()
      });

      // 2. Atualizar quantidades nos lotes/produtos (em transação ou increment)
      for (const item of items) {
        const productRef = doc(db, 'products', item.productId);
        await updateDoc(productRef, {
          currentLotQuantity: increment(item.quantity)
        });
      }

      setCart({});
      setActiveTab('my-orders');
      alert('Pedido enviado com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar pedido. Tente novamente.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col bg-slate-50 min-h-screen">
      <div className="flex p-4 gap-2 sticky top-[61px] bg-slate-50 z-40">
        <button 
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 py-3 rounded-xl font-bold transition-all ${activeTab === 'catalog' ? 'bg-white shadow-sm text-teal-600 border-2 border-teal-600' : 'bg-slate-200 text-slate-500'}`}
        >
          CATÁLOGO
        </button>
        <button 
          onClick={() => setActiveTab('my-orders')}
          className={`flex-1 py-3 rounded-xl font-bold transition-all ${activeTab === 'my-orders' ? 'bg-white shadow-sm text-teal-600 border-2 border-teal-600' : 'bg-slate-200 text-slate-500'}`}
        >
          PEDIDOS ({orders.length})
        </button>
      </div>

      {activeTab === 'catalog' ? (
        <div className="p-4 grid grid-cols-1 gap-4 pb-32">
          {products.map(p => {
            const batchProgress = (p.currentLotQuantity % p.minLotQuantity);
            const needed = p.minLotQuantity - batchProgress;
            const progressPercent = (batchProgress / p.minLotQuantity) * 100;

            return (
              <div key={p.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex gap-4">
                <img src={p.imageUrl} className="w-24 h-24 rounded-2xl object-cover bg-slate-100" />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 leading-tight">{p.name}</h3>
                    <p className="text-lg font-black text-teal-600 mt-1">R$ {p.price.toFixed(2)}</p>
                  </div>
                  
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                      <span>Lote de {p.minLotQuantity} un.</span>
                      <span className="text-amber-500 uppercase">Faltam {needed} un.</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-500 transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 self-end">
                    <button 
                      onClick={() => updateCart(p.id, -1)}
                      className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600"
                    >-</button>
                    <span className="font-black text-lg w-6 text-center">{cart[p.id] || 0}</span>
                    <button 
                      onClick={() => updateCart(p.id, 1)}
                      className="h-10 px-4 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center active:scale-95 transition-all"
                    >+</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {orders.map(o => (
            <div key={o.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
              <div className="flex justify-between mb-3">
                <span className="font-black text-slate-800">REF: {o.id?.slice(-6).toUpperCase()}</span>
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-teal-100 text-teal-700">{o.status}</span>
              </div>
              <div className="text-sm text-slate-500 space-y-1">
                {o.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{it.quantity}x {it.productName}</span>
                    <span className="font-bold">R$ {(it.unitPrice * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-50 flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Aguardando Aprovação</span>
                <span className="font-black text-teal-600 text-lg">Total R$ {o.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'catalog' && totalCart > 0 && (
        <div className="fixed bottom-24 left-4 right-4 z-50">
          <button 
            onClick={handleCheckout}
            disabled={sending}
            className="w-full h-16 bg-teal-600 text-white rounded-2xl flex items-center justify-between px-6 shadow-2xl active:scale-95 transition-all disabled:opacity-70"
          >
            <span className="font-black text-lg tracking-tight uppercase">
              {sending ? 'ENVIANDO...' : 'FECHAR PEDIDO NO ATACADO'}
            </span>
            <div className="bg-white/20 px-3 py-1 rounded-lg font-black">R$ {totalCart.toFixed(2)}</div>
          </button>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
