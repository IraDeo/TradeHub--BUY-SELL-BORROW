import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Upload, X } from 'lucide-react';
import { useItems } from '../context/ItemsContext';

export function SellPage() {
  const navigate = useNavigate();
  const { addSellItem } = useItems();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    sellerName: '',
    sellerBlock: '',
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemovePhoto = () => {
    setPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    addSellItem({
      name: formData.name,
      price: parseFloat(formData.price),
      description: formData.description,
      category: formData.category,
      photo: photo,
      sellerName: formData.sellerName,
      sellerBlock: formData.sellerBlock,
    });
    setFormData({
      name: '',
      price: '',
      description: '',
      category: '',
      sellerName: '',
      sellerBlock: '',
    });
    setPhoto(null);
    alert('Item listed successfully!');
    navigate('/buy');
  };

  return (
    <div className="size-full bg-gradient-to-br from-purple-400 via-pink-300 to-blue-400 overflow-auto">
      <div className="min-h-full p-6 md:p-12">
        <div className="max-w-2xl mx-auto">
          {/* Header with back button */}
          <button
            onClick={() => navigate('/')}
            className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-full px-4 py-2 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 mb-6"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
            <span className="text-white">Back</span>
          </button>

          <h1 className="text-white mb-6">List Your Item</h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo Upload Section */}
            <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl">
              <label className="block text-white mb-4">Photo</label>
              
              {!photo ? (
                <div className="space-y-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Camera/Click Photo */}
                    <button
                      type="button"
                      onClick={handleCameraClick}
                      className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-8 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex flex-col items-center gap-3"
                    >
                      <Camera className="w-12 h-12 text-white" />
                      <span className="text-white">Click Photo</span>
                    </button>

                    {/* Upload Photo */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-8 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex flex-col items-center gap-3"
                    >
                      <Upload className="w-12 h-12 text-white" />
                      <span className="text-white">Upload Photo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={photo}
                    alt="Uploaded preview"
                    className="w-full h-64 object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute top-2 right-2 backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-full p-2 transition-all duration-300 shadow-lg"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              )}
            </div>

            {/* Item Details Section */}
            <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl space-y-4">
              <h2 className="text-white mb-4">Item Details</h2>

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-white/90 mb-2">
                  Item Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                  placeholder="Enter item name"
                />
              </div>

              {/* Price */}
              <div>
                <label htmlFor="price" className="block text-white/90 mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                  placeholder="Enter price"
                />
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-white/90 mb-2">
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                >
                  <option value="" className="bg-purple-600">Select a category</option>
                  <option value="Electronics" className="bg-purple-600">Electronics</option>
                  <option value="Audio" className="bg-purple-600">Audio</option>
                  <option value="Photography" className="bg-purple-600">Photography</option>
                  <option value="Wearables" className="bg-purple-600">Wearables</option>
                  <option value="Gaming" className="bg-purple-600">Gaming</option>
                  <option value="Other" className="bg-purple-600">Other</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-white/90 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm resize-none"
                  placeholder="Describe your item"
                />
              </div>

              {/* Seller Name */}
              <div>
                <label htmlFor="sellerName" className="block text-white/90 mb-2">
                  Seller Name
                </label>
                <input
                  type="text"
                  id="sellerName"
                  name="sellerName"
                  value={formData.sellerName}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                  placeholder="Enter seller name"
                />
              </div>

              {/* Seller Block */}
              <div>
                <label htmlFor="sellerBlock" className="block text-white/90 mb-2">
                  Seller Block
                </label>
                <input
                  type="text"
                  id="sellerBlock"
                  name="sellerBlock"
                  value={formData.sellerBlock}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                  placeholder="Enter seller block"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-6 py-4 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <span className="text-white">List Item</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}