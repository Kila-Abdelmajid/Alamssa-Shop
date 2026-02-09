/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect, useRef } from 'react';
import ProductCard from '@/components/ProductsSection/ProductCard';
import { 
  FiFilter, 
  FiX, 
  FiSearch, 
  FiRefreshCw,
  FiStar,
  FiShoppingBag,
  FiTag,
  FiClock,
  FiCheckCircle,
  FiGrid,
  FiList,
  FiChevronRight
} from 'react-icons/fi';
import { FaFire, FaSpinner, FaExclamationCircle, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  product_id: number;
  product_name: string;
  price: number;
  old_price: number | null;
  image: string | null;
  isNew: boolean;
  Description: string;
  favorite: boolean;
  category_id: number;
  category_name: string;
  user_id: number;
  created_at: string;
  Stock: number;
}

interface Category {
  category_id: number;
  name_category: string;
}

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedCategory, setSelectedCategory] = useState<string | number>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortOption, setSortOption] = useState<string>('newest');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [newOnly, setNewOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  
  const mainContentRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/products/products');
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des produits');
        }
        const data = await response.json();
        
        const userData = sessionStorage.getItem('user');
        let favorites: any[] = [];
        
        if (userData) {
          try {
            const user = JSON.parse(userData);
            const userId = user.user_id;
            
            const favResponse = await fetch(`/api/favorites?user_id=${userId}`);
            if (favResponse.ok) {
              favorites = await favResponse.json();
            }
          } catch (err) {
            console.error("Erreur lors de la récupération des favoris:", err);
          }
        }
        
        const updatedProducts = data.map((product: Product) => ({
          ...product,
          favorite: favorites.some(fav => fav.product_id === product.product_id)
        }));
        
        console.log("Produits chargés:", updatedProducts.length);
        console.log("Exemple produit:", updatedProducts[0]);
        
        setProducts(updatedProducts);
        setFilteredProducts(updatedProducts);
        setLoading(false);
      } catch (err) {
        console.error('Erreur détaillée:', err);
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des produits');
        setLoading(false);
      }
    };
    
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories/categories');
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des catégories');
        }
        const data = await response.json();
        console.log("Catégories chargées:", data);
        setCategories(data);
      } catch (err) {
        console.error('Erreur lors du chargement des catégories', err);
      }
    };
    
    fetchProducts();
    fetchCategories();
  }, []);

  const handleFavoriteToggle = async (productId: number, favorite: boolean) => {
    try {
      const userData = sessionStorage.getItem('user');
      if (!userData) {
        console.error("Utilisateur non connecté");
        return;
      }

      const user = JSON.parse(userData);
      const userId = user.user_id;
      
      const response = await fetch('/api/products/favorite', {
        method: favorite ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          product_id: productId,
          user_id: userId
        }),
      });

      if (!response.ok) {
        console.error("Échec de la mise à jour des favoris");
      }

      setProducts(prevProducts => 
        prevProducts.map(product => 
          product.product_id === productId 
            ? { ...product, favorite } 
            : product
        )
      );
      
      setFilteredProducts(prevProducts => 
        prevProducts.map(product => 
          product.product_id === productId 
            ? { ...product, favorite } 
            : product
        )
      );
    } catch (error) {
      console.error("Erreur lors de la mise à jour du favori:", error);
    }
  };
  
  useEffect(() => {
    console.log("Recalcul des produits filtrés...");
    console.log("Total produits:", products.length);
    console.log("Catégorie sélectionnée:", selectedCategory);
    console.log("Catégories disponibles:", categories);
    
    let result = [...products];
    
    // Filtre par catégorie - CORRIGÉ : utiliser category_id au lieu de category_name
    if (selectedCategory !== 'all' && selectedCategory !== 'new') {
      const categoryId = Number(selectedCategory);
      console.log(`Filtrage par category_id: ${categoryId}`);
      result = result.filter(product => product.category_id === categoryId);
      console.log(`Produits après filtre catégorie: ${result.length}`);
    }
    
    if (selectedCategory === 'new' || newOnly) {
      console.log("Filtrage des nouveautés");
      result = result.filter(product => product.isNew);
      console.log(`Produits après filtre nouveautés: ${result.length}`);
    }
    
    // Filtre par prix
    result = result.filter(product => 
      product.price >= priceRange[0] && product.price <= priceRange[1]
    );
    console.log(`Produits après filtre prix: ${result.length}`);
    
    // Filtre par recherche - AMÉLIORÉ
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      console.log(`Recherche avec terme: ${term}`);
      result = result.filter(product => {
        const productName = product.product_name ? product.product_name.toLowerCase() : '';
        const description = product.Description ? product.Description.toLowerCase() : '';
        const categoryName = product.category_name ? product.category_name.toLowerCase() : '';
        
        return productName.includes(term) || 
               description.includes(term) || 
               categoryName.includes(term);
      });
      console.log(`Produits après recherche: ${result.length}`);
    }
    
    // Filtre par stock
    if (inStockOnly) {
      console.log("Filtrage produits en stock");
      result = result.filter(product => product.Stock > 0);
      console.log(`Produits après filtre stock: ${result.length}`);
    }
    
    // Tri
    console.log(`Tri par: ${sortOption}`);
    switch (sortOption) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.product_name.localeCompare(b.product_name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.product_name.localeCompare(a.product_name));
        break;
      case 'newest':
        result.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case 'oldest':
        result.sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        break;
      default:
        break;
    }
    
    console.log("Produits filtrés finaux:", result.length);
    setFilteredProducts(result);
  }, [products, selectedCategory, priceRange, sortOption, searchTerm, newOnly, inStockOnly, categories]);
  
  const resetFilters = () => {
    console.log("Réinitialisation des filtres");
    setSelectedCategory('all');
    setPriceRange([0, 1000]);
    setSortOption('newest');
    setSearchTerm('');
    setNewOnly(false);
    setInStockOnly(false);
    setShowNewCategory(false);
  };
  
  const maxPrice = Math.max(...products.map(p => p.price), 1000);
  
  // Fonction pour obtenir le nom de la catégorie sélectionnée
  const getSelectedCategoryName = () => {
    if (selectedCategory === 'all') return 'Toutes les catégories';
    if (selectedCategory === 'new') return 'Nouveautés';
    
    const category = categories.find(cat => cat.category_id === Number(selectedCategory));
    return category ? category.name_category : 'Catégorie inconnue';
  };
  
  // Fonction pour obtenir le nombre de produits par catégorie
  const getCategoryProductCount = (categoryId: string | number) => {
    if (categoryId === 'all') return products.length;
    if (categoryId === 'new') return products.filter(p => p.isNew).length;
    return products.filter(p => p.category_id === Number(categoryId)).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-gray-800 to-gray-900 
                      rounded-2xl border border-gray-700/50 shadow-xl mb-6"
          >
            <FaSpinner className="text-3xl text-indigo-400" />
          </motion.div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-300">Chargement des produits</h3>
            <p className="text-gray-400 text-sm">Préparation de notre collection...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto text-center space-y-4"
          >
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-red-900/30 to-red-800/20 
                          rounded-2xl border border-red-700/30 shadow-xl">
              <FaExclamationCircle className="text-3xl text-red-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-300">Erreur de chargement</h3>
              <p className="text-gray-400 text-sm">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Réessayer
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Header avec recherche et contrôles */}
      <div className="sticky top-0 z-50 bg-gradient-to-r from-gray-800/95 to-gray-900/95 backdrop-blur-xl border-b border-gray-700/50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            {/* Barre de recherche principale */}
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <FiSearch className="h-5 w-5 text-white/80" />
              </div>
              <input
                type="text"
                placeholder="Rechercher des produits par nom, description ou catégorie..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-800/80 border border-gray-700 text-white 
                         placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 
                         focus:border-transparent text-base shadow-lg backdrop-blur-sm transition-all duration-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-700/50 rounded-full transition-colors"
                >
                  <FiX className="h-4 w-4 text-white/70" />
                </button>
              )}
            </div>
            
            {/* Contrôles */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-gray-800/80 border border-gray-700 rounded-xl p-1 backdrop-blur-sm">
                <button
                  className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:text-white'}`}
                  onClick={() => setViewMode('grid')}
                  title="Vue grille"
                >
                  <FiGrid className="h-4 w-4" />
                </button>
                <button
                  className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:text-white'}`}
                  onClick={() => setViewMode('list')}
                  title="Vue liste"
                >
                  <FiList className="h-4 w-4" />
                </button>
              </div>
              
              <button 
                className="flex items-center gap-2 bg-gray-800/80 border border-gray-700 px-4 py-3 rounded-xl 
                         hover:bg-gray-700/80 transition-all hover:border-indigo-500 text-white 
                         backdrop-blur-sm shadow-lg lg:hidden"
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              >
                <FiFilter className="h-4 w-4" />
                <span>Filtres</span>
              </button>
              
              <button 
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 border border-indigo-500/50 
                         px-4 py-3 rounded-xl hover:opacity-90 transition-all text-white shadow-lg"
                onClick={resetFilters}
              >
                <FiRefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Réinitialiser</span>
              </button>
            </div>
          </div>

          {/* Filtres rapides et tri */}
          <div className="mt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`flex-shrink-0 px-4 py-2 rounded-lg transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700/80'
                }`}
              >
                Tous 
              </button>
              
              <button
                onClick={() => setSelectedCategory('new')}
                className={`flex-shrink-0 px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                  selectedCategory === 'new'
                    ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg'
                    : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700/80'
                }`}
              >
                <FaFire className="h-4 w-4" />
                Nouveautés
              </button>
              
              {categories.slice(0, 6).map(category => (
                <button
                  key={category.category_id}
                  onClick={() => setSelectedCategory(category.category_id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg transition-all ${
                    selectedCategory === category.category_id
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                      : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700/80'
                  }`}
                >
                  {category.name_category} 
                </button>
              ))}
            </div>
            
            {/* Tri */}
            <div className="relative">
              <select 
                className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 pl-10 pr-8 py-2 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent 
                         appearance-none text-white text-sm"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="newest" className="bg-gray-800">Trier par: Nouveautés</option>
                <option value="price-asc" className="bg-gray-800">Prix: croissant</option>
                <option value="price-desc" className="bg-gray-800">Prix: décroissant</option>
                <option value="name-asc" className="bg-gray-800">Nom: A-Z</option>
                <option value="name-desc" className="bg-gray-800">Nom: Z-A</option>
              </select>
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FiStar className="h-4 w-4 text-indigo-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filtres mobiles (drawer) */}
        <AnimatePresence>
          {mobileFilterOpen && (
            <>
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
                onClick={() => setMobileFilterOpen(false)}
              />
              
              {/* Drawer */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 20 }}
                className="fixed left-0 top-0 h-full w-80 bg-gray-900 border-r border-gray-700 shadow-2xl z-50 overflow-y-auto lg:hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white">Filtres</h3>
                    <button 
                      onClick={() => setMobileFilterOpen(false)}
                      className="p-2 hover:bg-gray-800 rounded-lg"
                    >
                      <FiX className="h-5 w-5 text-white" />
                    </button>
                  </div>
                  
                  {/* Catégories */}
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-white mb-3">Catégories</h4>
                    <div className="space-y-2">
                      {categories.map(category => (
                        <button
                          key={category.category_id}
                          onClick={() => setSelectedCategory(category.category_id)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            selectedCategory === category.category_id
                              ? 'bg-indigo-600 text-white'
                              : 'text-gray-300 hover:bg-gray-800'
                          }`}
                        >
                          {category.name_category} ({getCategoryProductCount(category.category_id)})
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Prix */}
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-white mb-3">Prix</h4>
                    <div className="px-2">
                      <input
                        type="range"
                        min="0"
                        max={maxPrice}
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="w-full accent-indigo-600"
                      />
                      <input
                        type="range"
                        min="0"
                        max={maxPrice}
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="w-full accent-indigo-600 mt-2"
                      />
                      <div className="flex justify-between mt-2">
                        <span className="text-gray-300">${priceRange[0]}</span>
                        <span className="text-gray-300">${priceRange[1]}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Filtres supplémentaires */}
                  <div className="space-y-4">
                    <label className="flex items-center gap-2 text-white">
                      <input
                        type="checkbox"
                        checked={newOnly}
                        onChange={(e) => setNewOnly(e.target.checked)}
                        className="rounded border-gray-600 bg-gray-800 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Nouveautés seulement</span>
                    </label>
                    
                    <label className="flex items-center gap-2 text-white">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="rounded border-gray-600 bg-gray-800 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>En stock seulement</span>
                    </label>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
        
        <div className="flex gap-8">
          {/* Sidebar des filtres (Desktop) */}
          <div className="hidden lg:block w-1/4">
            <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 sticky top-24">
              {/* Catégories */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiTag className="h-5 w-5 text-indigo-400" />
                  Catégories
                </h3>
                <div className="space-y-2">
                  {categories.map(category => (
                    <button
                      key={category.category_id}
                      onClick={() => setSelectedCategory(category.category_id)}
                      className={`w-full flex justify-between items-center px-3 py-2 rounded-lg transition-all ${
                        selectedCategory === category.category_id
                          ? 'bg-gradient-to-r from-indigo-600/30 to-purple-600/30 border border-indigo-500/50 text-white'
                          : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                      }`}
                    >
                      <span>{category.name_category}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        selectedCategory === category.category_id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-700 text-gray-300'
                      }`}>
                        {getCategoryProductCount(category.category_id)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Prix Range */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiClock className="h-5 w-5 text-indigo-400" />
                  Fourchette de Prix
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max={maxPrice}
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <input
                      type="range"
                      min="0"
                      max={maxPrice}
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">${priceRange[0]}</span>
                    <span className="text-gray-300">${priceRange[1]}</span>
                  </div>
                </div>
              </div>
              
              {/* Autres Filtres */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white mb-4">Autres Filtres</h3>
                
                <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newOnly}
                    onChange={(e) => setNewOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-white font-medium">Nouveautés seulement</span>
                    <p className="text-gray-400 text-sm mt-1">Afficher uniquement les produits récents</p>
                  </div>
                </label>
                
                <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-white font-medium">En stock seulement</span>
                    <p className="text-gray-400 text-sm mt-1">Exclure les produits épuisés</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          {/* Section principale des produits */}
          <div className="w-full lg:w-3/4">
            {/* En-tête de résultats */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">
                    <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                      {getSelectedCategoryName()}
                    </span>
                  </h2>
                  <p className="text-gray-300 mt-2 flex items-center gap-2">
                    <FiCheckCircle className="h-4 w-4 text-green-400" />
                    <span>
                      {filteredProducts.length} {filteredProducts.length === 1 ? 'produit trouvé' : 'produits trouvés'}
                      {selectedCategory !== 'all' && ` sur ${getCategoryProductCount(selectedCategory)}`}
                    </span>
                  </p>
                </div>
                
                {/* Filtres actifs */}
                <div className="flex flex-wrap gap-2">
                  {selectedCategory !== 'all' && (
                    <div className="px-3 py-1 bg-indigo-600/20 border border-indigo-500/50 rounded-lg text-indigo-300 text-sm flex items-center gap-2">
                      <FiTag className="h-3 w-3" />
                      {getSelectedCategoryName()}
                    </div>
                  )}
                  
                  {(priceRange[0] > 0 || priceRange[1] < maxPrice) && (
                    <div className="px-3 py-1 bg-blue-600/20 border border-blue-500/50 rounded-lg text-blue-300 text-sm flex items-center gap-2">
                      <FiClock className="h-3 w-3" />
                      ${priceRange[0]} - ${priceRange[1]}
                    </div>
                  )}
                  
                  {inStockOnly && (
                    <div className="px-3 py-1 bg-green-600/20 border border-green-500/50 rounded-lg text-green-300 text-sm flex items-center gap-2">
                      <FiCheckCircle className="h-3 w-3" />
                      En stock
                    </div>
                  )}
                  
                  {newOnly && (
                    <div className="px-3 py-1 bg-orange-600/20 border border-orange-500/50 rounded-lg text-orange-300 text-sm flex items-center gap-2">
                      <FaFire className="h-3 w-3" />
                      Nouveautés
                    </div>
                  )}
                  
                  {searchTerm && (
                    <div className="px-3 py-1 bg-pink-600/20 border border-pink-500/50 rounded-lg text-pink-300 text-sm flex items-center gap-2">
                      <FiSearch className="h-3 w-3" />
                      &quot;{searchTerm}&quot;
                    </div>
                  )}
                </div>
              </div>
              
              {/* Message spécial pour nouveautés */}
              {selectedCategory === 'new' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-orange-900/30 to-amber-900/30 rounded-2xl p-6 mb-6 border border-orange-500/30"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <FaFire className="h-6 w-6 text-orange-400" />
                    <h3 className="text-xl font-bold text-orange-300">Nouveautés</h3>
                  </div>
                  <p className="text-gray-300">
                    Découvrez nos derniers produits ajoutés. Tous les articles de cette section sont récents et prêts à être explorés.
                  </p>
                </motion.div>
              )}
            </div>
            
            {/* Résultats */}
            {filteredProducts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-700 p-12 text-center shadow-2xl"
              >
                <div className="text-7xl mb-6 text-indigo-400/50">🔍</div>
                <h3 className="text-2xl font-bold mb-4 text-white">Aucun produit trouvé</h3>
                <p className="text-lg text-gray-400 mb-8 max-w-md mx-auto">
                  {searchTerm 
                    ? `Aucun produit ne correspond à "${searchTerm}". Essayez d'autres termes de recherche.`
                    : "Aucun produit ne correspond à vos critères de filtrage."
                  }
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 
                             rounded-xl hover:shadow-2xl transition-all text-lg font-medium flex items-center 
                             gap-3 border border-indigo-500/50"
                    onClick={resetFilters}
                  >
                    <FiRefreshCw className="h-5 w-5" />
                    Réinitialiser les filtres
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gray-700/50 text-gray-300 px-8 py-4 rounded-xl hover:bg-gray-600/50 
                             transition-all text-lg font-medium flex items-center gap-3 border border-gray-600/50"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchTerm('');
                    }}
                  >
                    <FiShoppingBag className="h-5 w-5" />
                    Voir tous les produits
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Grille de produits */}
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {filteredProducts.map((product) => (
                    <div key={product.product_id} className="group relative">
                      <div className="relative overflow-hidden rounded-2xl shadow-2xl border border-gray-700 
                                   bg-gray-800/80 backdrop-blur-sm transition-all duration-300 
                                   group-hover:scale-[1.02] group-hover:border-gray-600 h-full">
                        <ProductCard 
                          product={product} 
                          onFavoriteToggle={handleFavoriteToggle}
                          viewMode={viewMode}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Footer */}
                <div className="mt-12 pt-8 border-t border-gray-700">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-400 text-sm">
                      Affichage {viewMode === 'grid' ? 'en grille' : 'en liste'} • 
                      {filteredProducts.length} produits affichés sur {products.length} total
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={resetFilters}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 
                                 rounded-lg text-gray-300 hover:text-white transition-colors"
                      >
                        <FiRefreshCw className="h-4 w-4" />
                        Réinitialiser
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;