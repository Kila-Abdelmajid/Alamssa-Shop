'use client'
import { useState, useEffect, useRef, FormEvent } from "react";
import { FiUploadCloud, FiX } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function UpdateCategories({ params }: { params: { id: string } }) {
    const [preview, setPreview] = useState<string | null>(null);
    const [existingImage, setExistingImage] = useState('');
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const res = await fetch(`/api/categories/${params.id}`);
                const data = await res.json();
                setName(data[0].name_category);
                setExistingImage(data[0].image_category);
                setPreview(data[0].image_category);
            } catch (error) {
                console.error('Error fetching category:', error);
                alert('Error loading category data');
            }
        };
        fetchCategory();
    }, [params.id]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setPreview(e.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const removePreview = () => {
        setPreview(existingImage);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData();
        formData.append('category_id', params.id);
        formData.append('name_category', name);
        
        if (fileInputRef.current?.files?.[0]) {
            formData.append('image_category', fileInputRef.current.files[0]);
        }

        try {
            const response = await fetch('/api/categories/categories', {
                method: 'PUT',
                body: formData,
            });

            if (!response.ok) throw new Error('Update failed');

            alert('Category updated successfully!');
            router.push('/Admin/Categories');
        } catch (error) {
            console.error(error);
            alert('Error updating category');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm">
            <div className="mb-8">
                <button
                    onClick={() => router.back()}
                    className="mb-6 flex items-center gap-1 text-gray-600 hover:text-gray-800"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to list
                </button>
                
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                    Update Category
                </h1>
                <p className="text-gray-600">Edit category details</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Category Name *
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                        placeholder="Category name"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">
                        Category Image
                    </label>
                    <div className="border-2 border-dashed rounded-lg p-4 text-center bg-gray-50">
                        {preview && (
                            <div className="relative group mb-4">
                                <img 
                                    src={preview} 
                                    alt="Preview" 
                                    className="max-h-48 mx-auto rounded-lg shadow-sm"
                                />
                                <button
                                    type="button"
                                    onClick={removePreview}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                                >
                                    <FiX size={16} />
                                </button>
                            </div>
                        )}
                        <label className="cursor-pointer inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
                            <FiUploadCloud />
                            {preview ? 'Change image' : 'Upload new image'}
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                                id="fileInput"
                            />
                        </label>
                        <p className="text-xs text-gray-500 mt-2">PNG, JPG (max 5MB)</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="flex-1 px-4 py-2 border rounded hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {isLoading ? 'Updating...' : 'Update Category'}
                    </button>
                </div>
            </form>
        </div>
    );
}