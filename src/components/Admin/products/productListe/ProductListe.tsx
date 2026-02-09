'use client'
import { useState, useEffect } from 'react'
import SideBar from '../../SideBar'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'

interface Product {
  product_id: number
  product_name: string
  price: number
  old_price: number | null
  image: string
  isNew: boolean
  Favorite: boolean
  Description: string
  Stock: number
  category_name: string
  user_name: string
  sizes: string[] // Ajout des tailles
  additional_images: string[] // Ajout des images supplémentaires
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products/products')
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      
      const data = await res.json()
      if (!Array.isArray(data)) {
        throw new Error('Invalid data format received from API')
      }
      
      // Transforme les données pour inclure les tailles et images supplémentaires
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transformedProducts = await Promise.all(data.map(async (product: any) => {
        // Récupère les tailles
        const sizesRes = await fetch(`/api/products/sizes?product_id=${product.product_id}`)
        const sizesData = await sizesRes.json()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sizes = Array.isArray(sizesData) ? sizesData.map((s: any) => s.size) : []
        
        // Récupère les images supplémentaires
        const imagesRes = await fetch(`/api/products/images?product_id=${product.product_id}`)
        const imagesData = await imagesRes.json()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const additional_images = Array.isArray(imagesData) ? imagesData.map((img: any) => img.image_url) : []
        
        return {
          ...product,
          sizes,
          additional_images
        }
      }))
      
      setProducts(transformedProducts)
      setError(null)
    } catch (e) {
      console.error('Fetch error:', e)
      setError(e instanceof Error ? e.message : 'Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      const res = await fetch('/api/products/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: id }),
      })
      
      if (!res.ok) throw new Error('Delete failed')
      fetchProducts()
      alert('Product deleted successfully!')
    } catch (e) {
      console.error('Delete error:', e)
      alert(`Delete failed: ${e instanceof Error ? e.message : 'Unknown error'}`)
    }
  }

  // Fonction pour afficher la première image
  const getFirstImage = (product: Product) => {
    if (product.image) return product.image
    if (product.additional_images?.length > 0) return product.additional_images[0]
    return '/placeholder-image.jpg' // Image par défaut
  }

  return (
    <div className='flex h-screen bg-gray-50 overflow-hidden'>
      <SideBar />
      
      <main className='flex-1 p-8 ml-56 overflow-auto'>
        <div className='max-w-6xl mx-auto'>
          {/* Header Section */}
          <div className='flex justify-between items-center mb-8'>
            <h1 className='text-2xl font-bold text-gray-800'>Product Management</h1>
            <button
              onClick={() => window.location.href = '/Admin/Products/AddProduct'}
              className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2'
            >
              <FiPlus className='w-5 h-5' />
              Add Product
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
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead className='bg-gray-50'>
                    <tr>
                      {['Image', 'Name', 'Price', 'Status', 'Sizes', 'Stock', 'Category', 'Actions'].map((header) => (
                        <th 
                          key={header} 
                          className='px-6 py-4 text-left text-sm font-semibold text-gray-700'
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className='divide-y divide-gray-200'>
                    {products.map((p) => (
                      <tr key={p.product_id} className='hover:bg-gray-50 transition-colors'>
                        {/* Image */}
                        <td className='px-6 py-4'>
                          <img
                            src={getFirstImage(p)}
                            alt={p.product_name}
                            className='w-16 h-16 rounded-lg object-cover border border-gray-200'
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder-image.jpg'
                            }}
                          />
                        </td>

                        {/* Name */}
                        <td className='px-6 py-4'>
                          <div className='flex flex-col'>
                            <span className='font-medium text-gray-800'>{p.product_name}</span>
                            <span className='text-sm text-gray-600 line-clamp-2'>
                              {p.Description || 'No description available'}
                            </span>
                          </div>
                        </td>

                        {/* Price */}
                        <td className='px-6 py-4'>
                          <div className='flex flex-col'>
                            <span className='text-green-600 font-semibold'>
                              €{p.price}
                            </span>
                            {p.old_price && p.old_price > 0 && (
                              <span className='text-gray-400 line-through text-sm'>
                                €{p.old_price}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className='px-6 py-4'>
                          <div className='flex flex-col gap-1'>
                            {p.isNew && (
                              <span className='px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 w-fit'>
                                New
                              </span>
                            )}
                           
                          </div>
                        </td>

                        {/* Sizes */}
                        <td className='px-6 py-4'>
                          <div className='flex flex-wrap gap-1'>
                            {p.sizes.map((size, index) => (
                              <span 
                                key={index} 
                                className='px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full'
                              >
                                {size}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Stock */}
                        <td className='px-6 py-4'>
                          <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                            p.Stock > 10 
                              ? 'text-green-800 bg-green-100' 
                              : p.Stock > 0 
                                ? 'text-yellow-800 bg-yellow-100' 
                                : 'text-red-800 bg-red-100'
                          }`}>
                            {p.Stock} in stock
                          </span>
                        </td>

                        {/* Category */}
                        <td className='px-6 py-4 text-sm text-gray-700'>
                          {p.category_name || 'Uncategorized'}
                        </td>

                        {/* Actions */}
                        <td className='px-6 py-4'>
                          <div className='flex justify-center gap-4'>
                            <button
                              onClick={() => window.location.href = `/Admin/Products/EditProduct/${p.product_id}`}
                              className='text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-full hover:bg-blue-50'
                              title='Edit product'
                            >
                              <FiEdit className='w-5 h-5' />
                            </button>
                            <button
                              onClick={() => handleDelete(p.product_id)}
                              className='text-red-600 hover:text-red-800 transition-colors p-2 rounded-full hover:bg-red-50'
                              title='Delete product'
                            >
                              <FiTrash2 className='w-5 h-5' />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Empty state */}
              {products.length === 0 && !loading && (
                <div className='text-center py-12'>
                  <div className='text-gray-500 mb-4'>No products found</div>
                  <button
                    onClick={() => window.location.href = '/Admin/Products/AddProduct'}
                    className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition'
                  >
                    Add Your First Product
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}