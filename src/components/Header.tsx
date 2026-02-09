// components/Header.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  HomeIcon, 
  ShoppingBagIcon, 
  ChatBubbleLeftRightIcon,
  HeartIcon,
  UserIcon,
  ShoppingCartIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import AuthModal from '@/components/Account/AuthModal';
import UserProfile from '@/components/Account/UserProfile';

export default function Header() {
  const [showSignUp, setShowSignUp] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('');

  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Shop', href: '/Shop', icon: ShoppingBagIcon },
    { name: 'Contact Us', href: '/Contact', icon: ChatBubbleLeftRightIcon },
  ];

  // Vérifier si l'utilisateur est connecté au montage
  useEffect(() => {
    const user = sessionStorage.getItem('user');
    setIsLoggedIn(!!user);
    
    // Définir le lien actif basé sur l'URL
    const path = window.location.pathname;
    const active = navigation.find(item => item.href === path)?.name || '';
    setActiveLink(active);
  }, []);

  // Gérer la connexion réussie
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setShowSignUp(false);
  };

  // Gérer la déconnexion
  const handleLogout = () => {
    sessionStorage.removeItem('user');
    setIsLoggedIn(false);
  };

  return (
    <>
      <header className="bg-gradient-to-b from-gray-900 to-gray-800 border-b border-gray-700 sticky top-0 z-50 shadow-2xl">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Logo et nom */}
            <div className="flex items-center space-x-3">
              <Link 
                href="/" 
                className="flex items-center space-x-3 group relative"
                onClick={() => setActiveLink('Home')}
              >
                {/* Effet de glow autour du logo */}
                <div className="relative">
                  <div className="absolute -inset-3 bg-gradient-to-r from-white/20 via-white/10 to-white/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative group-hover:scale-105 transition-all duration-300 group-hover:rotate-3">
                    <div className="absolute -inset-2 bg-gradient-to-r from-white/10 to-white/5 rounded-lg blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-2 border border-white/20 shadow-lg group-hover:border-white/40 transition-all duration-300">
                      <img src="/logo.png" alt="Alamssa-Shop Logo" className="h-8 w-8 md:h-10 md:w-10 transition-all duration-300 group-hover:brightness-125" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl md:text-2xl font-bold text-white tracking-tight group-hover:tracking-wider transition-all duration-300">
                    AlamssaShop
                  </span>
                  <span className="text-[10px] md:text-xs text-gray-400 font-medium group-hover:text-gray-300 transition-colors duration-300">Premium Fashion</span>
                </div>
              </Link>
            </div>

            {/* Navigation Links - Desktop - Centré */}
            <div className="hidden md:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2">
              {/* Premier groupe avec bordure */}
              <div className="flex items-center space-x-0 bg-gray-800/40 backdrop-blur-lg rounded-2xl p-1.5 border-2 border-white shadow-lg shadow-black/20 relative overflow-hidden">
                {/* Effet de lumière */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setActiveLink(item.name)}
                    className={`flex items-center space-x-2.5 px-5 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden z-10 ${
                      activeLink === item.name 
                        ? 'bg-gradient-to-r from-white/15 to-white/10 text-white shadow-inner' 
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {/* Effet de hover background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    
                    <item.icon className={`h-5 w-5 transition-all duration-300 relative z-10 ${
                      activeLink === item.name 
                        ? 'text-white scale-110' 
                        : 'group-hover:text-white group-hover:scale-110'
                    }`} />
                    <span className={`font-medium transition-all duration-300 relative z-10 ${
                      activeLink === item.name 
                        ? 'text-white font-semibold tracking-wide' 
                        : 'group-hover:font-semibold'
                    }`}>
                      {item.name}
                    </span>
                    
                    {/* Indicateur actif */}
                    {activeLink === item.name && (
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-white to-white/50 rounded-full"></div>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Deuxième groupe sans bordure fixe, uniquement hover - Aligné à droite */}
            <div className="flex items-center space-x-3 md:space-x-4">
              {/* Favorites Icon - Desktop seulement */}
              <Link 
                href="/Favorites" 
                className="hidden md:block relative group p-3 rounded-xl transition-all duration-500 hover:border-2 hover:border-white/50 hover:shadow-lg hover:shadow-pink-500/20"
                aria-label="Favorite products"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <HeartIcon className="h-6 w-6 text-white group-hover:scale-125 group-hover:text-pink-300 transition-all duration-300 relative z-10" />
              </Link>

              {/* Account Section - Desktop seulement */}
              {isLoggedIn ? (
                <div className="hidden md:flex items-center">
                  <UserProfile onLogout={handleLogout} />
                </div>
              ) : (
                <button 
                  onClick={() => setShowSignUp(true)}
                  className="hidden md:block relative group p-3 rounded-xl transition-all duration-500 hover:border-2 hover:border-white/50 hover:shadow-lg hover:shadow-purple-500/20"
                  aria-label="User account"
                >
                  <UserIcon className="h-6 w-6 text-white group-hover:scale-125 group-hover:text-purple-300 transition-all duration-300 relative z-10" />
                </button>
              )}
              
              {/* Cart Icon - Desktop seulement */}
              <Link 
                href="/Carte" 
                className="hidden md:block relative group p-3 rounded-xl transition-all duration-500 hover:border-2 hover:border-white/50 hover:shadow-lg hover:shadow-blue-500/20"
                aria-label="Shopping cart"
              >
                <ShoppingCartIcon className="h-6 w-6 text-white group-hover:scale-125 group-hover:text-blue-300 transition-all duration-300 relative z-10" />
              </Link>

              {/* Mobile Icons & Menu Button */}
              <div className="flex md:hidden items-center space-x-3">
                {/* Cart Icon - Mobile */}
                <Link 
                  href="/Carte" 
                  className="relative p-2.5 rounded-lg transition-all duration-300 hover:bg-white/5 group"
                  aria-label="Shopping cart"
                >
                  <ShoppingCartIcon className="h-5 w-5 text-white group-hover:scale-110 transition-transform duration-300" />
                  <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-pulse group-hover:scale-150 transition-all duration-300"></div>
                </Link>

                {/* Menu Button */}
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="relative p-2.5 rounded-lg border border-white/10 hover:border-white/30 transition-all duration-300 group overflow-hidden"
                  aria-label="Toggle menu"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  {isMenuOpen ? (
                    <XMarkIcon className="h-5 w-5 text-white relative z-10 group-hover:rotate-90 transition-transform duration-300" />
                  ) : (
                    <Bars3Icon className="h-5 w-5 text-white relative z-10 group-hover:rotate-180 transition-transform duration-300" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden fixed inset-0 z-40">
            {/* Overlay avec animation */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/80 backdrop-blur-md animate-fade-in"
              onClick={() => setIsMenuOpen(false)}
            />
            
            {/* Menu Panel avec animation glissante */}
            <div className="absolute top-0 right-0 h-full w-full max-w-sm bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-2xl animate-slide-in-right border-l border-white/20">
              <div className="h-full flex flex-col">
                {/* Menu Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/10 bg-gradient-to-r from-gray-800/50 to-transparent">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-2 border border-white/20 shadow-lg">
                      <img src="/logo.png" alt="Alamssa-Shop Logo" className="h-8 w-8" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-white">AlamssaShop</span>
                      <div className="text-xs text-gray-400">Premium Fashion</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-xl transition-all duration-300 group"
                  >
                    <XMarkIcon className="h-5 w-5 text-white group-hover:rotate-90 transition-transform duration-300" />
                  </button>
                </div>

                {/* Menu Content */}
                <div className="flex-1 overflow-y-auto p-5">
                  {/* Navigation avec bordure */}
                  <div className="space-y-2 mb-8">
                    <div className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 px-3">
                      Navigation
                    </div>
                    <div className="bg-gray-800/40 backdrop-blur-lg rounded-2xl p-2.5 border border-white/20 space-y-2 shadow-inner">
                      {navigation.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => {
                            setIsMenuOpen(false);
                            setActiveLink(item.name);
                          }}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                            activeLink === item.name 
                              ? 'bg-white/10 text-white shadow-inner' 
                              : 'text-gray-300 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center space-x-3 relative z-10">
                            <item.icon className={`h-5 w-5 ${activeLink === item.name ? 'text-white scale-110' : 'group-hover:scale-110'} transition-transform duration-300`} />
                            <span className={`font-medium ${activeLink === item.name ? 'font-semibold' : 'group-hover:font-semibold'} transition-all duration-300`}>
                              {item.name}
                            </span>
                          </div>
                          <ChevronRightIcon className="h-4 w-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                          
                          {/* Effet de hover background */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-2 mb-8">
                    <div className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 px-3">
                      Quick Actions
                    </div>
                    
                    <Link
                      href="/Favorites"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-3.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300 group relative overflow-hidden"
                    >
                      <div className="flex items-center space-x-3 relative z-10">
                        <HeartIcon className="h-5 w-5 group-hover:text-pink-300 group-hover:scale-110 transition-all duration-300" />
                        <span className="font-medium group-hover:font-semibold transition-all duration-300">Favorites</span>
                      </div>
                      <div className="w-2 h-2 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full animate-pulse group-hover:scale-150 transition-all duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </Link>
                    
                    <Link
                      href="/Carte"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-3.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300 group relative overflow-hidden"
                    >
                      <div className="flex items-center space-x-3 relative z-10">
                        <ShoppingCartIcon className="h-5 w-5 group-hover:text-blue-300 group-hover:scale-110 transition-all duration-300" />
                        <span className="font-medium group-hover:font-semibold transition-all duration-300">Cart</span>
                      </div>
                      <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-pulse group-hover:scale-150 transition-all duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </Link>
                    
                    {!isLoggedIn && (
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setShowSignUp(true);
                        }}
                        className="flex items-center justify-between w-full px-4 py-3.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300 group relative overflow-hidden"
                      >
                        <div className="flex items-center space-x-3 relative z-10">
                          <UserIcon className="h-5 w-5 group-hover:text-purple-300 group-hover:scale-110 transition-all duration-300" />
                          <span className="font-medium group-hover:font-semibold transition-all duration-300">Account</span>
                        </div>
                        <ChevronRightIcon className="h-4 w-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                      </button>
                    )}
                  </div>

                  {/* User Info */}
                  {isLoggedIn && (
                    <div className="mt-8 p-4 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-sm">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg">
                          <UserIcon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <div className="text-white font-medium">User Account</div>
                          <div className="text-xs text-gray-400">Premium Member</div>
                        </div>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full py-2.5 text-sm rounded-xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300 group relative overflow-hidden"
                      >
                        <span className="relative z-10">Sign Out</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      {showSignUp && (
        <AuthModal 
          onClose={() => setShowSignUp(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </>
  );
}