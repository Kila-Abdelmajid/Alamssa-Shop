// components/CategoriesClothes.tsx
'use client'
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaChevronRight, FaSpinner, FaTags, FaExclamationCircle } from 'react-icons/fa';

interface Category {
  category_id: number;
  name_category: string;
  image_category: string;
}

export default function CategorieClothes() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories/categories');
        if (!response.ok) throw new Error('Erreur de chargement');
        const data = await response.json();
        setCategories(data); // Prendre seulement 4 catégories
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-gray-800 to-gray-900 
                        rounded-2xl border border-gray-700/50 shadow-xl"
            >
              <FaSpinner className="text-3xl text-indigo-400" />
            </motion.div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-300">Chargement des catégories</h3>
              <p className="text-gray-400 text-sm">Préparation de nos collections exclusives...</p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto">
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
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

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

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 },
  };

  const shimmerVariants = {
    hidden: { x: "-100%" },
    show: { 
      x: "200%",
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "linear"as const,
      }
    }
  };

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Effet de particules en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* En-tête avec animation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 relative"
        >
          <div className="inline-flex items-center justify-center p-3 mb-6 bg-gradient-to-br from-gray-800 to-gray-900 
                        rounded-2xl border border-gray-700/50 shadow-xl">
            <FaTags className="text-2xl text-indigo-400" />
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-4 relative">
            <span className="bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              Nos Catégories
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
            Explorez nos collections exclusives soigneusement organisées par style et occasion
          </motion.p>
        </motion.div>
        
        {/* Grille des catégories */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {categories.map((category, index) => (
            <motion.div
              key={category.category_id}
              variants={cardVariants}
              onMouseEnter={() => setHoveredCard(category.category_id)}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative group"
            >
              {/* Effet de lumière derrière la carte */}
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-purple-500/10 to-pink-500/20 
                            rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Carte principale */}
              <Link
                href={`/Shop`}
                className="relative block overflow-hidden rounded-2xl shadow-2xl border border-gray-700/50 
                         bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm
                         transition-all duration-500 group-hover:scale-[1.02] group-hover:border-gray-600/70
                         h-full"
              >
                {/* Effet de brillance au survol */}
                <div className="absolute inset-0 overflow-hidden">
                  <motion.div
                    variants={shimmerVariants}
                    initial="hidden"
                    animate={hoveredCard === category.category_id ? "show" : "hidden"}
                    className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent 
                              skew-x-12"
                  />
                </div>
                
                {/* Conteneur d'image */}
                <div className="aspect-square relative">
                  <Image
                    src={category.image_category}
                    alt={category.name_category}
                    fill
                    className="object-cover transition-all duration-700 group-hover:scale-110"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  
                  {/* Overlay de dégradé */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent 
                                flex items-end p-6 transition-all duration-500 group-hover:from-black/80">
                    <div className="w-full">
                      {/* Badge de numéro */}
                      <div className="absolute top-4 right-4">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: index * 0.1 + 0.5 }}
                          className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 
                                    rounded-full flex items-center justify-center border border-indigo-500/50"
                        >
                          <span className="text-white text-xs font-bold">{index + 1}</span>
                        </motion.div>
                      </div>
                      
                      {/* Nom de la catégorie */}
                      <motion.h3
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 + 0.3 }}
                        className="text-white text-xl md:text-2xl font-bold tracking-wide mb-2 
                                 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent"
                      >
                        {category.name_category}
                      </motion.h3>
                      
                      {/* Bouton d'exploration */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + 0.4 }}
                        className="flex items-center space-x-2 text-sm text-gray-300 group-hover:text-white 
                                 transition-colors duration-300"
                      >
                        <span className="font-medium">Explorer</span>
                        <motion.div
                          animate={hoveredCard === category.category_id ? { x: 5 } : { x: 0 }}
                          transition={{ type: "spring", stiffness: 400, damping: 15 }}
                          className="flex items-center"
                        >
                          <FaChevronRight className="text-xs" />
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Bouton "Voir toutes les catégories" */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-12 md:mt-16"
        >
          <Link 
            href="/Shop" 
            className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                     text-white font-semibold rounded-full hover:shadow-2xl transition-all duration-300 
                     shadow-xl border border-indigo-500/30 group relative overflow-hidden"
          >
            {/* Effet de brillance */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <span className="relative z-10">Voir toutes les catégories</span>
            <motion.div
              whileHover={{ x: 5 }}
              className="relative z-10"
            >
              <FaChevronRight />
            </motion.div>
            
            {/* Effet de particules */}
            <div className="absolute inset-0 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute top-0 left-1/4 w-1 h-1 bg-white/30 rounded-full animate-ping" />
              <div className="absolute bottom-0 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-ping" />
            </div>
          </Link>
          
          {/* Statistiques sous le bouton */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-8 flex justify-center space-x-6 text-sm text-gray-400"
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <span>{categories.length}+ Collections</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
              <span>Styles Exclusifs</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}