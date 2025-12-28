import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowLeft, User, MapPin } from 'lucide-react';
import { useItems } from '../context/ItemsContext';

export function BuyPage() {
  const navigate = useNavigate();
  const { sellItems } = useItems();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = sellItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sellerBlock.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-400 via-pink-300 to-blue-400 overflow-auto">
      <div className="min-h-full p-6 md:p-12">
        {/* Header with back button */}
        <div className="max-w-6xl mx-auto mb-8">
          <button
            onClick={() => navigate('/')}
            className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-full px-4 py-2 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 mb-6"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
            <span className="text-white">Back</span>
          </button>

          <h1 className="text-white mb-6">Browse Items</h1>

          {/* Search bar with glass UI */}
          <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-4 shadow-xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/70" />
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
              />
            </div>
          </div>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.length === 0 ? (
            <div className="col-span-full backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-12 shadow-xl text-center">
              <p className="text-white">
                {searchQuery ? 'No items found matching your search.' : 'No items for sale yet.'}
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
              >
                {item.photo && (
                  <img
                    src={item.photo}
                    alt={item.name}
                    className="w-full h-48 object-cover rounded-xl mb-4"
                  />
                )}
                <h3 className="text-white mb-2">{item.name}</h3>
                <p className="text-white mb-2">${item.price.toFixed(2)}</p>
                <p className="text-white/70 mb-3 line-clamp-2">{item.description}</p>
                <div className="flex items-center gap-2 text-white/70 mb-2">
                  <User className="w-4 h-4" />
                  <span>{item.sellerName}</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <MapPin className="w-4 h-4" />
                  <span>{item.sellerBlock}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}