// src/components/ProductSection/ProductSection.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ProductCard from '@/components/ProductsSection/ProductCard'
import {
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight,
  FaFilter,
  FaShoppingBag,
  FaChartLine,
} from 'react-icons/fa'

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

const ProductSection = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isChangingPage, setIsChangingPage] = useState(false)
  const productsPerPage = 8

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/products/products')

        if (!response.ok) {
          throw new Error(`Erreur HTTP! statut: ${response.status}`)
        }

        const data = await response.json()

        let productsData: Product[] = []

        if (Array.isArray(data)) {
          productsData = data
        } else if (data && Array.isArray(data.products)) {
          productsData = data.products
        } else if (data && Array.isArray(data.data)) {
          productsData = data.data
        } else {
          throw new Error('Format de données invalide')
        }

        setProducts(productsData)
        setError(null)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error('Erreur lors du chargement des produits:', err)
        setError(
          err.message ||
            'Impossible de charger les produits. Veuillez réessayer.',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Calcul des produits à afficher
  const indexOfLastProduct = currentPage * productsPerPage
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage
  const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct,
  )
  const totalPages = Math.ceil(products.length / productsPerPage)

  const handleFavoriteToggle = (productId: number, favorite: boolean) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.product_id === productId ? { ...product, favorite } : product,
      ),
    )
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setIsChangingPage(true)
      setCurrentPage(currentPage + 1)
      setTimeout(() => setIsChangingPage(false), 300)
    }
  }

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setIsChangingPage(true)
      setCurrentPage(currentPage - 1)
      setTimeout(() => setIsChangingPage(false), 300)
    }
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setIsChangingPage(true)
      setCurrentPage(page)
      setTimeout(() => setIsChangingPage(false), 300)
    }
  }

  // Fonction pour générer les numéros de page
  const getPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= maxVisiblePages; i++) {
          pages.push(i)
        }
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - maxVisiblePages + 1; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i)
        }
      }
    }

    return pages
  }

  if (loading) {
    return (
      <section className='py-20 px-4 bg-gradient-to-b from-white via-gray-50 to-white'>
        <div className='max-w-7xl mx-auto'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='text-center space-y-8'
          >
            {/* Skeleton Header */}
            <div className='space-y-4'>
              <div className='inline-flex items-center justify-center p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl'>
                <FaShoppingBag className='text-2xl text-blue-500' />
              </div>
              <div className='h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-64 mx-auto' />
              <div className='h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-96 mx-auto' />
            </div>

            {/* Skeleton Grid */}
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8'>
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className='bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden'
                >
                  <div className='animate-pulse'>
                    <div className='bg-gradient-to-br from-gray-200 to-gray-300 h-64' />
                    <div className='p-6'>
                      <div className='h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-3/4 mb-4' />
                      <div className='h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-1/2 mb-4' />
                      <div className='flex justify-between items-center'>
                        <div className='h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-24' />
                        <div className='h-10 w-10 rounded-full bg-gradient-to-r from-gray-200 to-gray-300' />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className='py-20 px-4 bg-gradient-to-b from-white via-gray-50 to-white'>
        <div className='max-w-7xl mx-auto'>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className='text-center space-y-8 max-w-lg mx-auto'
          >
            <div className='inline-flex items-center justify-center p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-2xl'>
              <FaExclamationCircle className='text-3xl text-red-500' />
            </div>
            <div className='space-y-2'>
              <h3 className='text-2xl font-bold text-gray-800'>
                Erreur de chargement
              </h3>
              <p className='text-gray-600'>{error}</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.reload()}
              className='px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300'
            >
              Réessayer
            </motion.button>
          </motion.div>
        </div>
      </section>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 100,
        damping: 15,
      },
    },
  }

  return (
    <section className='py-20 px-4 bg-gradient-to-b from-white via-gray-50 to-white'>
     

      <div className='max-w-7xl mx-auto relative'>
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className='text-center mb-16'
        >
          {/* Main Icon */}
          <motion.div
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className='inline-flex items-center justify-center p-4 mb-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-2xl'
          >
            <FaShoppingBag className='text-2xl text-white' />
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='text-4xl md:text-5xl font-bold mb-4 relative'
          >
            <span className='bg-black bg-clip-text text-transparent'>
              Collection de Produits Exclusifs
            </span>

            <motion.span
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1, delay: 0.5 }}
              className='absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transform translate-y-3 rounded-full'
            />
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className='mt-4 text-gray-600 max-w-2xl mx-auto text-lg leading-relaxed'
          >
            Découvrez notre sélection exclusive de produits haut de gamme,
            conçus pour sublimer votre quotidien avec élégance et performance.
          </motion.p>
        </motion.div>

        {/* Products Grid */}
        <AnimatePresence mode='wait'>
          {currentProducts.length === 0 ? (
            <motion.div
              key='empty'
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className='max-w-lg mx-auto'
            >
              <div className='relative p-12 bg-white rounded-3xl border border-gray-200 shadow-xl text-center space-y-8'>
                <div className='absolute -inset-8 bg-gradient-to-r from-blue-50 to-purple-50 blur-3xl' />

                <div className='relative'>
                  <div className='inline-flex items-center justify-center p-6 mb-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 shadow-lg'>
                    <FaFilter className='h-16 w-16 text-gray-400' />
                  </div>
                  <h3 className='text-2xl font-bold text-gray-800 mb-3'>
                    Aucun produit disponible
                  </h3>
                  <p className='text-gray-600'>
                    Notre collection est actuellement en cours de mise à jour.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`page-${currentPage}`}
              variants={containerVariants}
              initial={!isChangingPage ? 'hidden' : false}
              animate='show'
              exit={{ opacity: 0 }}
              className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8'
            >
              {currentProducts.map((product, index) => (
                <motion.div
                  key={`${product.product_id}-${currentPage}`}
                  variants={cardVariants}
                  custom={index}
                >
                  <ProductCard
                    product={product}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className='mt-16 bg-white rounded-2xl border border-gray-200 shadow-xl p-6'
          >
            <div className='flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0'>
              {/* Page Info */}
              <div className='flex items-center space-x-4'>
                <div className='p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl'>
                  <FaChartLine className='h-5 w-5 text-blue-600' />
                </div>
                <div>
                  <p className='text-gray-600 text-sm font-medium'>Affichage</p>
                  <p className='text-gray-800 font-bold text-lg'>
                    Page {currentPage} sur {totalPages}
                  </p>
                </div>
              </div>

              {/* Pagination Controls */}
              <div className='flex items-center space-x-4'>
                {/* Previous Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    currentPage === 1
                      ? 'bg-gray-100 cursor-not-allowed text-gray-400'
                      : 'bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 hover:border-blue-300 text-blue-700 hover:text-blue-800'
                  }`}
                >
                  <FaChevronLeft className='h-4 w-4' />
                  <span>Précédent</span>
                </motion.button>

                {/* Page Numbers */}
                <div className='flex items-center space-x-2'>
                  {getPageNumbers().map((pageNum) => (
                    <motion.button
                      key={pageNum}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => goToPage(pageNum)}
                      className={`w-12 h-12 flex items-center justify-center rounded-xl font-bold transition-all duration-300 ${
                        currentPage === pageNum
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      {pageNum}
                    </motion.button>
                  ))}
                </div>

                {/* Next Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    currentPage === totalPages
                      ? 'bg-gray-100 cursor-not-allowed text-gray-400'
                      : 'bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 hover:border-blue-300 text-blue-700 hover:text-blue-800'
                  }`}
                >
                  <span>Suivant</span>
                  <FaChevronRight className='h-4 w-4' />
                </motion.button>
              </div>

              {/* Results Info */}
              <div className='text-center md:text-right'>
                <p className='text-sm text-gray-600 font-medium'>
                  Produits affichés
                </p>
                <p className='text-xl font-bold text-gray-800'>
                  {indexOfFirstProduct + 1} -{' '}
                  {Math.min(indexOfLastProduct, products.length)}
                  <span className='text-gray-600 font-normal'>
                    {' '}
                    sur {products.length}
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}

export default ProductSection
