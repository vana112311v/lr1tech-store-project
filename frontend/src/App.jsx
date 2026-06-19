import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Package, LogOut, Cpu, Plus, Trash2, CheckCircle, ShieldAlert, Search, Monitor, HardDrive, Database, Zap, Mouse } from 'lucide-react';

const API_URL = 'http://localhost:3002/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ login: '', password: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('shop_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/login`, loginForm);
      setUser(res.data.user);
      localStorage.setItem('shop_user', JSON.stringify(res.data.user));
    } catch (err) {
      alert('Ошибка входа. Проверьте логин/пароль.');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('shop_user');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <form onSubmit={handleLogin} className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600 p-4 rounded-xl text-white">
              <Cpu size={40} />
            </div>
          </div>
          <h2 className="text-2xl font-black mb-8 text-center text-slate-800">TechStore. Вход</h2>
          <div className="mb-4">
            <label className="block text-sm font-bold text-slate-600 mb-2">Логин (user / admin)</label>
            <input type="text" className="w-full border-2 border-slate-200 p-3 rounded-lg focus:border-blue-600 outline-none transition-colors" 
              value={loginForm.login} onChange={e => setLoginForm({...loginForm, login: e.target.value})} />
          </div>
          <div className="mb-8">
            <label className="block text-sm font-bold text-slate-600 mb-2">Пароль (123)</label>
            <input type="password" className="w-full border-2 border-slate-200 p-3 rounded-lg focus:border-blue-600 outline-none transition-colors" 
              value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 font-bold text-lg shadow-lg shadow-blue-600/30 transition-all">
            Войти в магазин
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto p-4 flex justify-between items-center">
          <div className="flex items-center gap-3 text-blue-600">
            <Cpu size={32} />
            <h1 className="text-2xl font-black tracking-tight text-slate-800 hidden sm:block">TechStore</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-semibold text-slate-600 flex items-center gap-2">
              {user.role === 'admin' ? <ShieldAlert size={18} className="text-red-500"/> : <div className="w-2 h-2 rounded-full bg-green-500"></div>} 
              {user.name}
            </span>
            <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors">
              <LogOut size={24} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 py-8">
        {user.role === 'user' ? <Storefront user={user} /> : <AdminDashboard />}
      </main>
    </div>
  );
}

function Storefront({ user }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); // Состояние для поиска

  useEffect(() => {
    axios.get(`${API_URL}/products`).then(res => setProducts(res.data));
  }, []);

  const addToCart = (product) => setCart([...cart, product]);
  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };
  const totalSum = cart.reduce((sum, item) => sum + item.price, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    try {
      await axios.post(`${API_URL}/orders`, { user_id: user.id, items: cart, total_price: totalSum });
      alert('Заказ успешно оформлен!');
      setCart([]);
      setIsCartOpen(false);
    } catch (err) {
      alert('Ошибка при оформлении заказа');
    }
  };

  // Логика поиска (фильтрация товаров)
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Динамические иконки и цвета вместо фоток
  const getCategoryStyle = (category) => {
    switch(category) {
      case 'Видеокарты': return { icon: <Monitor size={48} />, bg: 'bg-purple-100 text-purple-600 hover:bg-purple-200' };
      case 'Процессоры': return { icon: <Cpu size={48} />, bg: 'bg-blue-100 text-blue-600 hover:bg-blue-200' };
      case 'Материнские платы': return { icon: <Database size={48} />, bg: 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200' };
      case 'Накопители': return { icon: <HardDrive size={48} />, bg: 'bg-teal-100 text-teal-600 hover:bg-teal-200' };
      case 'ОЗУ': return { icon: <Database size={48} />, bg: 'bg-green-100 text-green-600 hover:bg-green-200' };
      case 'Блоки питания': return { icon: <Zap size={48} />, bg: 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200' };
      case 'Периферия': return { icon: <Mouse size={48} />, bg: 'bg-pink-100 text-pink-600 hover:bg-pink-200' };
      default: return { icon: <Package size={48} />, bg: 'bg-slate-100 text-slate-600 hover:bg-slate-200' };
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-slate-800">Каталог комплектующих</h2>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Строка поиска */}
          <div className="relative flex-grow md:w-64">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Поиск по названию..." 
              className="w-full border-2 border-slate-200 pl-10 p-2.5 rounded-xl focus:border-blue-600 outline-none transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button onClick={() => setIsCartOpen(!isCartOpen)} className="bg-slate-900 min-w-[120px] text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors relative shadow-lg">
            <ShoppingCart size={18} />
            Корзина
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs w-6 h-6 flex items-center justify-center rounded-full font-black border-2 border-slate-900">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {isCartOpen && (
        <div className="bg-white p-6 rounded-2xl shadow-xl mb-8 border border-slate-100">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 border-b pb-4"><Package /> Ваш заказ</h3>
          {cart.length === 0 ? (
            <p className="text-slate-500">Корзина пуста</p>
          ) : (
            <div>
              <ul className="divide-y divide-slate-100 mb-6 max-h-60 overflow-y-auto pr-2">
                {cart.map((item, idx) => (
                  <li key={idx} className="py-3 flex justify-between items-center">
                    <span className="font-medium text-slate-700">{item.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="font-bold whitespace-nowrap">{item.price} BYN</span>
                      <button onClick={() => removeFromCart(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-lg font-medium">Итого к оплате:</span>
                <span className="text-2xl font-black text-blue-600">{totalSum} BYN</span>
              </div>
              <button onClick={placeOrder} className="w-full mt-4 bg-green-500 text-white p-4 rounded-xl font-bold text-lg hover:bg-green-600 shadow-lg shadow-green-500/30 transition-all flex justify-center items-center gap-2">
                <CheckCircle size={24} /> Оформить заказ
              </button>
            </div>
          )}
        </div>
      )}

      {/* Вывод товаров */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Search size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-xl font-medium">По запросу "{searchTerm}" ничего не найдено</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => {
            const style = getCategoryStyle(product.category);
            return (
              <div key={product.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                {/* Динамическая "фотка" */}
                <div className={`h-40 flex items-center justify-center transition-colors ${style.bg}`}>
                  <div className="transform group-hover:scale-110 transition-transform duration-300">
                    {style.icon}
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{product.category}</span>
                  <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2">{product.name}</h3>
                  <p className="text-xs text-slate-500 mb-4 flex-grow line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center mt-auto">
                    <span className="text-xl font-black text-slate-900">{product.price} BYN</span>
                    <button onClick={() => addToCart(product)} className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 p-2.5 rounded-xl transition-all shadow-sm">
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AdminDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/orders`).then(res => setOrders(res.data));
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-4 flex items-center gap-3">
        <Package className="text-blue-600" /> Управление заказами
      </h2>
      
      {orders.length === 0 ? (
        <p className="text-slate-500 text-center py-10">Заказов пока нет</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-800">Заказ #{order.id}</h3>
                  <p className="text-sm text-slate-500">Покупатель: <span className="font-medium text-slate-700">{order.user_name}</span> | Дата: {order.date}</p>
                </div>
                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-lg text-sm font-bold border border-yellow-200">
                  {order.status}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg mb-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Состав заказа:</h4>
                <ul className="text-sm text-slate-700 space-y-1">
                  {order.items.map((item, i) => (
                    <li key={i}>• {item.name} <span className="text-slate-400">({item.price} BYN)</span></li>
                  ))}
                </ul>
              </div>
              <div className="flex justify-end">
                <p className="text-lg font-medium text-slate-600">Сумма заказа: <span className="text-2xl font-black text-blue-600 ml-2">{order.total_price} BYN</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}