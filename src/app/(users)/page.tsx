// src/app/page.tsx
'use client'

import HeroSection from '@/components/HeroSection/HeroSection';
import CategoriesClothes from '@/components/CategorieClothes/CategorieClothes';
import ProductSection from '@/components/ProductsSection/ProductSection';
import React from 'react';

export default function HomePage() {
  return (
    <>
      <main className='min-h-screen'>
        <HeroSection />
        <CategoriesClothes />
        <ProductSection />
      </main>
    </>
  );
}