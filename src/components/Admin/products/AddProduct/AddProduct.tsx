'use client';

import { useState, useRef, FormEvent, useEffect } from "react";
import { ArrowLeft } from "lucide-react";

interface Category {
  category_id: string;
  name_category: string;
}

export default function AddProduct() {
  const [preview, setPreview] = useState<string | null>(null);
  const [additionalPreviews, setAdditionalPreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes] = useState<string[]>(['S', 'M', 'L', 'XL', 'XXL']);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [isNew, setIsNew] = useState(true);
  
  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const additionalFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories/categories');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    
    fetchCategories();
  }, []);

  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const newPreviews: string[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      
      reader.onload = (e) => {
        newPreviews.push(e.target?.result as string);
        if (newPreviews.length === files.length) {
          setAdditionalPreviews(prev => [...prev, ...newPreviews]);
        }
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAdditionalImage = (index: number) => {
    setAdditionalPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSizeSelection = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) 
        ? prev.filter(s => s !== size) 
        : [...prev, size]
    );
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    
    // Append selected sizes
    selectedSizes.forEach(size => {
      formData.append('sizes', size);
    });
    
    // Append isNew status
    formData.append('isNew', isNew.toString());
    
    try {
      const response = await fetch('/api/products/products', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Submission error');
      }

      form.reset();
      setPreview(null);
      setAdditionalPreviews([]);
      setSelectedSizes([]);
      setIsNew(true);
      
      alert('Product created successfully!');
    } catch (error) {
      console.error('Full error:', error);
      alert(`Error creating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl bg-white mx-auto p-6 rounded-lg shadow-md">
      <button
        onClick={handleGoBack}
        className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to list
      </button>

      <h1 className="text-3xl font-bold mb-8 text-gray-800">Add New Product</h1>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Product Name *
              </label>
              <input
                type="text"
                name="product_name"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter product name"
              />
            </div>
            
            {/* Price */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Price (€) *
              </label>
              <input
                type="number"
                name="price"
                required
                min="0"
                step="0.01"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>
            
            {/* Old Price */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Old Price (€)
              </label>
              <input
                type="number"
                name="old_price"
                min="0"
                step="0.01"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>
            
            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Category *
              </label>
              <select
                name="category_id"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Category</option>
                {categories.map(category => (
                  <option key={category.category_id} value={category.category_id}>
                    {category.name_category}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Available Sizes */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Available Sizes *
              </label>
              <div className="flex flex-wrap gap-3">
                {sizes.map(size => (
                  <div key={size} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`size-${size}`}
                      checked={selectedSizes.includes(size)}
                      onChange={() => handleSizeSelection(size)}
                      className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`size-${size}`} className="ml-2 text-gray-700">
                      {size}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            {/* New Product */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isNew"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="isNew" className="ml-2 text-gray-700 font-medium">
                New Product
              </label>
            </div>
          </div>
          
          {/* Right Column */}
          <div className="space-y-6">
            {/* Main Image */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Main Image *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                {preview ? (
                  <div className="relative">
                    <img 
                      src={preview} 
                      alt="Preview" 
                      className="max-h-52 mx-auto mb-4 rounded-lg object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(null);
                        if (mainFileInputRef.current) mainFileInputRef.current.value = '';
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-500 py-8">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="font-medium">Click to upload image</p>
                    <p className="text-xs mt-2">PNG, JPG (max 5MB)</p>
                  </div>
                )}
                <input
                  type="file"
                  name="main_image"
                  ref={mainFileInputRef}
                  accept="image/*"
                  onChange={handleMainImageChange}
                  className="hidden"
                  id="mainFileInput"
                  required
                />
                <label
                  htmlFor="mainFileInput"
                  className="cursor-pointer inline-block mt-3 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                >
                  Choose file
                </label>
              </div>
            </div>
            
            {/* Additional Images */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Additional Images
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                {additionalPreviews.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {additionalPreviews.map((src, index) => (
                      <div key={index} className="relative">
                        <img 
                          src={src} 
                          alt={`Additional preview ${index}`} 
                          className="h-24 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveAdditionalImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 py-8">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <p className="font-medium">Click to upload additional images</p>
                    <p className="text-xs mt-2">PNG, JPG (max 5MB each)</p>
                  </div>
                )}
                <input
                  type="file"
                  name="additional_images"
                  ref={additionalFileInputRef}
                  accept="image/*"
                  onChange={handleAdditionalImagesChange}
                  className="hidden"
                  id="additionalFileInput"
                  multiple
                />
                <label
                  htmlFor="additionalFileInput"
                  className="cursor-pointer inline-block mt-3 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Choose files
                </label>
              </div>
            </div>
          </div>
        </div>
        
        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Description *
          </label>
          <textarea
            name="description"
            required
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter product description..."
          ></textarea>
        </div>
        
        {/* Stock */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Stock *
          </label>
          <input
            type="number"
            name="stock"
            required
            min="0"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter stock quantity"
          />
        </div>
        
        {/* Submit Button */}
        <div className="pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={isLoading || selectedSizes.length === 0}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              isLoading || selectedSizes.length === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Add Product'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}