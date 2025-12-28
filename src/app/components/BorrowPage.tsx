import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Upload, X, User, MapPin, Clock, Bell } from 'lucide-react';
import { useItems } from '../context/ItemsContext';
import { requestNotificationPermission } from '../utils/notifications';

type ViewMode = 'request' | 'myRequests' | 'alerts' | 'myBorrows';

export function BorrowPage() {
  const navigate = useNavigate();
  const { borrowRequests, addBorrowRequest, addBorrowOffer, acceptBorrowOffer, borrowTransactions, returnBorrowedItem } = useItems();
  const [viewMode, setViewMode] = useState<ViewMode>('request');
  const [showOfferForm, setShowOfferForm] = useState<string | null>(null);
  const [showReturnForm, setShowReturnForm] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const returnPhotoInputRef = useRef<HTMLInputElement>(null);
  const [offerPhoto, setOfferPhoto] = useState<string | null>(null);
  const [returnPhoto, setReturnPhoto] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    itemName: '',
    duration: '',
    sameBlockOnly: false,
    requesterName: '',
    requesterBlock: '',
  });
  const [offerFormData, setOfferFormData] = useState({
    lenderName: '',
    lenderBlock: '',
  });

  // Request notification permission on mount
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOfferPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReturnPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReturnPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleOfferInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOfferFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBorrowRequest(formData);
    setFormData({
      itemName: '',
      duration: '',
      sameBlockOnly: false,
      requesterName: '',
      requesterBlock: '',
    });
    alert('Borrow request posted! You will be notified when someone offers the item.');
    setViewMode('myRequests');
  };

  const handleOfferSubmit = (requestId: string) => {
    if (!offerPhoto) {
      alert('Please upload a photo of the item');
      return;
    }
    addBorrowOffer(requestId, {
      ...offerFormData,
      photo: offerPhoto,
      requestId,
    });
    setShowOfferForm(null);
    setOfferPhoto(null);
    setOfferFormData({ lenderName: '', lenderBlock: '' });
    alert('Offer sent! The requester will be notified.');
  };

  const handleAcceptOffer = (requestId: string, offerId: string) => {
    acceptBorrowOffer(requestId, offerId);
    alert('Offer accepted! You can now borrow the item.');
  };

  const handleReturnSubmit = (transactionId: string) => {
    if (!returnPhoto) {
      alert('Please upload a photo of the item before returning');
      return;
    }
    returnBorrowedItem(transactionId, returnPhoto);
    setShowReturnForm(null);
    setReturnPhoto(null);
    alert('Item returned successfully!');
  };

  // Get user's name from the first request they made (for demo purposes)
  const currentUserName = formData.requesterName || borrowRequests[0]?.requesterName || '';

  // Filter requests where user can make offers
  const availableRequests = borrowRequests.filter(req => 
    req.status === 'pending' && 
    req.requesterName !== currentUserName
  );

  // Get user's requests
  const myRequests = borrowRequests.filter(req => req.requesterName === currentUserName);

  // Get active borrows
  const myActiveBorrows = borrowTransactions.filter(t => 
    t.requesterName === currentUserName && t.status === 'active'
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-400 via-pink-300 to-blue-400 overflow-hidden relative flex items-center justify-center">
      <div className="min-h-full p-6 md:p-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <button
            onClick={() => navigate('/')}
            className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-full px-4 py-2 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 mb-6"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
            <span className="text-white">Back</span>
          </button>

          <h1 className="text-white mb-6">Borrow Items</h1>

          {/* View Mode Tabs */}
          <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-2 shadow-xl mb-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => setViewMode('request')}
              className={`py-2 px-4 rounded-xl transition-all ${
                viewMode === 'request'
                  ? 'bg-white/30 text-white'
                  : 'text-white/70 hover:bg-white/10'
              }`}
            >
              New Request
            </button>
            <button
              onClick={() => setViewMode('myRequests')}
              className={`py-2 px-4 rounded-xl transition-all ${
                viewMode === 'myRequests'
                  ? 'bg-white/30 text-white'
                  : 'text-white/70 hover:bg-white/10'
              }`}
            >
              My Requests
            </button>
            <button
              onClick={() => setViewMode('alerts')}
              className={`py-2 px-4 rounded-xl transition-all relative ${
                viewMode === 'alerts'
                  ? 'bg-white/30 text-white'
                  : 'text-white/70 hover:bg-white/10'
              }`}
            >
              <Bell className="w-4 h-4 inline mr-1" />
              Alerts
              {availableRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {availableRequests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setViewMode('myBorrows')}
              className={`py-2 px-4 rounded-xl transition-all ${
                viewMode === 'myBorrows'
                  ? 'bg-white/30 text-white'
                  : 'text-white/70 hover:bg-white/10'
              }`}
            >
              Active Borrows
            </button>
          </div>

          {/* New Request Form */}
          {viewMode === 'request' && (
            <form onSubmit={handleRequestSubmit} className="space-y-6">
              <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl space-y-4">
                <h2 className="text-white mb-4">Request to Borrow</h2>

                <div>
                  <label htmlFor="itemName" className="block text-white/90 mb-2">
                    What do you need?
                  </label>
                  <input
                    type="text"
                    id="itemName"
                    name="itemName"
                    value={formData.itemName}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                    placeholder="e.g., Stack of A4 papers"
                  />
                </div>

                <div>
                  <label htmlFor="duration" className="block text-white/90 mb-2">
                    How long do you need it?
                  </label>
                  <input
                    type="text"
                    id="duration"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                    placeholder="e.g., 2 days, 1 week"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="sameBlockOnly"
                    name="sameBlockOnly"
                    checked={formData.sameBlockOnly}
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded bg-white/10 border-white/20"
                  />
                  <label htmlFor="sameBlockOnly" className="text-white/90">
                    Only from my block
                  </label>
                </div>

                <div>
                  <label htmlFor="requesterName" className="block text-white/90 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="requesterName"
                    name="requesterName"
                    value={formData.requesterName}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label htmlFor="requesterBlock" className="block text-white/90 mb-2">
                    Your Block
                  </label>
                  <input
                    type="text"
                    id="requesterBlock"
                    name="requesterBlock"
                    value={formData.requesterBlock}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm"
                    placeholder="Enter your block"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-6 py-4 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <span className="text-white">Post Borrow Request</span>
              </button>
            </form>
          )}

          {/* My Requests View */}
          {viewMode === 'myRequests' && (
            <div className="space-y-4">
              {myRequests.length === 0 ? (
                <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-12 shadow-xl text-center">
                  <p className="text-white">You haven't made any requests yet.</p>
                </div>
              ) : (
                myRequests.map(request => (
                  <div key={request.id} className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-white mb-2">{request.itemName}</h3>
                        <div className="flex items-center gap-4 text-white/70">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{request.duration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{request.sameBlockOnly ? 'Same block only' : 'Any block'}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-white/90 ${
                        request.status === 'pending' ? 'bg-yellow-500/30' :
                        request.status === 'offered' ? 'bg-blue-500/30' :
                        request.status === 'accepted' ? 'bg-green-500/30' :
                        'bg-gray-500/30'
                      }`}>
                        {request.status}
                      </span>
                    </div>

                    {request.offers && request.offers.length > 0 && (
                      <div className="mt-4 space-y-3">
                        <p className="text-white/90">Offers:</p>
                        {request.offers.map(offer => (
                          <div key={offer.id} className="backdrop-blur-xl bg-white/10 border border-white/30 rounded-xl p-4">
                            <div className="flex items-start gap-4">
                              <img src={offer.photo} alt="Item" className="w-20 h-20 object-cover rounded-lg" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <User className="w-4 h-4 text-white/70" />
                                  <span className="text-white">{offer.lenderName}</span>
                                  <MapPin className="w-4 h-4 text-white/70 ml-2" />
                                  <span className="text-white/70">{offer.lenderBlock}</span>
                                </div>
                                {!offer.accepted && request.status === 'offered' && (
                                  <button
                                    onClick={() => handleAcceptOffer(request.id, offer.id)}
                                    className="backdrop-blur-xl bg-green-500/30 hover:bg-green-500/40 border border-white/50 rounded-lg px-4 py-2 transition-all"
                                  >
                                    <span className="text-white">Accept Offer</span>
                                  </button>
                                )}
                                {offer.accepted && (
                                  <span className="text-green-400">✓ Accepted</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Alerts/Available Requests View */}
          {viewMode === 'alerts' && (
            <div className="space-y-4">
              {availableRequests.length === 0 ? (
                <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-12 shadow-xl text-center">
                  <p className="text-white">No borrow requests at the moment.</p>
                </div>
              ) : (
                availableRequests.map(request => (
                  <div key={request.id} className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-white mb-2">{request.itemName}</h3>
                        <div className="flex items-center gap-4 text-white/70">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{request.requesterName}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{request.requesterBlock}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{request.duration}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {showOfferForm === request.id ? (
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-white/90 mb-2">Upload Photo of Item</label>
                          {!offerPhoto ? (
                            <>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleFileChange}
                                className="hidden"
                              />
                              <div className="grid grid-cols-2 gap-4">
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-6 transition-all flex flex-col items-center gap-2"
                                >
                                  <Camera className="w-8 h-8 text-white" />
                                  <span className="text-white">Click Photo</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-6 transition-all flex flex-col items-center gap-2"
                                >
                                  <Upload className="w-8 h-8 text-white" />
                                  <span className="text-white">Upload</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="relative">
                              <img src={offerPhoto} alt="Offer" className="w-full h-48 object-cover rounded-xl" />
                              <button
                                type="button"
                                onClick={() => setOfferPhoto(null)}
                                className="absolute top-2 right-2 bg-white/30 rounded-full p-2"
                              >
                                <X className="w-4 h-4 text-white" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-white/90 mb-2">Your Name</label>
                          <input
                            type="text"
                            name="lenderName"
                            value={offerFormData.lenderName}
                            onChange={handleOfferInputChange}
                            required
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                            placeholder="Enter your name"
                          />
                        </div>

                        <div>
                          <label className="block text-white/90 mb-2">Your Block</label>
                          <input
                            type="text"
                            name="lenderBlock"
                            value={offerFormData.lenderBlock}
                            onChange={handleOfferInputChange}
                            required
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                            placeholder="Enter your block"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleOfferSubmit(request.id)}
                            className="flex-1 backdrop-blur-xl bg-green-500/30 hover:bg-green-500/40 border border-white/50 rounded-xl px-4 py-3 transition-all"
                          >
                            <span className="text-white">Send Offer</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowOfferForm(null);
                              setOfferPhoto(null);
                            }}
                            className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-4 py-3 transition-all"
                          >
                            <span className="text-white">Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowOfferForm(request.id)}
                        className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-4 py-2 transition-all"
                      >
                        <span className="text-white">I can lend this</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Active Borrows View */}
          {viewMode === 'myBorrows' && (
            <div className="space-y-4">
              {myActiveBorrows.length === 0 ? (
                <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-12 shadow-xl text-center">
                  <p className="text-white">No active borrows.</p>
                </div>
              ) : (
                myActiveBorrows.map(transaction => (
                  <div key={transaction.id} className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-white mb-4">{transaction.itemName}</h3>
                    <div className="mb-4">
                      <img src={transaction.lenderPhoto} alt="Item" className="w-full h-48 object-cover rounded-xl" />
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-white/70">
                        <User className="w-4 h-4" />
                        <span>Lender: {transaction.lenderName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-white/70">
                        <MapPin className="w-4 h-4" />
                        <span>Block: {transaction.lenderBlock}</span>
                      </div>
                      <div className="flex items-center gap-2 text-white/70">
                        <Clock className="w-4 h-4" />
                        <span>Duration: {transaction.duration}</span>
                      </div>
                    </div>

                    {showReturnForm === transaction.id ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-white/90 mb-2">Upload Photo Before Return</label>
                          {!returnPhoto ? (
                            <>
                              <input
                                ref={returnPhotoInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleReturnPhotoChange}
                                className="hidden"
                              />
                              <div className="grid grid-cols-2 gap-4">
                                <button
                                  type="button"
                                  onClick={() => returnPhotoInputRef.current?.click()}
                                  className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-6 transition-all flex flex-col items-center gap-2"
                                >
                                  <Camera className="w-8 h-8 text-white" />
                                  <span className="text-white">Click Photo</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => returnPhotoInputRef.current?.click()}
                                  className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl p-6 transition-all flex flex-col items-center gap-2"
                                >
                                  <Upload className="w-8 h-8 text-white" />
                                  <span className="text-white">Upload</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="relative">
                              <img src={returnPhoto} alt="Return" className="w-full h-48 object-cover rounded-xl" />
                              <button
                                type="button"
                                onClick={() => setReturnPhoto(null)}
                                className="absolute top-2 right-2 bg-white/30 rounded-full p-2"
                              >
                                <X className="w-4 h-4 text-white" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReturnSubmit(transaction.id)}
                            className="flex-1 backdrop-blur-xl bg-green-500/30 hover:bg-green-500/40 border border-white/50 rounded-xl px-4 py-3 transition-all"
                          >
                            <span className="text-white">Confirm Return</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowReturnForm(null);
                              setReturnPhoto(null);
                            }}
                            className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-4 py-3 transition-all"
                          >
                            <span className="text-white">Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowReturnForm(transaction.id)}
                        className="w-full backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-xl px-4 py-3 transition-all"
                      >
                        <span className="text-white">Return Item</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}