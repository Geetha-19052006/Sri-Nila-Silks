import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Product, CartItem, WishlistItem, User } from '../types';

interface AppState {
  cart: CartItem[];
  wishlist: WishlistItem[];
  recentlyViewed: Product[];
  user: User | null;
  searchQuery: string;
  filters: {
    category: string;
    subcategory: string;
    minPrice: number;
    maxPrice: number;
    rating: number;
    inStock: boolean;
    sortBy: string;
  };
}

type AppAction =
  | { type: 'ADD_TO_CART'; payload: { product: Product; quantity: number; color?: string; size?: string } }
  | { type: 'REMOVE_FROM_CART'; payload: number | { productId: number; color?: string; size?: string } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId: number; quantity: number; color?: string; size?: string } }
  | { type: 'ADD_TO_WISHLIST'; payload: Product }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: number }
  | { type: 'ADD_RECENTLY_VIEWED'; payload: Product }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_FILTERS'; payload: Partial<AppState['filters']> }
  | { type: 'CLEAR_CART' }
  | { type: 'CLEAR_WISHLIST' };

const getStoredRecentlyViewed = (): Product[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = window.localStorage.getItem('sri-nila-recently-viewed-v1');
    return stored ? JSON.parse(stored) as Product[] : [];
  } catch (error) {
    return [];
  }
};

const getStored = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try { const value = window.localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
};

const initialState: AppState = {
  cart: getStored<CartItem[]>('sri-nila-cart-v1', []),
  wishlist: getStored<WishlistItem[]>('sri-nila-wishlist-v1', []),
  recentlyViewed: getStored<Product[]>('sri-nila-recently-viewed-v1', getStoredRecentlyViewed()),
  user: getStored<User | null>('sri-nila-user-v1', null),
  searchQuery: '',
  filters: {
    category: '',
    subcategory: '',
    minPrice: 0,
    maxPrice: 30000,
    rating: 0,
    inStock: false,
    sortBy: 'popular'
  }
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItem = state.cart.find(
        item => item.product.id === action.payload.product.id &&
        item.selectedColor === action.payload.color &&
        item.selectedSize === action.payload.size
      );

      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item === existingItem
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          )
        };
      }

      return {
        ...state,
        cart: [...state.cart, {
          product: action.payload.product,
          quantity: action.payload.quantity,
          selectedColor: action.payload.color,
          selectedSize: action.payload.size
        }]
      };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => {
          if (typeof action.payload === 'number') return item.product.id !== action.payload;
          return !(item.product.id === action.payload.productId && item.selectedColor === action.payload.color && item.selectedSize === action.payload.size);
        })
      };

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.product.id === action.payload.productId && item.selectedColor === action.payload.color && item.selectedSize === action.payload.size
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };

    case 'ADD_TO_WISHLIST': {
      const exists = state.wishlist.some(item => item.product.id === action.payload.id);
      if (exists) return state;
      
      return {
        ...state,
        wishlist: [...state.wishlist, { product: action.payload, addedAt: new Date() }]
      };
    }

    case 'REMOVE_FROM_WISHLIST':
      return {
        ...state,
        wishlist: state.wishlist.filter(item => item.product.id !== action.payload)
      };

    case 'ADD_RECENTLY_VIEWED': {
      const deduped = state.recentlyViewed.filter(item => item.id !== action.payload.id);
      const updated = [action.payload, ...deduped].slice(0, 5);

      return {
        ...state,
        recentlyViewed: updated
      };
    }

    case 'SET_USER':
      return {
        ...state,
        user: action.payload
      };

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload
      };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };

    case 'CLEAR_CART':
      return {
        ...state,
        cart: []
      };

    case 'CLEAR_WISHLIST':
      return {
        ...state,
        wishlist: []
      };

    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  cartTotal: number;
  cartItemCount: number;
  isInWishlist: (productId: number) => boolean;
  isInCart: (productId: number) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('sri-nila-cart-v1', JSON.stringify(state.cart));
      window.localStorage.setItem('sri-nila-wishlist-v1', JSON.stringify(state.wishlist));
      window.localStorage.setItem('sri-nila-recently-viewed-v1', JSON.stringify(state.recentlyViewed));
      window.localStorage.setItem('sri-nila-user-v1', JSON.stringify(state.user));
    } catch { /* browser storage may be disabled */ }
  }, [state.cart, state.wishlist, state.recentlyViewed, state.user]);

  const cartTotal = state.cart.reduce(
    (total, item) => total + (item.product.price * item.quantity),
    0
  );

  const cartItemCount = state.cart.reduce(
    (count, item) => count + item.quantity,
    0
  );

  const isInWishlist = (productId: number) => {
    return state.wishlist.some(item => item.product.id === productId);
  };

  const isInCart = (productId: number) => {
    return state.cart.some(item => item.product.id === productId);
  };

  const value: AppContextType = {
    state,
    dispatch,
    cartTotal,
    cartItemCount,
    isInWishlist,
    isInCart
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
