// components/HeroSection.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaShoppingBag, FaArrowRight } from 'react-icons/fa';
import { MdAutoAwesome } from 'react-icons/md';

export default function HeroSection() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setIsLoaded(true);
    
    const handleScroll = () => {
      const scroll = window.scrollY;
      const maxScroll = 500;
      const progress = Math.min(scroll / maxScroll, 1);
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleShopClick = () => {
    window.location.href = '/Shop';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const textVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut" as const
      }
    }
  };

  const buttonVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: {
        delay: 0.5,
        type: "spring" as const,
        stiffness: 200,
        damping: 15
      }
    },
    hover: {
      scale: 1.05,
      boxShadow: "0 20px 40px rgba(219, 39, 119, 0.3)",
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 17
      }
    },
    tap: { scale: 0.95 }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Overlay sombre pour la vidéo */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 " />
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="w-full h-full object-cover object-center"
          poster="/fashion/hero-poster.jpg"
        >
          <source src="/video.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Effets de particules */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Paillettes animées */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50]
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              delay: i * 0.5,
              repeat: Infinity,
              repeatDelay: Math.random() * 5
            }}
            className="absolute"
            
          >
            <MdAutoAwesome className={`text-${['pink', 'purple', 'indigo'][i % 3]}-400/30 w-4 h-4`} />
          </motion.div>
        ))}
        
        {/* Cercles flottants */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`circle-${i}`}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.random() * 20 - 10, 0]
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className={`absolute rounded-full bg-gradient-to-r from-${['indigo', 'purple', 'pink'][i % 3]}-500/10 
                       to-transparent blur-xl`}
           
          />
        ))}
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 h-screen flex items-center justify-center px-4">
        <motion.div
          initial="hidden"
          animate={isLoaded ? "visible" : "hidden"}
          variants={containerVariants}
          className="max-w-6xl mx-auto text-center"
        >
        

          {/* Titre principal */}
          <motion.h1 
            variants={textVariants}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6"
          >
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 
                           bg-clip-text text-transparent leading-tight">
              Exprimez
            </span>
            <br />
            <span className="bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 
                           bg-clip-text text-transparent leading-tight">
              Votre Style Unique
            </span>
          </motion.h1>
          
          {/* Sous-titre */}
          <motion.p 
            variants={textVariants}
            className="text-xl md:text-2xl lg:text-3xl text-gray-300 font-light 
                     max-w-2xl mx-auto leading-relaxed mb-12"
          >
            Découvrez une mode premium soigneusement conçue pour chaque personnalité et occasion
          </motion.p>

          {/* Bouton CTA */}
          <motion.button
            variants={buttonVariants}
            initial="hidden"
            animate="visible"
            whileHover="hover"
            whileTap="tap"
            onClick={handleShopClick}
            className="relative group"
          >
            {/* Effet de lumière derrière */}
            <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/20 via-purple-500/20 
                          to-indigo-500/20 blur-xl opacity-0 group-hover:opacity-100 
                          transition-opacity duration-500" />
            
            {/* Bouton principal */}
            <div className="relative flex items-center space-x-4 px-10 py-5 
                         bg-gradient-to-r from-pink-600/90 to-purple-600/90 
                         text-white rounded-2xl font-semibold text-lg shadow-2xl 
                         border border-pink-500/30 overflow-hidden">
              {/* Effet de brillance */}
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 
                            opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Contenu du bouton */}
              <FaShoppingBag className="relative z-10" />
              <span className="relative z-10">Découvrir la Collection</span>
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="relative z-10"
              >
                <FaArrowRight className="w-5 h-5" />
              </motion.div>
            </div>
          </motion.button>

         
        </motion.div>
      </div>

      {/* Indicateur de défilement */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="flex flex-col items-center space-y-2">
         
          <div className="w-8 h-14 rounded-3xl border border-gray-600/50 
                        flex items-start justify-center p-1.5 
                        bg-gradient-to-b from-gray-800/50 to-gray-900/50 
                        backdrop-blur-sm">
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Barre de progression du scroll */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: scrollProgress }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                  origin-left z-50"
      />
    </section>
  );
}