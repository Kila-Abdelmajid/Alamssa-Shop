// src/app/favorites/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductsSection/ProductCard';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHeart, FaHeartBroken, FaArrowLeft, FaExclamationCircle, 
  FaShoppingBag, FaSignInAlt, FaUserPlus, FaTrashAlt, FaSpinner 
} from 'react-icons/fa';

interface Product {
  product_id: number;
  product_name: string;
  price: number;
  old_price: number | null;
  image: string | null;
  isNew: boolean;
  favorite: boolean;
  Description: string;
  category_id: number;
  category_name: string;
  user_id: number;
  created_at: string;
  Stock: number;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exitingProduct, setExitingProduct] = useState<number | null>(null);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const userData = sessionStorage.getItem('user');
        if (!userData) {
          setLoading(false);
          return;
        }

        const user = JSON.parse(userData);
        const userId = user.user_id;
        
        const response = await fetch(`/api/products/favorite?user_id=${userId}`, {
          method: 'GET'
        });

        if (!response.ok) {
          throw new Error('Erreur lors du chargement des favoris');
        }

        const data = await response.json();
        setFavorites(data);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  const handleFavoriteToggle = (productId: number, favorite: boolean) => {
    if (!favorite) {
      setExitingProduct(productId);
      setTimeout(() => {
        setFavorites(prev => prev.filter(p => p.product_id !== productId));
        setExitingProduct(null);
      }, 300);
    }
  };

  const handleClearFavorites = async () => {
    if (favorites.length === 0) return;
    
    try {
      setIsClearing(true);
      const userData = sessionStorage.getItem('user');
      if (!userData) return;

      const user = JSON.parse(userData);
      
      // Note: Vous devrez implémenter cette API côté serveur
      const response = await fetch('/api/products/favorite/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: user.user_id }),
      });

      if (response.ok) {
        setFavorites([]);
      }
    } catch (err) {
      console.error('Error clearing favorites:', err);
    } finally {
      setIsClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header animé */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-12"
          >
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/20 to-purple-600/20 blur-xl" />
              <div className="relative p-4 bg-gradient-to-br from-gray-800 to-gray-900 
                            rounded-2xl border border-gray-700/50 shadow-xl">
                <FaHeart className="h-8 w-8 text-pink-400" />
              </div>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 
                           bg-clip-text text-transparent">
                Vos Favoris
              </h1>
              <p className="text-gray-400 mt-2">Chargement de vos produits préférés...</p>
            </div>
          </motion.div>
          
          {/* Squelettes de chargement */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm 
                          rounded-2xl border border-gray-700/50 shadow-xl overflow-hidden"
              >
                <div className="animate-pulse">
                  <div className="bg-gradient-to-br from-gray-700 to-gray-800 h-64" />
                  <div className="p-6">
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-800 rounded w-3/4 mb-4" />
                    <div className="h-3 bg-gradient-to-r from-gray-700 to-gray-800 rounded w-1/2 mb-4" />
                    <div className="flex justify-between items-center">
                      <div className="h-8 bg-gradient-to-r from-gray-700 to-gray-800 rounded w-24" />
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-gray-700 to-gray-800" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-8 max-w-lg mx-auto"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative"
            >
              <div className="absolute -inset-6 bg-gradient-to-r from-red-500/20 to-red-600/20 blur-xl" />
              <div className="relative p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                            backdrop-blur-sm rounded-3xl border border-gray-700/50 shadow-2xl">
                <div className="inline-flex items-center justify-center p-4 mb-6 
                              bg-gradient-to-br from-red-900/30 to-red-800/20 
                              rounded-2xl border border-red-700/30">
                  <FaExclamationCircle className="h-12 w-12 text-red-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-200 mb-3">
                  Oups ! Une erreur est survenue
                </h3>
                <p className="text-gray-400 mb-8">
                  {error}
                </p>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.reload()}
                  className="w-full bg-gradient-to-r from-red-600/90 to-orange-600/90 
                           text-white py-4 rounded-xl font-semibold shadow-xl 
                           hover:shadow-2xl transition-all duration-300 
                           border border-red-500/30 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-600 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative z-10 flex items-center justify-center space-x-3">
                    <FaSpinner className="animate-spin" />
                    <span>Réessayer</span>
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  const user = sessionStorage.getItem('user');
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg mx-auto"
          >
            <div className="relative p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-sm rounded-3xl border border-gray-700/50 shadow-2xl 
                          text-center space-y-6">
              {/* Effet de lumière */}
              <div className="absolute -inset-8 bg-gradient-to-r from-pink-500/20 to-purple-600/20 blur-3xl" />
              
              <div className="relative">
                <div className="inline-flex items-center justify-center p-4 mb-4 
                              bg-gradient-to-br from-pink-900/30 to-purple-800/20 
                              rounded-2xl border border-pink-700/30">
                  <FaHeart className="h-12 w-12 text-pink-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-200 mb-2">
                  Accès à vos favoris
                </h3>
                <p className="text-gray-400">
                  Connectez-vous pour accéder à votre liste de produits favoris
                </p>
              </div>

              <div className="space-y-4 relative">
                <Link 
                  href="/login" 
                  className="block w-full bg-gradient-to-r from-pink-600/90 to-purple-600/90 
                           text-white py-4 rounded-xl font-semibold shadow-xl 
                           hover:shadow-2xl transition-all duration-300 
                           border border-pink-500/30 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative z-10 flex items-center justify-center space-x-3">
                    <FaSignInAlt />
                    <span>Se connecter</span>
                  </span>
                </Link>

                <Link 
                  href="/register" 
                  className="block w-full bg-gradient-to-r from-gray-700/80 to-gray-800/80 
                           text-gray-300 py-4 rounded-xl font-semibold shadow-xl 
                           hover:shadow-2xl transition-all duration-300 
                           border border-gray-600/30 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-gray-700 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative z-10 flex items-center justify-center space-x-3">
                    <FaUserPlus />
                    <span>S&apos;inscrire</span>
                  </span>
                </Link>
              </div>

              <p className="text-gray-500 text-sm pt-4 border-t border-gray-700/50">
                Créez un compte pour sauvegarder vos produits favoris
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-12"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/20 to-purple-600/20 blur-xl" />
              <div className="relative p-4 bg-gradient-to-br from-gray-800 to-gray-900 
                            rounded-2xl border border-gray-700/50 shadow-xl">
                <FaHeart className="h-8 w-8 text-pink-400" />
              </div>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 
                           bg-clip-text text-transparent">
                Vos Favoris
              </h1>
              <p className="text-gray-400 mt-2">Vos produits préférés en un seul endroit</p>
            </div>
          </div>

          <Link 
            href="/Shop" 
            className="hidden md:flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-gray-700/80 to-gray-800/80 
                     text-gray-300 rounded-xl font-medium shadow-lg hover:shadow-xl 
                     transition-all duration-300 border border-gray-600/30 group"
          >
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span>Retour à la boutique</span>
          </Link>
        </motion.div>

        {favorites.length === 0 ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-lg mx-auto"
          >
            <div className="relative p-12 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-sm rounded-3xl border border-gray-700/50 shadow-2xl 
                          text-center space-y-8">
              {/* Effet de lumière */}
              <div className="absolute -inset-8 bg-gradient-to-r from-pink-500/20 to-purple-600/20 blur-3xl" />
              
              <div className="relative">
                <div className="inline-flex items-center justify-center p-6 mb-6 
                              bg-gradient-to-br from-pink-900/30 to-purple-800/20 
                              rounded-2xl border border-pink-700/30">
                  <FaHeartBroken className="h-16 w-16 text-pink-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-200 mb-3">
                  Votre liste de favoris est vide
                </h3>
                <p className="text-gray-400">
                  Ajoutez des produits à vos favoris pour les retrouver facilement ici
                </p>
              </div>

              <Link 
                href="/Shop" 
                className="inline-flex items-center space-x-3 px-8 py-4 
                         bg-gradient-to-r from-pink-600/90 to-purple-600/90 
                         text-white font-semibold rounded-xl shadow-xl 
                         hover:shadow-2xl transition-all duration-300 
                         border border-pink-500/30 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <FaShoppingBag className="relative z-10" />
                <span className="relative z-10">Parcourir la boutique</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stats et actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col md:flex-row items-center justify-between mb-8 p-6 
                       bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm 
                       rounded-2xl border border-gray-700/30 shadow-xl"
            >
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <div className="p-3 bg-gradient-to-br from-pink-900/20 to-purple-900/20 
                              rounded-xl border border-pink-700/30">
                  <FaHeart className="h-6 w-6 text-pink-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 
                              bg-clip-text text-transparent">
                    {favorites.length}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {favorites.length === 1 ? 'produit favori' : 'produits favoris'}
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleClearFavorites}
                disabled={isClearing}
                className="flex items-center space-x-3 px-6 py-3 
                         bg-gradient-to-r from-red-600/80 to-red-700/80 
                         text-white rounded-xl font-medium shadow-lg hover:shadow-xl 
                         transition-all duration-300 border border-red-500/30 
                         disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isClearing ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaTrashAlt />
                )}
                <span>Vider la liste</span>
              </motion.button>
            </motion.div>

            {/* Grille des produits */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {favorites.map((product, index) => (
                  <motion.div
                    key={product.product_id}
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ 
                      opacity: exitingProduct === product.product_id ? 0 : 1, 
                      scale: exitingProduct === product.product_id ? 0.9 : 1,
                      y: 0,
                      transition: { 
                        duration: 0.3,
                        delay: index * 0.05
                      }
                    }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    layout
                    className="relative"
                  >
                    {/* Effet de lumière derrière */}
                    <div className="absolute -inset-2 bg-gradient-to-r from-pink-500/10 via-purple-500/5 to-pink-500/10 
                                  rounded-3xl blur-xl opacity-0 hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Carte produit */}
                    <div className="relative">
                      <ProductCard 
                        product={product} 
                        onFavoriteToggle={handleFavoriteToggle}
                      />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Bouton mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 md:hidden"
            >
              <Link 
                href="/Shop" 
                className="flex items-center justify-center space-x-3 px-6 py-3 
                         bg-gradient-to-r from-gray-700/80 to-gray-800/80 
                         text-gray-300 rounded-xl font-medium shadow-lg hover:shadow-xl 
                         transition-all duration-300 border border-gray-600/30 w-full"
              >
                <FaArrowLeft />
                <span>Retour à la boutique</span>
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}