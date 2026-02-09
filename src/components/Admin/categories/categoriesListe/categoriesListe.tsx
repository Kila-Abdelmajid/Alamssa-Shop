'use client';
import { useState, useEffect } from 'react';
import SideBar from '../../SideBar';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';

interface Category {
    category_id: number;
    name_category: string;
    image_category: string;
}


export default function CategoriesListe() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/categories/categories');
            if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error('Invalid data format');
            setCategories(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch categories');
        } finally {
            setLoading(false);
        }
    }
    const handleDelete = async (id: number) => {
    if (!confirm('Confirm delete?')) return
    try {
      const res = await fetch('/api/categories/categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category_id: id }),
      })
      if (!res.ok) throw new Error('Delete failed');
      fetchCategories();
    } catch (e) {
      console.error(e)
      alert('Failed to delete category');
    }
  }


    return (
        <div className='flex h-screen bg-gray-50 overflow-hidden'>
            <SideBar />
            
            <main className='flex-1 p-8 ml-56 overflow-auto'>
                <div className='max-w-6xl mx-auto'>
                    {/* Header Section */}
                    <div className='flex justify-between items-center mb-8'>
                        <h1 className='text-2xl font-bold text-gray-800'>Categories Management</h1>
                        <button onClick={() => (window.location.href = '/Admin/Categories/addCategorie')}
                         className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2'>
                            <FiPlus className='w-5 h-5' />
                            Add Category
                        </button>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className='flex justify-center items-center h-64'>
                            <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500'></div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className='bg-red-100 text-red-700 p-4 rounded-lg mb-6'>
                            Error: {error}
                        </div>
                    )}

                    {/* Table Section */}
                    {!loading && !error && (
                        <div className='bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200'>
                            <table className='w-full'>
                                <thead className='bg-gray-50'>
                                    <tr>
                                        <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>Image</th>
                                        <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>Category Name</th>
                                        <th className='px-6 py-4 text-center text-sm font-semibold text-gray-700'>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className='divide-y divide-gray-200'>
                                    {categories.map((category) => (
                                        <tr key={category.category_id} className='hover:bg-gray-50 transition-colors'>
                                            <td className='px-6 py-4'>
                                                <img 
                                                    src={category.image_category} 
                                                    alt={category.name_category}
                                                    className='w-12 h-12 rounded-lg object-cover border border-gray-200'
                                                />
                                            </td>
                                            <td className='px-6 py-4 text-gray-800 font-medium'>{category.name_category}</td>
                                            <td className='px-6 py-4'>
                                                <div className='flex justify-center gap-4'>
                                                    <button className='text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-full hover:bg-blue-50'
                                                      onClick={() => (window.location.href = `/Admin/Categories/updateCategorie`)}>
                                                        <FiEdit className='w-5 h-5' />
                                                    </button>
                                                    <button className='text-red-600 hover:text-red-800 transition-colors p-2 rounded-full hover:bg-red-50'
                                                      onClick={() =>{ 
                                                              handleDelete(category.category_id)
                                                            }}>
                                                        <FiTrash2 className='w-5 h-5' />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}