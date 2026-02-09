// components/Footer.tsx
'use client'
import { motion } from 'framer-motion'
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
} from 'react-icons/fa'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const footerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  const socialLinks = [
    {
      icon: FaWhatsapp,
      href: 'https://wa.me/212657972560',
      color: 'from-green-500 to-emerald-600',
      label: 'WhatsApp',
    },
    {
      icon: FaFacebookF,
      href: 'https://www.facebook.com/share/14UUyv2HXGQ/',
      color: 'from-blue-600 to-blue-700',
      label: 'Facebook',
    },
    {
      icon: FaInstagram,
      href: 'https://www.instagram.com/kila_abdelmajid?igsh=bnFoeGF5MzBzZ3ls',
      color: 'from-pink-500 to-rose-600',
      label: 'Instagram',
    },
  ]

  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/Shop' },
    { name: 'Favorites', href: '/Favorites' },
    { name: 'Contact', href: '/Contact' },
  ]

  return (
    <footer className='relative w-full bg-gradient-to-br from-slate-950 via-gray-950 to-black pt-20 pb-12 px-4 overflow-hidden border-t border-white/10'>
      {/* Background Effects - Enhanced */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-40 left-0 w-96 h-96 bg-gradient-to-br from-indigo-900/20 to-transparent rounded-full blur-3xl animate-pulse' />
        <div className='absolute -bottom-40 right-0 w-96 h-96 bg-gradient-to-bl from-blue-900/20 to-transparent rounded-full blur-3xl animate-pulse' />
        <div className='absolute top-1/2 left-1/4 w-72 h-72 bg-gradient-to-r from-purple-900/15 to-transparent rounded-full blur-3xl' />
      </div>

      <div className='max-w-7xl mx-auto relative z-10'>
        <motion.div
          variants={footerVariants}
          initial='hidden'
          whileInView='show'
          viewport={{ once: true }}
          className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12'
        >
          {/* Logo et description */}
          <motion.div variants={itemVariants} className='space-y-6'>
            <div className='flex items-center space-x-3'>
              <div className='relative group'>
                <div className='absolute -inset-3 bg-gradient-to-r from-white/20 via-white/10 to-white/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>
                <div className='relative group-hover:scale-105 transition-all duration-300 group-hover:rotate-3'>
                  <div className='absolute -inset-2 bg-gradient-to-r from-white/10 to-white/5 rounded-lg blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
                  <div className='relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-2 border border-white/20 shadow-lg group-hover:border-white/40 transition-all duration-300'>
                    <img
                      src='/logo.png'
                      alt='Alamssa-Shop Logo'
                      className='h-8 w-8 md:h-10 md:w-10 transition-all duration-300 group-hover:brightness-125'
                    />
                  </div>
                </div>
              </div>
              <span
                className='text-2xl font-bold bg-gradient-to-r from-white to-gray-100 
                         bg-clip-text text-transparent'
              >
                Alamssa-Shop
              </span>
            </div>
            <p className='text-white leading-relaxed'>
              Découvrez l&apos;élégance marocaine à travers nos collections
              exclusives de vêtements traditionnels et modernes.
            </p>
          </motion.div>

          {/* Liens rapides */}
          <motion.div variants={itemVariants} className='space-y-6'>
            <h3
              className='text-xl font-bold bg-gradient-to-r from-white to-gray-100 
                       bg-clip-text text-transparent'
            >
              Navigation
            </h3>
            <ul className='space-y-3'>
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <motion.a
                    whileHover={{ x: 5 }}
                    href={link.href}
                    className='flex items-center space-x-3 text-white hover:text-blue-300 
                           transition-all duration-300 group'
                  >
                    <div
                      className='w-1.5 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 
                                rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                    />
                    <span>{link.name}</span>
                  </motion.a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={itemVariants} className='space-y-6'>
            <h3
              className='text-xl font-bold bg-gradient-to-r from-white to-gray-100 
                       bg-clip-text text-transparent'
            >
              Contactez-nous
            </h3>
            <ul className='space-y-4'>
              <li className='flex items-center space-x-3 text-white'>
                <div
                  className='p-2 bg-gradient-to-br from-cyan-900/40 to-cyan-800/30 
                            rounded-lg border border-cyan-600/40'
                >
                  <FaEnvelope className='text-cyan-300' />
                </div>
                <div>
                  <p className='text-sm text-gray-300'>Email</p>
                  <p className='text-white font-medium'>
                    AlamssaContact@gmail.com
                  </p>
                </div>
              </li>
              <li className='flex items-center space-x-3 text-white'>
                <div
                  className='p-2 bg-gradient-to-br from-blue-900/40 to-blue-800/30 
                            rounded-lg border border-blue-600/40'
                >
                  <FaPhone className='text-blue-300' />
                </div>
                <div>
                  <p className='text-sm text-gray-300'>Téléphone</p>
                  <p className='text-white font-medium'>+212 657972560</p>
                </div>
              </li>
              <li className='flex items-center space-x-3 text-white'>
                <div
                  className='p-2 bg-gradient-to-br from-pink-900/40 to-pink-800/30 
                            rounded-lg border border-pink-600/40'
                >
                  <FaMapMarkerAlt className='text-pink-300' />
                </div>
                <div>
                  <p className='text-sm text-gray-300'>Adresse</p>
                  <p className='text-white font-medium'>Essaouira, Maroc</p>
                </div>
              </li>
            </ul>
          </motion.div>

          {/* Réseaux sociaux */}
          <motion.div variants={itemVariants} className='space-y-6'>
            <h3
              className='text-xl font-bold bg-gradient-to-r from-white to-gray-100 
                       bg-clip-text text-transparent'
            >
              Suivez-nous
            </h3>
            <div className='space-y-4'>
              <p className='text-white/80 text-sm'>
                Restez connecté avec nous pour découvrir nos dernières collections et offres exclusives.
              </p>
              <div className='flex space-x-3'>
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-4 bg-gradient-to-br ${social.color} 
                            rounded-xl hover:shadow-xl transition-all duration-300 
                            border border-white/30 shadow-lg`}
                    aria-label={social.label}
                    title={social.label}
                  >
                    <social.icon className='h-5 w-5 text-white' />
                  </motion.a>
                ))}
              </div>
              <p className='text-white/60 text-xs pt-2'>
                Contactez-nous directement sur WhatsApp pour toute question
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Ligne de séparation */}
        <div className='my-8'>
          <div className='h-px bg-gradient-to-r from-transparent via-white/20 to-transparent' />
        </div>

        {/* Copyright */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className='text-center space-y-4'
        >
          <p className='text-white/80'>
            &copy; {currentYear} Alamssa-Shop. Tous droits réservés.
          </p>

          <p className='text-white/60 text-sm'>
            Developpé par Kila Abdelmajid
          </p>
        </motion.div>
      </div>
    </footer>
  )
}