// app/Categories/[id]/page.tsx
'use client'
import ProductCard from '@/components/ProductsSection/ProductCard';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { FiLoader, FiPackage } from 'react-icons/fi';

interface Product {
  product_id: number;
  product_name: string;
  price: number;
  old_price: number | null;
  image: string | null;
  isNew: boolean;
  favorite: boolean;
  Description: string;
  category_id: number;
  category_name: string;
  user_id: number;
  created_at: string;
  Stock: number;
}

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params?.id ? parseInt(params.id as string) : null;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');
  
  useEffect(() => {
    const fetchProducts = async () => {
      if (!categoryId) return;
      
      try {
        setLoading(true);
        const response = await fetch(`/api/categories/productByCategorie?id=${categoryId}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur de chargement des produits');
        }
        
        const data = await response.json();
        setProducts(data.products);
        setCategoryName(data.categoryName);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <FiLoader className="animate-spin mx-auto w-12 h-12 text-blue-500" />
        <p className="mt-4 text-gray-600">Chargement des produits...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-red-500">
        <p>Erreur : {error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold capitalize">{categoryName || `Catégorie #${categoryId}`}</h1>
        <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-indigo-600 mt-2 rounded-full"></div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl max-w-md mx-auto">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <FiPackage className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-gray-600 text-lg">
              Aucun produit trouvé dans cette catégorie
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}