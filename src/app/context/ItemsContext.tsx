import { createContext, useContext, useState, ReactNode } from 'react';
import { showBorrowRequestNotification, showOfferNotification, showOfferAcceptedNotification } from '../utils/notifications';

export interface SellItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  photo: string | null;
  sellerName: string;
  sellerBlock: string;
  timestamp: number;
}

export interface BorrowRequest {
  id: string;
  itemName: string;
  duration: string;
  sameBlockOnly: boolean;
  requesterName: string;
  requesterBlock: string;
  timestamp: number;
  status: 'pending' | 'offered' | 'accepted' | 'returned';
  offers?: BorrowOffer[];
}

export interface BorrowOffer {
  id: string;
  requestId: string;
  lenderName: string;
  lenderBlock: string;
  photo: string;
  timestamp: number;
  accepted?: boolean;
}

export interface BorrowTransaction {
  id: string;
  requestId: string;
  offerId: string;
  itemName: string;
  duration: string;
  requesterName: string;
  requesterBlock: string;
  lenderName: string;
  lenderBlock: string;
  lenderPhoto: string;
  returnPhoto?: string;
  status: 'active' | 'returned';
  startTime: number;
  returnTime?: number;
}

interface ItemsContextType {
  sellItems: SellItem[];
  addSellItem: (item: Omit<SellItem, 'id' | 'timestamp'>) => void;
  borrowRequests: BorrowRequest[];
  addBorrowRequest: (request: Omit<BorrowRequest, 'id' | 'timestamp' | 'status' | 'offers'>) => void;
  addBorrowOffer: (requestId: string, offer: Omit<BorrowOffer, 'id' | 'timestamp' | 'accepted'>) => void;
  acceptBorrowOffer: (requestId: string, offerId: string) => void;
  borrowTransactions: BorrowTransaction[];
  returnBorrowedItem: (transactionId: string, returnPhoto: string) => void;
}

const ItemsContext = createContext<ItemsContextType | undefined>(undefined);

export function ItemsProvider({ children }: { children: ReactNode }) {
  const [sellItems, setSellItems] = useState<SellItem[]>([]);
  const [borrowRequests, setBorrowRequests] = useState<BorrowRequest[]>([]);
  const [borrowTransactions, setBorrowTransactions] = useState<BorrowTransaction[]>([]);

  const addSellItem = (item: Omit<SellItem, 'id' | 'timestamp'>) => {
    const newItem: SellItem = {
      ...item,
      id: `sell-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
    };
    setSellItems(prev => [newItem, ...prev]);
  };

  const addBorrowRequest = (request: Omit<BorrowRequest, 'id' | 'timestamp' | 'status' | 'offers'>) => {
    const newRequest: BorrowRequest = {
      ...request,
      id: `request-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      status: 'pending',
      offers: [],
    };
    setBorrowRequests(prev => [newRequest, ...prev]);
    // Send notification to all potential lenders
    showBorrowRequestNotification(request.itemName, request.requesterName, request.requesterBlock);
  };

  const addBorrowOffer = (requestId: string, offer: Omit<BorrowOffer, 'id' | 'timestamp' | 'accepted'>) => {
    const newOffer: BorrowOffer = {
      ...offer,
      id: `offer-${Date.now()}-${Math.random()}`,
      requestId,
      timestamp: Date.now(),
      accepted: false,
    };

    const request = borrowRequests.find(r => r.id === requestId);

    setBorrowRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        return {
          ...req,
          status: 'offered',
          offers: [...(req.offers || []), newOffer],
        };
      }
      return req;
    }));
    
    // Send notification to the requester
    if (request) {
      showOfferNotification(request.itemName, offer.lenderName, offer.lenderBlock);
    }
  };

  const acceptBorrowOffer = (requestId: string, offerId: string) => {
    const request = borrowRequests.find(r => r.id === requestId);
    const offer = request?.offers?.find(o => o.id === offerId);
    
    if (request && offer) {
      // Create transaction
      const transaction: BorrowTransaction = {
        id: `transaction-${Date.now()}-${Math.random()}`,
        requestId,
        offerId,
        itemName: request.itemName,
        duration: request.duration,
        requesterName: request.requesterName,
        requesterBlock: request.requesterBlock,
        lenderName: offer.lenderName,
        lenderBlock: offer.lenderBlock,
        lenderPhoto: offer.photo,
        status: 'active',
        startTime: Date.now(),
      };
      
      setBorrowTransactions(prev => [transaction, ...prev]);
      
      // Update request status
      setBorrowRequests(prev => prev.map(req => {
        if (req.id === requestId) {
          return {
            ...req,
            status: 'accepted',
            offers: req.offers?.map(o => ({
              ...o,
              accepted: o.id === offerId,
            })),
          };
        }
        return req;
      }));
      // Send notification to the lender that their offer was accepted
      showOfferAcceptedNotification(request.itemName, request.requesterName);
    }
  };

  const returnBorrowedItem = (transactionId: string, returnPhoto: string) => {
    setBorrowTransactions(prev => prev.map(t => {
      if (t.id === transactionId) {
        return {
          ...t,
          status: 'returned',
          returnPhoto,
          returnTime: Date.now(),
        };
      }
      return t;
    }));

    // Update request status
    const transaction = borrowTransactions.find(t => t.id === transactionId);
    if (transaction) {
      setBorrowRequests(prev => prev.map(req => {
        if (req.id === transaction.requestId) {
          return {
            ...req,
            status: 'returned',
          };
        }
        return req;
      }));
    }
  };

  return (
    <ItemsContext.Provider
      value={{
        sellItems,
        addSellItem,
        borrowRequests,
        addBorrowRequest,
        addBorrowOffer,
        acceptBorrowOffer,
        borrowTransactions,
        returnBorrowedItem,
      }}
    >
      {children}
    </ItemsContext.Provider>
  );
}

export function useItems() {
  const context = useContext(ItemsContext);
  if (context === undefined) {
    throw new Error('useItems must be used within an ItemsProvider');
  }
  return context;
}