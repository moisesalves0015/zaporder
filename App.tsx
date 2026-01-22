
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { doc, getDoc, collection, onSnapshot, query, where, orderBy, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { auth, db } from './firebase';
import { UserProfile, UserRole, Product, Order, OrderStatus } from './types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_USERS } from './constants';
import Login from './views/Login';
import ClientDashboard from './views/ClientDashboard';
import SalesDashboard from './views/SalesDashboard';
import PickerDashboard from './views/PickerDashboard';
import AdminDashboard from './views/AdminDashboard';
import { Layout } from './components/Layout';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isMockMode, setIsMockMode] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setCurrentUser({ id: user.uid, ...userDoc.data() } as UserProfile);
          } else {
            // Caso o user exista no Auth mas não no Firestore (erro comum de setup)
            setIsMockMode(true);
            setCurrentUser(INITIAL_USERS[0]); // Fallback para Admin
          }
        } catch (e) {
          console.warn("Firestore inacessível, entrando em modo de demonstração.");
          setIsMockMode(true);
          setCurrentUser(INITIAL_USERS[0]);
        }
      } else {
        const mockUser = sessionStorage.getItem('mock_user');
        if (mockUser) {
          setCurrentUser(JSON.parse(mockUser));
          setIsMockMode(true);
        } else {
          setCurrentUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    // Se estivermos em Mock Mode, carregamos as constantes e ignoramos o Firebase
    if (isMockMode || !db) {
      setProducts(INITIAL_PRODUCTS);
      setOrders(currentUser.role === UserRole.CLIENT 
        ? INITIAL_ORDERS.filter(o => o.clientId === currentUser.id)
        : INITIAL_ORDERS
      );
      setUsers(INITIAL_USERS);
      return;
    }

    // Monitorar Produtos com Fallback
    const qProducts = query(collection(db, 'products'), where('active', '==', true));
    const unsubProducts = onSnapshot(qProducts, 
      (snapshot) => {
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      }, 
      (err) => {
        console.warn("Erro Firestore (Produtos):", err.message);
        setProducts(INITIAL_PRODUCTS);
      }
    );

    // Monitorar Usuários (Admin)
    let unsubUsers = () => {};
    if (currentUser.role === UserRole.ADMIN) {
      const qUsers = query(collection(db, 'users'));
      unsubUsers = onSnapshot(qUsers, 
        (snapshot) => {
          setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile)));
        }, 
        (err) => {
          console.warn("Erro Firestore (Usuários):", err.message);
          setUsers(INITIAL_USERS);
        }
      );
    }

    // Monitorar Pedidos
    let qOrders;
    if (currentUser.role === UserRole.CLIENT) {
      qOrders = query(collection(db, 'orders'), where('clientId', '==', currentUser.id), orderBy('createdAt', 'desc'));
    } else if (currentUser.role === UserRole.PICKER) {
      qOrders = query(collection(db, 'orders'), where('status', 'in', [OrderStatus.APPROVED, OrderStatus.PICKING]));
    } else {
      qOrders = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    }

    const unsubOrders = onSnapshot(qOrders, 
      (snapshot) => {
        setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      }, 
      (err) => {
        console.warn("Erro Firestore (Pedidos):", err.message);
        setOrders(currentUser.role === UserRole.CLIENT 
          ? INITIAL_ORDERS.filter(o => o.clientId === currentUser.id)
          : INITIAL_ORDERS
        );
      }
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubUsers();
    };
  }, [currentUser, isMockMode]);

  const handleLogout = async () => {
    sessionStorage.removeItem('mock_user');
    setIsMockMode(false);
    try { await signOut(auth); } catch(e) {}
    setCurrentUser(null);
  };

  const handleMockLogin = (user: UserProfile) => {
    setIsMockMode(true);
    sessionStorage.setItem('mock_user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (isMockMode) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      return;
    }
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status,
        ...(status === OrderStatus.APPROVED ? { approvedAt: serverTimestamp() } : {})
      });
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-teal-600">
        <div className="text-white font-bold animate-pulse uppercase tracking-tighter">ZAPORDER • CARREGANDO...</div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onMockLogin={handleMockLogin} />;
  }

  return (
    <Layout user={currentUser} onLogout={handleLogout}>
      {isMockMode && (
        <div className="bg-amber-500 text-white text-[10px] font-black uppercase py-1 text-center tracking-widest">
          Modo de Demonstração (Sem Conexão Firebase)
        </div>
      )}
      {currentUser.role === UserRole.CLIENT && <ClientDashboard products={products} orders={orders} />}
      {currentUser.role === UserRole.SALES && <SalesDashboard products={products} orders={orders} />}
      {currentUser.role === UserRole.PICKER && <PickerDashboard orders={orders} onUpdateStatus={handleUpdateOrderStatus} />}
      {currentUser.role === UserRole.ADMIN && <AdminDashboard products={products} orders={orders} users={users} />}
    </Layout>
  );
};

export default App;
