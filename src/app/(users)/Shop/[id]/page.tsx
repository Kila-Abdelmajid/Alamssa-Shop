'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  FiShoppingCart, 
  FiHeart, 
  FiArrowLeft, 
  FiCheck,
  FiTruck,
  FiShield,
  FiPackage,
  FiTag,
  FiStar,
  FiChevronLeft,
  FiChevronRight,
  FiShare2,
  FiRefreshCw,
  FiClock,
  
} from 'react-icons/fi';
import { 
  FaWhatsapp,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaFire,
  FaBolt,
} from 'react-icons/fa';
import { useRouter, useParams } from 'next/navigation';
import { toast, Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  product_id: number;
  product_name: string;
  price: number;
  old_price: number | null;
  image: string | null;
  images: string[];
  isNew: boolean;
  favorite: boolean;
  Description: string;
  category_id: number;
  category_name: string;
  user_id: number;
  created_at: string;
  Stock: number;
  sizes: string[];
}

interface Size {
  size_id: number;
  size: string;
  product_id: number;
}

interface ProductImage {
  image_id: number;
  image_url: string;
  product_id: number;
}

const ProductDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdded, setIsAdded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!id) return;
        
        setLoading(true);
        setError(null);
        
        const productResponse = await fetch(`/api/products/products?id=${id}`);
        
        if (!productResponse.ok) {
          throw new Error(`HTTP error! status: ${productResponse.status}`);
        }
        
        const productData = await productResponse.json();
        
        if (productData && productData.length > 0) {
          const productBase = productData[0];
          
          const imagesResponse = await fetch(`/api/products/images?product_id=${id}`);
          let imagesData: ProductImage[] = [];
          if (imagesResponse.ok) {
            imagesData = await imagesResponse.json();
          }
          
          const sizesResponse = await fetch(`/api/products/sizes?product_id=${id}`);
          let sizesData: Size[] = [];
          if (sizesResponse.ok) {
            sizesData = await sizesResponse.json();
          }
          
          const additionalImages = [
            productBase.image,
            ...imagesData.map(img => img.image_url)
          ].filter(Boolean) as string[];
          
          const sizes = sizesData.map(size => size.size);
          
          setProduct({
            ...productBase,
            images: additionalImages.length > 0 ? additionalImages : [productBase.image || '/placeholder-image.jpg'],
            sizes
          });
          setIsFavorite(productBase.favorite);
        } else {
          throw new Error("Produit non trouvé");
        }
      } catch (err) {
        console.error("Erreur lors du chargement du produit:", err);
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger le produit.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast.error('Veuillez sélectionner une taille');
      return;
    }
    
    const userData = sessionStorage.getItem('user');
    if (!userData) {
      toast.error('Veuillez vous connecter pour ajouter au panier');
      return;
    }

    const user = JSON.parse(userData);
    const userId = user.user_id;
    
    try {
      const cartResponse = await fetch('/api/orders/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId })
      });

      if (!cartResponse.ok) {
        throw new Error('Échec de la récupération/création du panier');
      }

      const cartData = await cartResponse.json();
      const orderId = cartData.order_id;

      const addItemResponse = await fetch('/api/orders/orders_item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: orderId,
          product_id: product.product_id,
          quantity: quantity,
          unit_price: product.price,
          size: selectedSize
        })
      });

      if (!addItemResponse.ok) {
        throw new Error('Échec de l\'ajout au panier');
      }

      setIsAdded(true);
      toast.success(`${quantity} ${product.product_name} ajouté${quantity > 1 ? 's' : ''} au panier`);
      setTimeout(() => setIsAdded(false), 2000);
      
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Une erreur est survenue. Veuillez réessayer.');
    }
  };

  const toggleFavorite = async () => {
    if (!product) return;
    
    const newFavoriteStatus = !isFavorite;
    
    try {
      const userData = sessionStorage.getItem('user');
      if (!userData) {
        toast.error('Veuillez vous connecter pour ajouter aux favoris');
        return;
      }

      const user = JSON.parse(userData);
      const userId = user.user_id;
      
      const response = await fetch('/api/products/favorite', {
        method: newFavoriteStatus ? 'POST' : 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          product_id: product.product_id,
          user_id: userId
        })
      });

      if (!response.ok) {
        throw new Error("Échec de la mise à jour du favori");
      }

      setIsFavorite(newFavoriteStatus);
      toast.success(newFavoriteStatus ? 'Ajouté aux favoris' : 'Retiré des favoris');
      
    } catch (error) {
      console.error("Erreur:", error);
      toast.error('Une erreur est survenue');
    }
  };

  const handleQuantityChange = (value: number) => {
    if (value < 1) return;
    if (product && value > product.Stock) {
      toast.error(`Seulement ${product.Stock} disponible${product.Stock > 1 ? 's' : ''}`);
      return;
    }
    setQuantity(value);
  };

  const nextImage = () => {
    if (product && product.images) {
      setActiveImage((prev) => (prev + 1) % product.images.length);
    }
  };

  const prevImage = () => {
    if (product && product.images) {
      setActiveImage((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const handleShare = () => {
    if (navigator.share && product) {
      navigator.share({
        title: product.product_name,
        text: product.Description,
        url: window.location.href,
      });
    } else {
      setShowShare(!showShare);
    }
  };

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-gray-800 to-gray-900 
                            rounded-2xl border border-gray-700/50">
                <svg className="animate-spin h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <div className="h-8 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg w-64 mx-auto" />
              <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg w-96 mx-auto" />
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8 max-w-lg mx-auto"
          >
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-red-900/30 to-red-800/20 
                          rounded-2xl border border-red-700/30 shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-gray-300">Erreur de chargement</h3>
              <p className="text-gray-400">{error}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/Shop')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                       text-white rounded-xl font-semibold shadow-xl hover:shadow-2xl 
                       transition-all duration-300 border border-indigo-500/30"
            >
              Retour à la boutique
            </motion.button>
          </motion.div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-2xl font-bold text-gray-300 mb-4">Produit non trouvé</h3>
          <button 
            onClick={() => router.push('/Shop')}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                     text-white rounded-xl font-semibold shadow-xl hover:shadow-2xl 
                     transition-all duration-300"
          >
            Retour à la boutique
          </button>
        </div>
      </section>
    );
  }

  const discount = product.old_price 
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;

  const isPremium = product.price > 150;
  const isLimited = product.Stock < 5 && product.Stock > 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };


  return (
    <>
      <Toaster position="top-right" />
      
      <section className="py-10 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        {/* Navigation Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto mb-8"
        >
          <button 
            onClick={() => router.back()}
            className="flex items-center text-gray-300 hover:text-white mb-6 transition-all group"
          >
            <FiArrowLeft className="mr-2 transition-transform group-hover:-translate-x-1" />
            <span className="font-medium">Retour aux produits</span>
          </button>
        </motion.div>

        {/* Product Detail Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="max-w-7xl mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Image Gallery */}
            <div className="space-y-6">
              {/* Main Image Container */}
              <motion.div
                variants={containerVariants}
                className="relative group"
              >
                <div className="relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm 
                              rounded-2xl border border-gray-700/50 shadow-2xl overflow-hidden">
                  {/* Main Image */}
                  <div 
                    className="relative h-[500px] w-full cursor-zoom-in"
                    onClick={() => setIsZoomed(true)}
                  >
                    {product.images && product.images[activeImage] ? (
                      <Image 
                        src={product.images[activeImage]} 
                        alt={product.product_name} 
                        fill
                        className="object-contain p-8 transition-all duration-700 group-hover:scale-105"
                        priority
                      />
                    ) : (
                      <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-full h-full flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🎁</div>
                          <p className="text-gray-400">Image du produit</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  </div>
                  
                  {/* Image Navigation */}
                  <button 
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 bg-gray-800/80 backdrop-blur-sm 
                             rounded-full text-gray-300 hover:text-white hover:bg-gray-700/80 
                             transition-all duration-300 opacity-0 group-hover:opacity-100"
                  >
                    <FiChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 bg-gray-800/80 backdrop-blur-sm 
                             rounded-full text-gray-300 hover:text-white hover:bg-gray-700/80 
                             transition-all duration-300 opacity-0 group-hover:opacity-100"
                  >
                    <FiChevronRight className="w-6 h-6" />
                  </button>
                  
                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                   
                    
                    {product.isNew && !isPremium && (
                      <div className="px-3 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 
                                   text-white text-xs font-bold rounded-lg shadow-xl flex items-center gap-1.5">
                        <FaFire className="text-xs" />
                        <span>NOUVEAU</span>
                      </div>
                    )}
                    
                   
                  </div>
                  
                  {/* Discount Badge */}
                  {discount > 0 && (
                    <div className="absolute top-4 right-4">
                      <div className="relative">
                        <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-pink-500 rounded-full flex flex-col items-center justify-center shadow-2xl">
                          <span className="text-white text-lg font-extrabold">-{discount}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <button 
                      onClick={handleShare}
                      className="p-3 bg-gray-800/80 backdrop-blur-sm rounded-full text-gray-300 
                               hover:text-white hover:bg-gray-700/80 transition-all duration-300"
                    >
                      <FiShare2 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={toggleFavorite}
                      className={`p-3 rounded-full backdrop-blur-sm transition-all duration-300 ${
                        isFavorite 
                          ? 'bg-gradient-to-r from-red-600 to-pink-500 text-white' 
                          : 'bg-gray-800/80 text-gray-300 hover:text-red-500 hover:bg-gray-700/80'
                      }`}
                    >
                      <FiHeart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  
                  {/* Stock Indicator */}
                  <div className="absolute bottom-4 left-4">
                    <div className={`px-3 py-2 rounded-lg backdrop-blur-sm ${
                      product.Stock > 0 
                        ? 'bg-green-600/80 text-white' 
                        : 'bg-red-600/80 text-white'
                    }`}>
                      <div className="flex items-center gap-2">
                        <FiPackage className="w-4 h-4" />
                        <span className="text-xs font-bold">
                          {product.Stock > 0 ? `${product.Stock} en stock` : 'RUPTURE'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
              
              {/* Thumbnails */}
              <div className="flex space-x-4 overflow-x-auto py-2">
                {product.images && product.images.map((img, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveImage(index)}
                    className={`relative h-24 w-24 min-w-[96px] rounded-xl overflow-hidden transition-all duration-300 ${
                      activeImage === index 
                        ? 'ring-2 ring-indigo-500 scale-105 shadow-lg' 
                        : 'ring-1 ring-gray-700 hover:ring-gray-500'
                    }`}
                  >
                    {img ? (
                      <Image 
                        src={img} 
                        alt={`Vue ${index + 1}`} 
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    ) : (
                      <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-full h-full flex items-center justify-center">
                        <span className="text-gray-500 text-sm">Image {index + 1}</span>
                      </div>
                    )}
                    {activeImage === index && (
                      <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/20 to-transparent" />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
            
            {/* Product Details */}
            <motion.div
              variants={containerVariants}
              className="space-y-8"
            >
              {/* Product Header */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center px-3 py-1.5 bg-gradient-to-r from-blue-600/20 to-blue-500/10 rounded-xl border border-blue-500/20">
                      <FiTag className="w-4 h-4 text-blue-400 mr-2" />
                      <span className="text-blue-300 font-semibold">{product.category_name}</span>
                    </div>
                    <div className="flex items-center px-3 py-1.5 bg-gradient-to-r from-gray-700/50 to-gray-800/30 rounded-xl border border-gray-600/30">
                      <FiClock className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-gray-400 text-sm">{new Date(product.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} className="w-5 h-5 text-amber-400 fill-current" />
                    ))}
                    <span className="ml-2 text-gray-400">(4.8/5)</span>
                  </div>
                </div>
                
                <h1 className="text-4xl font-bold text-white">{product.product_name}</h1>
              </div>
              
              {/* Description */}
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold text-gray-300 mb-4">Description</h3>
                <p className="text-gray-400 leading-relaxed text-lg">{product.Description}</p>
              </div>
              
              {/* Price Section */}
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
                <div className="flex items-baseline gap-4">
                  <div className="text-5xl font-bold text-white">${product.price}</div>
                  
                  {product.old_price && product.old_price > 0 && (
                    <>
                      <div className="text-2xl text-gray-400 line-through">${product.old_price}</div>
                      <div className="ml-auto px-4 py-2 bg-gradient-to-r from-red-600 to-pink-500 text-white font-bold rounded-xl shadow-lg">
                        ÉCONOMISEZ ${(product.old_price - product.price)}
                      </div>
                    </>
                  )}
                </div>
               
              </div>
              
              {/* Size Selection */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-300">Sélectionnez la taille</h3>
                    <button className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                      Guide des tailles
                    </button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {product.sizes.map((size) => (
                      <motion.button
                        key={size}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedSize(size)}
                        className={`py-4 rounded-xl font-bold transition-all duration-300 ${
                          selectedSize === size
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg transform scale-105'
                            : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 hover:text-white border border-gray-700'
                        }`}
                      >
                        {size}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Quantity & Stock */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-300">Quantité</h3>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => handleQuantityChange(quantity - 1)}
                      className="w-12 h-12 flex items-center justify-center rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 hover:text-white transition-colors border border-gray-700"
                    >
                      <span className="text-xl">-</span>
                    </button>
                    <div className="w-20 h-12 flex items-center justify-center bg-gray-900/50 border-2 border-indigo-500 rounded-xl">
                      <span className="text-xl font-bold text-white">{quantity}</span>
                    </div>
                    <button 
                      onClick={() => handleQuantityChange(quantity + 1)}
                      className="w-12 h-12 flex items-center justify-center rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 hover:text-white transition-colors border border-gray-700"
                    >
                      <span className="text-xl">+</span>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-300">Disponibilité</h3>
                  <div className={`flex items-center px-4 py-3 rounded-xl ${
                    product.Stock > 0 
                      ? 'bg-green-600/20 text-green-400 border border-green-500/30' 
                      : 'bg-red-600/20 text-red-400 border border-red-500/30'
                  }`}>
                    <FiPackage className="w-5 h-5 mr-3" />
                    <span className="font-semibold">
                      {product.Stock > 0 
                        ? `${product.Stock} unité${product.Stock > 1 ? 's' : ''} disponible${product.Stock > 1 ? 's' : ''}` 
                        : 'Rupture de stock'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Limited Stock Warning */}
              {isLimited && (
                <div className="p-4 bg-gradient-to-r from-amber-600/20 to-orange-500/10 border border-amber-500/30 rounded-xl">
                  <div className="flex items-center gap-2">
                    <FaBolt className="w-5 h-5 text-amber-400" />
                    <span className="text-amber-300 font-bold">
                      Plus que {product.Stock} disponible(s) - Commandez vite!
                    </span>
                  </div>
                </div>
              )}
              
              {/* Add to Cart Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                disabled={product.Stock === 0}
                className={`w-full py-5 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
                  isAdded 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl' 
                    : product.Stock === 0
                      ? 'bg-gray-800/50 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                }`}
              >
                {isAdded ? (
                  <>
                    <FiCheck className="w-6 h-6" />
                    <span>AJOUTÉ AU PANIER</span>
                  </>
                ) : product.Stock === 0 ? (
                  <>
                    <FiPackage className="w-6 h-6" />
                    <span>RUPTURE DE STOCK</span>
                  </>
                ) : (
                  <>
                    <FiShoppingCart className="w-6 h-6" />
                    <span>AJOUTER AU PANIER </span>
                  </>
                )}
              </motion.button>
              
              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-700/50">
                <div className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                  <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                    <FiTruck className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-300">Livraison Gratuite</h4>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                  <div className="p-2 bg-green-600/20 rounded-lg border border-green-500/30">
                    <FiShield className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-300">Paiement Sécurisé</h4>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                  <div className="p-2 bg-purple-600/20 rounded-lg border border-purple-500/30">
                    <FiRefreshCw className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-300">Retours Faciles</h4>
                  </div>
                </div>
              </div>
              
              {/* Share Section */}
              <div className="border-t border-gray-700/50 pt-6">
                <h3 className="text-xl font-semibold text-gray-300 mb-4">Partager ce produit</h3>
                <div className="flex space-x-3">
                  <button className="p-3 bg-green-600/20 text-green-400 rounded-xl hover:bg-green-600/30 transition-colors border border-green-500/30">
                    <FaWhatsapp className="w-6 h-6" />
                  </button>
                  <button className="p-3 bg-blue-600/20 text-blue-400 rounded-xl hover:bg-blue-600/30 transition-colors border border-blue-500/30">
                    <FaFacebook className="w-6 h-6" />
                  </button>
                  <button className="p-3 bg-sky-600/20 text-sky-400 rounded-xl hover:bg-sky-600/30 transition-colors border border-sky-500/30">
                    <FaTwitter className="w-6 h-6" />
                  </button>
                  <button className="p-3 bg-pink-600/20 text-pink-400 rounded-xl hover:bg-pink-600/30 transition-colors border border-pink-500/30">
                    <FaInstagram className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
         
        </motion.div>
      </section>

      {/* Zoom Modal */}
      <AnimatePresence>
        {isZoomed && product.images && product.images[activeImage] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-4"
            onClick={() => setIsZoomed(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsZoomed(false)}
                className="absolute -top-12 right-0 z-10 p-3 text-white hover:text-gray-200 hover:bg-white/10 rounded-full transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700/50 shadow-2xl overflow-hidden p-2">
                <Image
                  src={product.images[activeImage]}
                  alt={product.product_name}
                  width={1000}
                  height={1000}
                  className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductDetailPage;