/* eslint-disable @next/next/no-html-link-for-pages */
'use client';
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCheckCircle, FiChevronDown,  FiClock, 
  FiShoppingBag, FiTruck, FiXCircle, FiPlus, FiMinus, 
  FiTrash2, FiCreditCard, FiPackage, 
  FiShoppingCart, FiArrowRight, 
} from 'react-icons/fi';
import { 
  FaSpinner, FaExclamationCircle,
   FaMoneyBillWave, 
} from 'react-icons/fa';

interface OrderItem {
  order_item_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  product_name: string;
  image: string | null;
}

interface Order {
  order_id: number;
  user_id: number;
  order_date: string;
  total: number;
  status: 'pending' | 'paid' | 'delivered' | 'cancelled';
  items: OrderItem[];
  payment_method: string;
}

const Cart: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<number[]>([]);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('');


  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const userData = sessionStorage.getItem('user');
        if (!userData) {
          setError("Vous devez être connecté pour voir vos commandes");
          setLoading(false);
          return;
        }

        const user = JSON.parse(userData);
        const userId = user.user_id;
        
        const response = await fetch(`/api/orders/orders?user_id=${userId}`);
        
        if (!response.ok) throw new Error('Erreur lors de la récupération des commandes');

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const toggleOrder = (order_id: number) => {
    if (expandedOrders.includes(order_id)) {
      setExpandedOrders(expandedOrders.filter(id => id !== order_id));
    } else {
      setExpandedOrders([...expandedOrders, order_id]);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <FiClock className="text-yellow-400" />;
      case 'paid': return <FiCheckCircle className="text-indigo-400" />;
      case 'delivered': return <FiTruck className="text-green-400" />;
      case 'cancelled': return <FiXCircle className="text-red-400" />;
      default: return <FiShoppingBag />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'paid': return 'Payée';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const increaseQuantity = async (order_id: number, itemId: number, currentQuantity: number) => {
    setActionLoading(itemId);
    try {
      const order = orders.find(o => o.order_id === order_id);
      if (!order) return;
      
      const item = order.items.find(i => i.order_item_id === itemId);
      if (!item) return;

      const response = await fetch('/api/orders/orders_item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: order_id,
          product_id: item.product_id,
          quantity: 1
        })
      });

      if (!response.ok) throw new Error('Échec de la mise à jour de la quantité');
      

      setOrders(orders.map(order => {
        if (order.order_id === order_id) {
          return {
            ...order,
            items: order.items.map(item => {
              if (item.order_item_id === itemId) {
                return { ...item, quantity: currentQuantity + 1 };
              }
              return item;
            }),
            total: order.items.reduce((sum, item) => {
              const qty = item.order_item_id === itemId ? item.quantity + 1 : item.quantity;
              return sum + (qty * item.unit_price);
            }, 0)
          };
        }
        return order;
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  };

  const decreaseQuantity = async (order_id: number, itemId: number, currentQuantity: number) => {
    if (currentQuantity <= 1) return;
    
    setActionLoading(itemId);
    try {
      const order = orders.find(o => o.order_id === order_id);
      if (!order) return;
      
      const item = order.items.find(i => i.order_item_id === itemId);
      if (!item) return;

      const response = await fetch('/api/orders/orders_item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: order_id,
          product_id: item.product_id,
          quantity: -1
        })
      });

      if (!response.ok) throw new Error('Échec de la mise à jour de la quantité');
      

      setOrders(orders.map(order => {
        if (order.order_id === order_id) {
          return {
            ...order,
            items: order.items.map(item => {
              if (item.order_item_id === itemId) {
                return { ...item, quantity: currentQuantity - 1 };
              }
              return item;
            }),
            total: order.items.reduce((sum, item) => {
              const qty = item.order_item_id === itemId ? item.quantity - 1 : item.quantity;
              return sum + (qty * item.unit_price);
            }, 0)
          };
        }
        return order;
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  };

  const removeItem = async (order_id: number, itemId: number) => {
    setActionLoading(itemId);
    try {
      const response = await fetch('/api/orders/orders_item', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_item_id: itemId })
      });

      if (!response.ok) throw new Error('Échec de la suppression de l\'article');
      

      setOrders(orders.map(order => {
        if (order.order_id === order_id) {

          const newItems = order.items.filter(item => item.order_item_id !== itemId);
          
          return {
            ...order,
            items: newItems,
            total: newItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
          };
        }
        return order;
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelOrder = async (order_id: number) => {
    setActionLoading(order_id);
    try {

      const response = await fetch('/api/orders/orders', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: order_id })
      });

      if (response.ok) {

        setOrders(orders.filter(order => order.order_id !== order_id));
      } else {
        throw new Error('Échec de l\'annulation de la commande');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleValidateOrder = async (order_id: number) => {
    setActionLoading(order_id);
    try {

      const updateResponse = await fetch('/api/orders/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          order_id: order_id, 
          status: 'paid',
          payment_method: paymentMethod
        })
      });

      if (updateResponse.ok) {

        alert('Commande validée avec succès');
      } else {
        throw new Error('Échec de la validation de la commande');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-gray-800 to-gray-900 
                            rounded-2xl border border-gray-700/50 shadow-xl">
                <FiShoppingCart className="text-3xl text-indigo-400" />
              </div>
              <div className="h-8 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg w-64 mx-auto" />
              <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg w-96 mx-auto" />
            </div>
            
            <div className="space-y-6">
              {[...Array(2)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm 
                           rounded-2xl border border-gray-700/50 shadow-xl p-6"
                >
                  <div className="animate-pulse">
                    <div className="h-6 bg-gradient-to-r from-gray-700 to-gray-800 rounded w-1/4 mb-4" />
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-800 rounded w-1/2 mb-6" />
                    <div className="space-y-4">
                      <div className="h-16 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg" />
                      <div className="h-16 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8 max-w-lg mx-auto"
          >
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-red-900/30 to-red-800/20 
                          rounded-2xl border border-red-700/30 shadow-xl">
              <FaExclamationCircle className="text-3xl text-red-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-gray-300">Erreur de chargement</h3>
              <p className="text-gray-400">{error}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.href = '/Account/Login'}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                       text-white rounded-xl font-semibold shadow-xl hover:shadow-2xl 
                       transition-all duration-300 border border-indigo-500/30"
            >
              Se connecter
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg mx-auto"
          >
            <div className="relative p-12 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-sm rounded-3xl border border-gray-700/50 shadow-2xl 
                          text-center space-y-8">
              <div className="absolute -inset-8 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-3xl" />
              
              <div className="relative">
                <div className="inline-flex items-center justify-center p-6 mb-6 
                              bg-gradient-to-br from-gray-800/50 to-gray-900/50 
                              rounded-2xl border border-gray-700/30">
                  <FiShoppingCart className="h-16 w-16 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-200 mb-3">
                  Aucune commande trouvée
                </h3>
                <p className="text-gray-400 mb-8">
                  Vous n&apos;avez pas encore passé de commande. Parcourez nos produits et faites votre première commande !
                </p>
                <motion.a
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href="/Shop" 
                  className="inline-flex items-center space-x-3 px-8 py-4 
                           bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                           text-white font-semibold rounded-xl shadow-xl 
                           hover:shadow-2xl transition-all duration-300 
                           border border-indigo-500/30 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <FiShoppingBag className="relative z-10" />
                  <span className="relative z-10">Voir les produits</span>
                </motion.a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Effets d'arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* En-tête */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 relative"
        >
          <div className="inline-flex items-center justify-center p-3 mb-6 bg-gradient-to-br from-gray-800 to-gray-900 
                        rounded-2xl border border-gray-700/50 shadow-xl">
            <FiShoppingCart className="text-2xl text-indigo-400" />
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-4 relative">
            <span className="bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              Mes Commandes
            </span>
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 1, delay: 0.5 }}
              className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 
                        transform translate-y-3 rounded-full"
            />
          </h2>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 text-gray-400 max-w-2xl mx-auto text-lg"
          >
            Consultez votre historique et le statut de vos commandes
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-gray-400"
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <span>{orders.length} Commandes</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
              <span>{orders.reduce((acc, order) => acc + order.items.length, 0)} Articles</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse" />
              <span>{formatCurrency(orders.reduce((acc, order) => acc + order.total, 0))} Total</span>
            </div>
          </motion.div>
        </motion.div>

        <div className="space-y-6">
          <AnimatePresence>
            {orders.map((order, index) => (
              <motion.div
                key={order.order_id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <div 
                  className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm 
                           rounded-2xl border border-gray-700/50 shadow-xl overflow-hidden 
                           transition-all duration-500 hover:border-gray-600/70"
                >
                  {/* En-tête de la commande */}
                  <div 
                    className="p-6 cursor-pointer flex justify-between items-center border-b border-gray-700/50"
                    onClick={() => toggleOrder(order.order_id)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <div className="absolute -inset-3 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-xl rounded-full" />
                        <div className="relative p-3 bg-gradient-to-br from-gray-800 to-gray-900 
                                      rounded-xl border border-gray-700/50">
                          <FiPackage className="text-xl text-indigo-400" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center flex-wrap gap-3">
                          <span className="font-bold text-gray-200 text-lg">Commande {order.order_id}</span>
                          <span className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-2 ${
                            order.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700/30' :
                            order.status === 'paid' ? 'bg-indigo-900/30 text-indigo-400 border border-indigo-700/30' :
                            order.status === 'delivered' ? 'bg-green-900/30 text-green-400 border border-green-700/30' :
                            'bg-red-900/30 text-red-400 border border-red-700/30'
                          }`}>
                            {getStatusIcon(order.status)}
                            <span>{getStatusText(order.status)}</span>
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mt-2">
                          {formatDate(order.order_date)} | {order.items.length} article(s) | Total: {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>
                    
                    <motion.div
                      animate={{ rotate: expandedOrders.includes(order.order_id) ? 180 : 0 }}
                      className="p-2 bg-gray-800/50 rounded-lg border border-gray-700/50 text-gray-400"
                    >
                      <FiChevronDown size={20} />
                    </motion.div>
                  </div>

                  {/* Détails de la commande */}
                  <AnimatePresence>
                    {expandedOrders.includes(order.order_id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="p-6"
                      >
                        {order.status === 'pending' && (
                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="mb-8 p-4 bg-gradient-to-r from-gray-800/50 to-gray-900/50 
                                     rounded-xl border border-gray-700/30"
                          >
                            <h3 className="font-medium text-gray-300 mb-3 flex items-center space-x-2">
                              <FiCreditCard className="text-indigo-400" /> 
                              <span>Méthode de paiement</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                              {['Carte Bancaire', 'PayPal', 'Virement', 'Espèces'].map((method) => (
                                <motion.button
                                  key={method}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setPaymentMethod(method)}
                                  className={`p-3 rounded-lg border transition-all duration-300 flex items-center space-x-2 ${
                                    paymentMethod === method
                                      ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border-indigo-500/50 text-white'
                                      : 'border-gray-700/50 text-gray-400 hover:border-gray-600/70 hover:text-gray-300'
                                  }`}
                                >
                                  <FaMoneyBillWave className="h-4 w-4" />
                                  <span className="text-sm font-medium">{method}</span>
                                </motion.button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                        
                        <h3 className="font-medium text-gray-300 mb-4 text-lg flex items-center space-x-2">
                          <FiPackage className="text-purple-400" />
                          <span>Articles de la commande</span>
                        </h3>
                        
                        <div className="space-y-4">
                          {order.items.map(item => (
                            <motion.div
                              key={item.order_item_id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex bg-gradient-to-r from-gray-800/30 to-gray-900/30 
                                       rounded-xl border border-gray-700/30 p-4"
                            >
                              <div className="relative w-16 h-16 bg-gradient-to-br from-gray-800 to-gray-900 
                                            rounded-lg overflow-hidden mr-4 border border-gray-700/50">
                                {item.image ? (
                                  <Image 
                                    src={item.image} 
                                    alt={item.product_name}
                                    layout="fill"
                                    objectFit="cover"
                                    className="transition-transform duration-300 hover:scale-110"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                                    <FiShoppingBag size={20} />
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-200 text-base mb-1">{item.product_name}</h4>
                                <div className="flex justify-between items-center mt-2">
                                  <div className="flex items-center space-x-3">
                                    {order.status === 'pending' && (
                                      <>
                                        <motion.button
                                          whileHover={{ scale: 1.1 }}
                                          whileTap={{ scale: 0.9 }}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            decreaseQuantity(order.order_id, item.order_item_id, item.quantity);
                                          }}
                                          className={`p-2 rounded-lg transition-all duration-300 ${
                                            actionLoading === item.order_item_id || item.quantity <= 1
                                              ? 'bg-gray-800/30 cursor-not-allowed text-gray-500'
                                              : 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-400 hover:text-white'
                                          }`}
                                          disabled={actionLoading === item.order_item_id || item.quantity <= 1}
                                        >
                                          <FiMinus size={14} />
                                        </motion.button>
                                        <span className="font-bold text-gray-200 w-6 text-center">
                                          {actionLoading === item.order_item_id ? (
                                            <FaSpinner className="animate-spin mx-auto" />
                                          ) : (
                                            item.quantity
                                          )}
                                        </span>
                                        <motion.button
                                          whileHover={{ scale: 1.1 }}
                                          whileTap={{ scale: 0.9 }}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            increaseQuantity(order.order_id, item.order_item_id, item.quantity);
                                          }}
                                          className={`p-2 rounded-lg transition-all duration-300 ${
                                            actionLoading === item.order_item_id
                                              ? 'bg-gray-800/30 cursor-not-allowed text-gray-500'
                                              : 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-400 hover:text-white'
                                          }`}
                                          disabled={actionLoading === item.order_item_id}
                                        >
                                          <FiPlus size={14} />
                                        </motion.button>
                                      </>
                                    )}
                                    {order.status !== 'pending' && (
                                      <span className="text-gray-400 text-sm">Quantité: {item.quantity}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-4">
                                    <span className="font-bold text-lg text-gray-200">
                                      {formatCurrency(item.quantity * item.unit_price)}
                                    </span>
                                    {order.status === 'pending' && (
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removeItem(order.order_id, item.order_item_id);
                                        }}
                                        className={`p-2 rounded-lg transition-all duration-300 ${
                                          actionLoading === item.order_item_id
                                            ? 'bg-red-900/30 cursor-not-allowed text-red-500/50'
                                            : 'bg-red-900/20 hover:bg-red-800/30 text-red-400 hover:text-red-300'
                                        }`}
                                        disabled={actionLoading === item.order_item_id}
                                      >
                                        {actionLoading === item.order_item_id ? (
                                          <FaSpinner className="animate-spin" size={14} />
                                        ) : (
                                          <FiTrash2 size={14} />
                                        )}
                                      </motion.button>
                                    )}
                                  </div>
                                </div>
                                <div className="mt-2 text-gray-400 text-sm">
                                  {formatCurrency(item.unit_price)} par unité
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                        
                        {/* Résumé de la commande */}
                        <div className="mt-8 pt-6 border-t border-gray-700/50">
                          <div className="max-w-md ml-auto">
                            <div className="space-y-3">
                              <div className="flex justify-between">
                                <span className="text-gray-400">Sous-total:</span>
                                <span className="font-medium text-gray-300">{formatCurrency(order.total)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Livraison:</span>
                                <span className="font-medium text-green-400">Gratuite</span>
                              </div>
                              <div className="pt-4 border-t border-gray-700/50">
                                <div className="flex justify-between">
                                  <span className="text-xl font-bold text-gray-200">Total:</span>
                                  <span className="text-xl font-bold text-indigo-400">{formatCurrency(order.total)}</span>
                                </div>
                              </div>
                            </div>
                            
                            {order.status === 'pending' && (
                              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCancelOrder(order.order_id);
                                  }}
                                  disabled={actionLoading === order.order_id}
                                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                                    actionLoading === order.order_id
                                      ? 'bg-gradient-to-r from-red-900/30 to-red-800/20 cursor-not-allowed text-red-500/50'
                                      : 'bg-gradient-to-r from-red-600/90 to-red-700/90 hover:from-red-700 hover:to-red-800 text-white shadow-lg hover:shadow-xl border border-red-500/30'
                                  }`}
                                >
                                  {actionLoading === order.order_id ? (
                                    <FaSpinner className="animate-spin" />
                                  ) : (
                                    <>
                                      <FiXCircle size={18} />
                                      <span>Annuler la commande</span>
                                    </>
                                  )}
                                </motion.button>
                                
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleValidateOrder(order.order_id);
                                  }}
                                  disabled={actionLoading === order.order_id || !paymentMethod}
                                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                                    actionLoading === order.order_id || !paymentMethod
                                      ? 'bg-gradient-to-r from-green-900/30 to-green-800/20 cursor-not-allowed text-green-500/50'
                                      : 'bg-gradient-to-r from-green-600/90 to-green-700/90 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl border border-green-500/30'
                                  }`}
                                >
                                  {actionLoading === order.order_id ? (
                                    <FaSpinner className="animate-spin" />
                                  ) : (
                                    <>
                                      <FiCheckCircle size={18} />
                                      <span>Valider la commande</span>
                                    </>
                                  )}
                                </motion.button>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bouton retour */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <a
            href="/Shop"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-gray-800/50 to-gray-900/50 
                     text-gray-300 rounded-xl font-medium shadow-lg hover:shadow-xl 
                     transition-all duration-300 border border-gray-700/30"
          >
            <FiArrowRight className="rotate-180" />
            <span>Continuer vos achats</span>
          </a>
        </motion.div>
      </div>
    </div>
  );
};

export default Cart;