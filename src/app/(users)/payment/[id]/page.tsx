/* eslint-disable @next/next/no-img-element */
'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { FiCheck, FiCreditCard, FiLoader, FiLock, FiXCircle } from 'react-icons/fi';

interface OrderItem {
  order_item_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  image: string | null;
}

interface Order {
  order_id: number;
  total: number;
  status: string;
  items: OrderItem[];
}

export default function PaymentPage() {
  const params = useParams();
  const order_id = params && params.id ? (Array.isArray(params.id) ? params.id[0] : params.id) : undefined;
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Carte Bancaire');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!order_id) {
          throw new Error('Identifiant de commande manquant');
        }
        
        const res = await fetch(`/api/orders/orders?order_id=${order_id}`);
        
        if (res.status === 404) {
          throw new Error('Commande introuvable');
        }
        
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || `Erreur serveur (${res.status})`);
        }

        const data = await res.json();
        
        // Redirection si la commande est déjà payée
        if (data.status === 'paid') {
          window.location.href = '/success';
          return;
        }
        
        setOrder(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [order_id]);

  const handlePay = async () => {
    setPaying(true);
    setError(null);
    
    try {
      const res = await fetch('/api/orders/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          order_id: order_id, 
          status: 'paid',
          payment_method: paymentMethod,
          payment_date: new Date().toISOString()
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Échec du paiement');
      }

      // Redirection après succès
      window.location.href = '/success';
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPaying(false);
    }
  };

  // Formatage des montants
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Gestion des états de chargement
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mb-6"></div>
        <p className="text-lg text-gray-700">Chargement de votre commande...</p>
      </div>
    );
  }

  // Gestion des erreurs
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mx-auto bg-red-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
            <FiXCircle className="text-red-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Erreur de paiement</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Réessayer
            </button>
            <button 
              onClick={() => window.location.href = '/'}
              className="text-blue-600 py-3 px-6 rounded-lg font-medium hover:bg-blue-50 transition"
            >
              Retour à l accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Commande introuvable
  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mx-auto bg-gray-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
            <FiXCircle className="text-gray-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Commande introuvable</h2>
          <p className="text-gray-600 mb-6">
            Nous navons pas trouvé de commande correspondant à cet identifiant.
          </p>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Retour à l accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Finaliser votre paiement
          </h1>
          <p className="text-gray-600 mt-3 max-w-xl mx-auto">
            Vous êtes sur le point de régler votre commande #{order.order_id}
          </p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Section des articles */}
          <div className="lg:w-7/12">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-blue-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FiCreditCard className="text-indigo-600" />
                  Récapitulatif de la commande
                </h2>
              </div>
              
              <div className="p-6">
                <div className="space-y-5">
                  {order.items.map(item => (
                    <div key={item.order_item_id} className="flex items-center">
                      {item.image ? (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden mr-4 border border-gray-200">
                          <Image
                            src={item.image}
                            alt={item.product_name}
                            fill
                            style={{ objectFit: 'cover' }}
                            sizes="(max-width: 64px)"
                          />
                        </div>
                      ) : (
                        <div className="bg-gray-100 border border-gray-200 rounded-lg w-16 h-16 flex items-center justify-center mr-4">
                          <FiCreditCard className="text-gray-400" />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{item.product_name}</h3>
                        <p className="text-gray-600 text-sm">
                          {item.quantity} × {formatCurrency(item.unit_price)}
                        </p>
                      </div>
                      
                      <div className="font-bold text-blue-700">
                        {formatCurrency(item.quantity * item.unit_price)}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sous-total:</span>
                      <span className="font-medium">{formatCurrency(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Livraison:</span>
                      <span className="font-medium text-green-600">Gratuite</span>
                    </div>
                    <div className="flex justify-between mt-3 pt-3 border-t border-gray-300">
                      <span className="text-lg font-bold text-gray-900">Total:</span>
                      <span className="text-xl font-bold text-indigo-700">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Section de paiement */}
          <div className="lg:w-5/12">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-blue-100 sticky top-8">
              <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FiLock className="text-indigo-600" />
                  Informations de paiement
                </h2>
              </div>
              
              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-gray-700 font-medium mb-2">
                    Mode de paiement
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Carte Bancaire">Carte Bancaire</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Virement">Virement Bancaire</option>
                  </select>
                </div>
                
                {paymentMethod === 'Carte Bancaire' && (
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">
                        Numéro de carte
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FiCreditCard className="text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="4242 4242 4242 4242"
                          className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">
                          Date d expiration
                        </label>
                        <input
                          type="text"
                          placeholder="MM/AA"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-2">
                          CVV
                        </label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                {error && (
                  <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-center border border-red-100">
                    {error}
                  </div>
                )}
                
                <button
                  onClick={handlePay}
                  disabled={paying}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
                    paying 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl'
                  }`}
                >
                  {paying ? (
                    <>
                      <FiLoader className="animate-spin" />
                      Traitement en cours...
                    </>
                  ) : (
                    <>
                      <FiCheck />
                      Payer {formatCurrency(order.total)}
                    </>
                  )}
                </button>
                
                <div className="mt-4 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                  <FiLock className="text-gray-400" />
                  Paiement sécurisé SSL - 256 bits
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}