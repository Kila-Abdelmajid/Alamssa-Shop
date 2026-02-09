// src/components/ProductCard.tsx
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  FiShoppingCart,
  FiCheck,
  FiHeart,
  FiInfo,
  FiZoomIn,
  FiTag,
  FiPackage,
  FiStar,
  FiClock,
  FiShare2,
  FiTrendingUp,
} from 'react-icons/fi'
import { FaFire, FaShoppingBag } from 'react-icons/fa'

interface Product {
  product_id: number
  product_name: string
  price: number
  old_price: number | null
  image: string | null
  isNew: boolean
  favorite: boolean
  Description: string
  category_id: number
  category_name: string
  user_id: number
  created_at: string
  Stock: number
}
// Dans votre ProductCard.tsx, ajoutez :
interface ProductCardProps {
  product: Product;
  onFavoriteToggle: (productId: number, favorite: boolean) => void;
  viewMode?: 'grid' | 'list'; // Ajoutez cette ligne
}



const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onFavoriteToggle,
}) => {
  const [isAdded, setIsAdded] = useState(false)
  const [isFavorite, setIsFavorite] = useState(product.favorite)
  const [showZoom, setShowZoom] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [showShare, setShowShare] = useState(false)

  useEffect(() => {
    setIsFavorite(product.favorite)
  }, [product.favorite])

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation()

    const userData = sessionStorage.getItem('user')
    if (!userData) {
      alert('Veuillez vous connecter pour ajouter au panier.')
      return
    }

    const user = JSON.parse(userData)
    const userId = user.user_id

    try {
      const cartResponse = await fetch('/api/orders/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      })

      if (!cartResponse.ok) {
        throw new Error('Échec de la récupération/création du panier')
      }

      const cartData = await cartResponse.json()
      const orderId = cartData.order_id

      const addItemResponse = await fetch('/api/orders/orders_item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: orderId,
          product_id: product.product_id,
          quantity: 1,
          unit_price: product.price,
        }),
      })

      if (!addItemResponse.ok) {
        throw new Error("Échec de l'ajout au panier")
      }

      setIsAdded(true)
      setTimeout(() => setIsAdded(false), 2000)
    } catch (error) {
      console.error('Erreur:', error)
      alert('Une erreur est survenue. Veuillez réessayer.')
    }
  }

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const newFavoriteStatus = !isFavorite

    try {
      const userData = sessionStorage.getItem('user')
      if (!userData) {
        alert('Veuillez vous connecter pour ajouter aux favoris.')
        return
      }

      const user = JSON.parse(userData)
      const userId = user.user_id

      const response = await fetch('/api/products/favorite', {
        method: newFavoriteStatus ? 'POST' : 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: product.product_id,
          user_id: userId,
        }),
      })

      if (!response.ok) {
        throw new Error('Échec de la mise à jour du favori')
      }

      setIsFavorite(newFavoriteStatus)
      if (onFavoriteToggle) {
        onFavoriteToggle(product.product_id, newFavoriteStatus)
      }
    } catch (error) {
      console.error('Erreur:', error)
      setIsFavorite(!newFavoriteStatus)
    }
  }

  const discount = product.old_price
    ? Math.round(
        ((product.old_price - product.price) / product.old_price) * 100,
      )
    : 0

  // Fonction pour partager
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.product_name,
        text: product.Description,
        url: `${window.location.origin}/Shop/${product.product_id}`,
      })
    } else {
      setShowShare(!showShare)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -8, transition: { duration: 0.2 } }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className='group relative bg-white rounded-2xl shadow-xl hover:shadow-2xl 
                  transition-all duration-300 overflow-hidden border border-gray-100
                  transform-gpu'
      >
        {/* Header avec badges */}
        <div className='relative'>
          {/* Zone image principale */}
          <div className='relative h-72 w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100'>
            {product.image && !imageError ? (
              <>
                <Image
                  src={product.image}
                  alt={product.product_name}
                  fill
                  className={`object-cover transition-all duration-700 ${
                    isHovered ? 'scale-110' : 'scale-100'
                  }`}
                  sizes='(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw'
                  priority={false}
                  onError={() => setImageError(true)}
                />

                {/* Overlay gradient */}
                <div
                  className={`absolute inset-0 transition-all duration-500 ${
                    isHovered
                      ? 'bg-gradient-to-t from-black/30 via-black/10 to-transparent'
                      : 'bg-gradient-to-t from-black/10 via-transparent to-transparent'
                  }`}
                />
              </>
            ) : (
              <div className='w-full h-full flex flex-col items-center justify-center p-4'>
                <FaShoppingBag className='text-4xl text-gray-300 mb-2' />
                <p className='text-gray-400 text-sm text-center'>
                  Image non disponible
                </p>
              </div>
            )}

            {/* Badges Top Left */}
            <div className='absolute top-4 left-4 flex flex-col gap-2 z-10'>
              {product.isNew && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className='px-3 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 
                           text-white text-xs font-bold rounded-lg shadow-xl flex items-center gap-1.5'
                >
                  <FaFire className='text-xs' />
                  <span>NOUVEAU</span>
                </motion.div>
              )}
            </div>

            {/* Actions Overlay */}
            <div className='absolute bottom-4 left-4 right-4 flex justify-between items-center z-10'>
              {/* Stock Indicator */}
              <div
                className={`px-3 py-2 rounded-lg backdrop-blur-sm ${
                  product.Stock > 0
                    ? 'bg-green-500/90 text-white'
                    : 'bg-red-500/90 text-white'
                }`}
              >
                <div className='flex items-center gap-2'>
                  <FiPackage className='w-3 h-3' />
                  <span className='text-xs font-bold'>
                    {product.Stock > 0
                      ? `${product.Stock} en stock`
                      : 'RUPTURE'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className='flex gap-2'>
                {/* Zoom Button */}
                <motion.button
                  whileHover={{ scale: 1.25, rotateZ: 8, y: -3 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={() => setShowZoom(true)}
                  className='p-3 bg-white/95 backdrop-blur-sm rounded-lg text-gray-700 
                           hover:text-blue-600 hover:bg-white shadow-lg hover:shadow-2xl transition-all duration-300'
                  aria-label='Zoom'
                >
                  <FiZoomIn className='w-5 h-5' />
                </motion.button>

                {/* Share Button */}
                <motion.button
                  whileHover={{ scale: 1.25, rotateZ: -8, y: -3 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={handleShare}
                  className='p-3 bg-white/95 backdrop-blur-sm rounded-lg text-gray-700 
                           hover:text-purple-600 hover:bg-white shadow-lg hover:shadow-2xl transition-all duration-300'
                  aria-label='Partager'
                >
                  <FiShare2 className='w-5 h-5' />
                </motion.button>

                {/* Favorite Button */}
                <motion.button
                  whileHover={{ scale: 1.25, rotateZ: 8, y: -3 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={toggleFavorite}
                  className={`p-3 rounded-lg backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-300 ${
                    isFavorite
                      ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600'
                      : 'bg-white/95 text-gray-700 hover:text-red-500 hover:bg-white'
                  }`}
                  aria-label='Favori'
                >
                  <FiHeart
                    className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`}
                  />
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Content */}
        <div className='p-5'>
          {/* Category & Time */}
          <div className='flex items-center justify-between mb-3'>
            <div className='flex items-center gap-2'>
              <div className='p-1.5 bg-blue-50 rounded-lg'>
                <FiTag className='w-3.5 h-3.5 text-blue-500' />
              </div>
              <span className='text-xs font-semibold text-blue-600 uppercase tracking-wide'>
                {product.category_name}
              </span>
            </div>

            <div className='flex items-center gap-1.5 text-gray-500'>
              <FiClock className='w-3.5 h-3.5' />
              <span className='text-xs font-medium'>
                Ajouté: {new Date(product.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Product Name */}
          <h3 className='font-bold text-xl text-gray-900 mb-3 group-hover:text-blue-700 transition-colors line-clamp-1'>
            {product.product_name}
          </h3>

          {/* Description */}
          <p className='text-gray-600 text-sm mb-4 line-clamp-2 min-h-[40px] leading-relaxed'>
            {product.Description}
          </p>

          {/* Rating & Stats */}
          <div className='flex items-center justify-between mb-5'>
            <div className='flex items-center gap-1'>
              {[...Array(5)].map((_, i) => (
                <FiStar
                  key={i}
                  className='w-4 h-4 text-amber-400 fill-current'
                />
              ))}
              <span className='text-xs text-gray-600 ml-2 font-medium'>
                4.8 (128)
              </span>
            </div>

            {product.Stock < 5 && product.Stock > 0 && (
              <div className='flex items-center gap-1.5 text-amber-600'>
                <FiTrendingUp className='w-3.5 h-3.5' />
                <span className='text-xs font-bold'>Bientôt épuisé!</span>
              </div>
            )}
          </div>

          {/* Price Section */}
          <div className='mb-6'>
            <div className='flex items-baseline gap-3 mb-2'>
              <span className='font-bold text-2xl text-gray-900'>
                ${product.price}
              </span>

              {product.old_price && product.old_price > 0 && (
                <>
                  <span className='text-gray-400 line-through text-lg'>
                    ${product.old_price}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex gap-3'>
            {/* Add to Cart Button */}
            <motion.button
              whileHover={{ scale: 1.1, y: -4 }}
              whileTap={{ scale: 0.88 }}
              onClick={handleAddToCart}
              disabled={product.Stock === 0}
              className={`flex-1 py-3.5 px-4 rounded-xl font-semibold transition-all duration-300 
                       flex items-center justify-center gap-3 ${
                         isAdded
                           ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg hover:shadow-2xl'
                           : product.Stock === 0
                             ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                             : 'bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-800 hover:to-purple-800 text-white shadow-lg hover:shadow-2xl'
                       }`}
            >
              {isAdded ? (
                <>
                  <FiCheck className='w-5 h-5 animate-pulse' />
                  <span className='font-bold'>AJOUTÉ</span>
                </>
              ) : product.Stock === 0 ? (
                <>
                  <FiPackage className='w-5 h-5' />
                  <span>RUPTURE</span>
                </>
              ) : (
                <>
                  <FiShoppingCart className='w-5 h-5' />
                  <span>PANIER</span>
                </>
              )}
            </motion.button>

            {/* Details Button */}
            <Link href={`/Shop/${product.product_id}`} className='flex-1'>
              <motion.div
                whileHover={{ scale: 1.1, y: -4 }}
                whileTap={{ scale: 0.88 }}
                className='w-full py-3.5 px-4 rounded-xl font-semibold transition-all duration-300 
                         flex items-center justify-center gap-3 
                         bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 
                         shadow-lg hover:shadow-2xl text-gray-800 hover:text-gray-900 border border-gray-200'
              >
                <FiInfo className='w-5 h-5' />
                <span className='font-bold'>DÉTAILS</span>
              </motion.div>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Zoom Modal */}
      {showZoom && product.image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl'
          onClick={() => setShowZoom(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className='relative max-w-6xl w-full'
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.1, rotate: 90 }}
              onClick={() => setShowZoom(false)}
              className='absolute -top-12 right-0 z-10 p-3 text-white hover:text-gray-200 
                       hover:bg-white/10 rounded-full transition-colors'
              aria-label='Fermer'
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                className='h-8 w-8'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M6 18L18 6M6 6l12 12'
                />
              </svg>
            </motion.button>

            {/* Zoomed Content */}
            <div className='bg-white rounded-2xl shadow-2xl overflow-hidden'>
              <div className='grid md:grid-cols-2 gap-0'>
                {/* Image Section */}
                <div className='relative h-96 md:h-auto bg-gray-50'>
                  <Image
                    src={product.image}
                    alt={product.product_name}
                    fill
                    className='object-contain p-8'
                  />
                </div>

                {/* Info Section */}
                <div className='p-8'>
                  <div className='mb-4'>
                    <span className='px-3 py-1 bg-blue-100 text-blue-600 text-xs font-bold rounded-full'>
                      {product.category_name}
                    </span>
                  </div>

                  <h2 className='text-2xl font-bold text-gray-900 mb-4'>
                    {product.product_name}
                  </h2>
                  <p className='text-gray-600 mb-6 leading-relaxed'>
                    {product.Description}
                  </p>

                  <div className='space-y-4 mb-8'>
                    <div className='flex items-center gap-4'>
                      <div className='text-3xl font-bold text-gray-900'>
                        ${product.price}
                      </div>
                      {product.old_price && (
                        <div className='text-lg text-gray-400 line-through'>
                          ${product.old_price}
                        </div>
                      )}
                      {discount > 0 && (
                        <div className='px-3 py-1 bg-red-100 text-red-600 font-bold rounded-full'>
                          -{discount}%
                        </div>
                      )}
                    </div>

                    <div className='flex items-center gap-4 text-sm text-gray-500'>
                      <div className='flex items-center gap-1'>
                        <FiPackage className='w-4 h-4' />
                        <span>{product.Stock} en stock</span>
                      </div>
                      <div className='flex items-center gap-1'>
                        <FiStar className='w-4 h-4 text-amber-400' />
                        <span>4.8/5 (128 avis)</span>
                      </div>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <button
                      onClick={handleAddToCart}
                      className='flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 
                               text-white font-bold rounded-lg hover:opacity-90 transition-opacity'
                    >
                      Ajouter au panier
                    </button>
                    <Link
                      href={`/Shop/${product.product_id}`}
                      className='flex-1'
                    >
                      <button
                        className='w-full py-3 bg-gray-100 text-gray-800 font-bold 
                               rounded-lg hover:bg-gray-200 transition-colors'
                      >
                        Voir détails complets
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  )
}

export default ProductCard
