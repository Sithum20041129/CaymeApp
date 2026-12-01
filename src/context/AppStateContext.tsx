import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { SEED_PRODUCTS } from '@/data/catalog';
import {
  loadCachedCatalogue,
  syncLiveCatalogue,
} from '@/services/catalogService';
import {
  CatalogProduct,
  EMPTY_FILTERS,
  EnquiryItem,
  FilterState,
  ProductVariant,
  SortOption,
} from '@/types/product';

const CART_KEY = '@cayman_cart_v1';
const RECENT_SEARCH_KEY = '@cayman_recent_searches_v1';

interface AppStateContextValue {
  products: CatalogProduct[];
  isLoadingCatalogue: boolean;
  isOfflineFallback: boolean;
  refreshCatalogue: () => Promise<void>;

  cartItems: EnquiryItem[];
  cartCount: number;
  isInCart: (productId: string) => boolean;
  addToCart: (
    product: CatalogProduct,
    selectedVariant?: ProductVariant,
    quantity?: number
  ) => void;
  toggleQuickCart: (product: CatalogProduct) => void;
  removeFromCart: (productId: string, itemNo?: string) => void;
  updateCartQty: (productId: string, itemNo: string | undefined, delta: number) => void;
  toggleCartItemEnquiry: (productId: string, itemNo?: string) => void;
  toggleAllCartEnquiry: (included: boolean) => void;
  clearCart: () => void;

  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<CatalogProduct[]>(SEED_PRODUCTS);
  const [isLoadingCatalogue, setIsLoadingCatalogue] = useState(true);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  const [cartItems, setCartItems] = useState<EnquiryItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      try {
        const [cachedProds, cartRaw, searchRaw] = await Promise.all([
          loadCachedCatalogue(),
          AsyncStorage.getItem(CART_KEY),
          AsyncStorage.getItem(RECENT_SEARCH_KEY),
        ]);

        if (!mounted) return;
        setProducts(cachedProds);
        if (cartRaw) {
          const parsed = JSON.parse(cartRaw) as EnquiryItem[];
          setCartItems(
            parsed.map((item) => ({
              ...item,
              includedInEnquiry: item.includedInEnquiry ?? true,
            }))
          );
        }
        if (searchRaw) setRecentSearches(JSON.parse(searchRaw));
      } catch {
        // Ignore hydration errors and keep defaults
      } finally {
        if (mounted) setIsLoadingCatalogue(false);
      }

      const synced = await syncLiveCatalogue();
      if (mounted) {
        setProducts(synced.products);
        setIsOfflineFallback(!synced.fromNetwork);
      }
    }

    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshCatalogue = useCallback(async () => {
    setIsLoadingCatalogue(true);
    const synced = await syncLiveCatalogue();
    setProducts(synced.products);
    setIsOfflineFallback(!synced.fromNetwork);
    setIsLoadingCatalogue(false);
  }, []);

  const isInCart = useCallback(
    (productId: string) => cartItems.some((item) => item.product.id === productId),
    [cartItems]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const addToCart = useCallback(
    (
      product: CatalogProduct,
      selectedVariant?: ProductVariant,
      quantity = 1
    ) => {
      setCartItems((prev) => {
        const itemNo = selectedVariant?.itemNo;
        const idx = prev.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.selectedVariant?.itemNo === itemNo
        );
        let next: EnquiryItem[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  includedInEnquiry: true,
                }
              : item
          );
        } else {
          next = [
            ...prev,
            {
              product,
              selectedVariant,
              quantity,
              includedInEnquiry: true,
            },
          ];
        }
        AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const toggleQuickCart = useCallback((product: CatalogProduct) => {
    setCartItems((prev) => {
      const exists = prev.some((item) => item.product.id === product.id);
      const next = exists
        ? prev.filter((item) => item.product.id !== product.id)
        : [
            ...prev,
            {
              product,
              selectedVariant: product.variants[0],
              quantity: 1,
              includedInEnquiry: true,
            },
          ];
      AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeFromCart = useCallback(
    (productId: string, itemNo?: string) => {
      setCartItems((prev) => {
        const next = prev.filter(
          (item) =>
            !(
              item.product.id === productId &&
              item.selectedVariant?.itemNo === itemNo
            )
        );
        AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const updateCartQty = useCallback(
    (productId: string, itemNo: string | undefined, delta: number) => {
      setCartItems((prev) => {
        const next = prev
          .map((item) => {
            if (
              item.product.id === productId &&
              item.selectedVariant?.itemNo === itemNo
            ) {
              return { ...item, quantity: Math.max(0, item.quantity + delta) };
            }
            return item;
          })
          .filter((item) => item.quantity > 0);
        AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const toggleCartItemEnquiry = useCallback(
    (productId: string, itemNo?: string) => {
      setCartItems((prev) => {
        const next = prev.map((item) => {
          if (
            item.product.id === productId &&
            item.selectedVariant?.itemNo === itemNo
          ) {
            return {
              ...item,
              includedInEnquiry: !(item.includedInEnquiry ?? true),
            };
          }
          return item;
        });
        AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const toggleAllCartEnquiry = useCallback((included: boolean) => {
    setCartItems((prev) => {
      const next = prev.map((item) => ({
        ...item,
        includedInEnquiry: included,
      }));
      AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    AsyncStorage.removeItem(CART_KEY).catch(() => {});
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t !== clean)].slice(0, 8);
      AsyncStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    AsyncStorage.removeItem(RECENT_SEARCH_KEY).catch(() => {});
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      products,
      isLoadingCatalogue,
      isOfflineFallback,
      refreshCatalogue,
      cartItems,
      cartCount,
      isInCart,
      addToCart,
      toggleQuickCart,
      removeFromCart,
      updateCartQty,
      toggleCartItemEnquiry,
      toggleAllCartEnquiry,
      clearCart,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      filters,
      setFilters,
      resetFilters,
      sortBy,
      setSortBy,
    }),
    [
      products,
      isLoadingCatalogue,
      isOfflineFallback,
      refreshCatalogue,
      cartItems,
      cartCount,
      isInCart,
      addToCart,
      toggleQuickCart,
      removeFromCart,
      updateCartQty,
      toggleCartItemEnquiry,
      toggleAllCartEnquiry,
      clearCart,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      filters,
      resetFilters,
      sortBy,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
