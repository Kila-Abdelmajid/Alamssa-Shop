// AddCategorie.tsx
'use client'
import { useState, useRef, FormEvent } from "react";
import { ArrowLeft } from "lucide-react";

export default function AddCategorie() {
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    
    try {
      const response = await fetch('/api/categories/categories', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Submission error');

      (e.target as HTMLFormElement).reset();
      setPreview(null);
      alert('Category created successfully!');
    } catch (error) {
      console.error(error);
      alert('Error creating category');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl  bg-white mx-auto p-4">
      <button
        onClick={handleGoBack}
        className="mb-6 flex items-center gap-1 text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to list
      </button>

      <h1 className="text-2xl font-bold mb-6">Add New Category</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">
            Category Name *
          </label>
          <input
            type="text"
            name="name_category"
            required
            className="w-full p-2 border rounded"
            placeholder="Category name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Category Image *
          </label>
          <div className="border-2 border-dashed rounded-lg p-4 text-center">
            {preview ? (
              <img 
                src={preview} 
                alt="Preview" 
                className="max-h-48 mx-auto mb-4 rounded"
              />
            ) : (
              <div className="text-gray-500">
                <p>Click to upload image</p>
                <p className="text-xs mt-2">PNG, JPG (max 5MB)</p>
              </div>
            )}
            <input
              type="file"
              name="image_category"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="fileInput"
            />
            <label
              htmlFor="fileInput"
              className="cursor-pointer text-blue-600 hover:text-blue-800"
            >
              Choose file
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Submitting...' : 'Create Category'}
        </button>
      </form>
    </div>
  );
}