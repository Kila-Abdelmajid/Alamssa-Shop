// SideBar.tsx
'use client';
import React from 'react';
import Link from 'next/link';
import { 
  FiUsers, 
  FiBox, 
  FiShoppingCart, 
  FiMessageCircle, 
  FiLogOut,
} from 'react-icons/fi';
import { usePathname } from 'next/navigation';

const SideBar: React.FC = () => {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;
 const handleLogout = () => {
    sessionStorage.removeItem('user');
    window.location.href = '/';
  };
  return (
    <div className="h-screen w-56 bg-white shadow-xl fixed top-0 left-0 flex flex-col border-r border-gray-200">
      {/* Logo Section */}
      <div className="px-6 py-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Admin Dashboard</h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        <Link 
          href="/Admin/Users" 
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition 
            ${isActive('/Admin/Users') ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
        >
          <FiUsers className="w-5 h-5" />
          <span className="text-sm font-medium">Users</span>
        </Link>

        <Link 
          href="/Admin/Products" 
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition 
            ${isActive('/Admin/Products') ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
        >
          <FiBox className="w-5 h-5" />
          <span className="text-sm font-medium">Products</span>
        </Link>

        <Link 
          href="/Admin/Categories" 
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition 
            ${isActive('/Admin/Categories') ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
        >
          <FiBox className="w-5 h-5" />
          <span className="text-sm font-medium">Categories</span>
        </Link>

        <Link 
          href="/Admin/Orders" 
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition 
            ${isActive('/Admin/Orders') ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
        >
          <FiShoppingCart className="w-5 h-5" />
          <span className="text-sm font-medium">Orders</span>
        </Link>

        <Link 
          href="/Admin/Messages" 
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition 
            ${isActive('/Admin/Messages') ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
        >
          <FiMessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">Messages</span>
        </Link>
      </nav>

      {/* Bottom Section */}
      <div className="px-3 py-6 border-t border-gray-200 space-y-4">
       
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition"
        >
          <FiLogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default SideBar;