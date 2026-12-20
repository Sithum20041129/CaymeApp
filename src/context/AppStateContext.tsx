import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BRANDS, SEED_PRODUCTS } from '@/data/catalog';
import {
  cacheDefaultCatalogue,
  DEFAULT_CONTACT_CONFIG,
  DEFAULT_PAGE_SIZE,
  fetchContactConfig,
  fetchDynamicBrands,
  fetchFilterMetadata,
  fetchProductsPage,
  FilterMetadata,
  loadCachedBrands,
  loadCachedCatalogue,
  loadCachedContactConfig,
  loadCachedFilterMetadata,
  RemoteContactConfig,
} from '@/services/catalogService';
import {
  BrandItem,
  CatalogProduct,
  EMPTY_FILTERS,
  EnquiryItem,
  FilterState,
  ProductVariant,
  SortOption,
} from '@/types/product';
import { setRuntimeContactConfig } from '@/utils/whatsapp';

const CART_KEY = '@cayman_cart_v1';
const RECENT_SEARCH_KEY = '@cayman_recent_searches_v1';

function mergeUniqueProducts(
  existing: CatalogProduct[],
  incoming: CatalogProduct[]
): CatalogProduct[] {
  if (incoming.length === 0) return existing;
  const seen = new Set(existing.map((p) => p.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

interface AppStateContextValue {
  products: CatalogProduct[];
  brands: BrandItem[];
  brandNames: string[];
  totalProducts: number | null;
  hasMoreProducts: boolean;
  isLoadingCatalogue: boolean;
  isLoadingMore: boolean;
  isOfflineFallback: boolean;
  refreshCatalogue: () => Promise<void>;
  loadMoreProducts: () => Promise<void>;

  filterMetadata: FilterMetadata | null;
  contactConfig: RemoteContactConfig;
  registerProducts: (items: CatalogProduct[]) => void;
  getProductById: (idOrSlug: string) => CatalogProduct | undefined;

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
  updateCartQty: (
    productId: string,
    itemNo: string | undefined,
    delta: number
  ) => void;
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
  const [brands, setBrands] = useState<BrandItem[]>(BRANDS);
  const [totalProducts, setTotalProducts] = useState<number | null>(null);
  const [hasMoreProducts, setHasMoreProducts] = useState(false);
  const [isLoadingCatalogue, setIsLoadingCatalogue] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);
  const [filterMetadata, setFilterMetadata] = useState<FilterMetadata | null>(
    null
  );
  const [contactConfig, setContactConfig] = useState<RemoteContactConfig>(
    DEFAULT_CONTACT_CONFIG
  );

  const [cartItems, setCartItems] = useState<EnquiryItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const currentPageRef = useRef(0);
  const hasMoreRef = useRef(false);
  const isLoadingMoreRef = useRef(false);
  const isOfflineRef = useRef(false);
  const productRegistryRef = useRef<Map<string, CatalogProduct>>(new Map());

  // Seed registry with bundled products as a baseline lookup
  useEffect(() => {
    for (const p of SEED_PRODUCTS) {
      productRegistryRef.current.set(p.id, p);
      if (p.slug) productRegistryRef.current.set(p.slug, p);
    }
  }, []);

  const registerProducts = useCallback((items: CatalogProduct[]) => {
    for (const p of items) {
      productRegistryRef.current.set(p.id, p);
      if (p.slug) productRegistryRef.current.set(p.slug, p);
    }
  }, []);

  const getProductById = useCallback(
    (idOrSlug: string): CatalogProduct | undefined => {
      if (!idOrSlug) return undefined;
      return (
        productRegistryRef.current.get(idOrSlug) ??
        products.find((p) => p.id === idOrSlug || p.slug === idOrSlug)
      );
    },
    [products]
  );

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function hydrate() {
      let fallbackProds: CatalogProduct[] = SEED_PRODUCTS;
      try {
        const [
          cachedProds,
          cachedBrands,
          cachedMeta,
          cachedContact,
          cartRaw,
          searchRaw,
        ] = await Promise.all([
          loadCachedCatalogue(),
          loadCachedBrands(),
          loadCachedFilterMetadata(),
          loadCachedContactConfig(),
          AsyncStorage.getItem(CART_KEY),
          AsyncStorage.getItem(RECENT_SEARCH_KEY),
        ]);

        if (!mounted) return;
        fallbackProds = cachedProds;
        registerProducts(cachedProds);
        setProducts(cachedProds);
        if (cachedBrands.length > 0) {
          setBrands(cachedBrands);
        }
        if (cachedMeta) {
          setFilterMetadata(cachedMeta);
          if (cachedMeta.brands && cachedMeta.brands.length > 0) {
            setBrands(cachedMeta.brands);
          }
        }
        setContactConfig(cachedContact);
        setRuntimeContactConfig(cachedContact);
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
      }

      // Fetch first page of live products, dynamic brands, contact config, and full filter metadata from Cloudflare backend
      const [pageResult, brandsResult, metaResult, contactResult] =
        await Promise.allSettled([
          fetchProductsPage(
            { page: 1, perPage: DEFAULT_PAGE_SIZE },
            controller.signal
          ),
          fetchDynamicBrands(controller.signal),
          fetchFilterMetadata(controller.signal),
          fetchContactConfig(controller.signal),
        ]);

      if (!mounted) return;

      if (contactResult.status === 'fulfilled' && contactResult.value) {
        setContactConfig(contactResult.value);
        setRuntimeContactConfig(contactResult.value);
      }

      if (
        brandsResult.status === 'fulfilled' &&
        brandsResult.value &&
        brandsResult.value.length > 0
      ) {
        setBrands(brandsResult.value);
      }

      if (metaResult.status === 'fulfilled' && metaResult.value) {
        setFilterMetadata(metaResult.value);
        if (metaResult.value.brands && metaResult.value.brands.length > 0) {
          setBrands(metaResult.value.brands);
        }
      }

      if (pageResult.status === 'fulfilled') {
        const res = pageResult.value;
        registerProducts(res.products);
        setProducts(res.products);
        setTotalProducts(res.total);
        currentPageRef.current = res.page;
        hasMoreRef.current = res.hasMore;
        setHasMoreProducts(res.hasMore);
        isOfflineRef.current = false;
        setIsOfflineFallback(false);
        cacheDefaultCatalogue(res.products).catch(() => {});
      } else {
        setProducts(fallbackProds);
        setTotalProducts(fallbackProds.length);
        currentPageRef.current = 1;
        hasMoreRef.current = false;
        setHasMoreProducts(false);
        isOfflineRef.current = true;
        setIsOfflineFallback(true);
      }

      setIsLoadingCatalogue(false);
    }

    hydrate();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [registerProducts]);

  const refreshCatalogue = useCallback(async () => {
    setIsLoadingCatalogue(true);
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);

    const [pageResult, brandsResult, metaResult, contactResult] =
      await Promise.allSettled([
        fetchProductsPage({ page: 1, perPage: DEFAULT_PAGE_SIZE }),
        fetchDynamicBrands(),
        fetchFilterMetadata(),
        fetchContactConfig(),
      ]);

    if (contactResult.status === 'fulfilled' && contactResult.value) {
      setContactConfig(contactResult.value);
      setRuntimeContactConfig(contactResult.value);
    }

    if (
      brandsResult.status === 'fulfilled' &&
      brandsResult.value &&
      brandsResult.value.length > 0
    ) {
      setBrands(brandsResult.value);
    }

    if (metaResult.status === 'fulfilled' && metaResult.value) {
      setFilterMetadata(metaResult.value);
      if (metaResult.value.brands && metaResult.value.brands.length > 0) {
        setBrands(metaResult.value.brands);
      }
    }

    if (pageResult.status === 'fulfilled') {
      const res = pageResult.value;
      registerProducts(res.products);
      setProducts(res.products);
      setTotalProducts(res.total);
      currentPageRef.current = res.page;
      hasMoreRef.current = res.hasMore;
      setHasMoreProducts(res.hasMore);
      isOfflineRef.current = false;
      setIsOfflineFallback(false);
      cacheDefaultCatalogue(res.products).catch(() => {});
    } else {
      const cached = await loadCachedCatalogue();
      registerProducts(cached);
      setProducts(cached);
      setTotalProducts(cached.length);
      currentPageRef.current = 1;
      hasMoreRef.current = false;
      setHasMoreProducts(false);
      isOfflineRef.current = true;
      setIsOfflineFallback(true);
    }

    setIsLoadingCatalogue(false);
  }, [registerProducts]);

  const loadMoreProducts = useCallback(async () => {
    if (
      isLoadingMoreRef.current ||
      !hasMoreRef.current ||
      isOfflineRef.current
    ) {
      return;
    }

    const nextPage = currentPageRef.current + 1;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);

    try {
      const res = await fetchProductsPage({
        page: nextPage,
        perPage: DEFAULT_PAGE_SIZE,
      });
      registerProducts(res.products);

      if (res.products.length === 0) {
        hasMoreRef.current = false;
        setHasMoreProducts(false);
      } else {
        setProducts((prev) => mergeUniqueProducts(prev, res.products));
        currentPageRef.current = res.page;
        if (res.total !== null) {
          setTotalProducts(res.total);
        }
        hasMoreRef.current = res.hasMore;
        setHasMoreProducts(res.hasMore);
      }
    } catch {
      // Keep already-loaded pages; user can scroll again to retry
    } finally {
      isLoadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [registerProducts]);

  const isInCart = useCallback(
    (productId: string) =>
      cartItems.some((item) => item.product.id === productId),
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

  const brandNames = useMemo(() => brands.map((b) => b.name), [brands]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      products,
      brands,
      brandNames,
      totalProducts,
      hasMoreProducts,
      isLoadingCatalogue,
      isLoadingMore,
      isOfflineFallback,
      refreshCatalogue,
      loadMoreProducts,
      filterMetadata,
      contactConfig,
      registerProducts,
      getProductById,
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
      brands,
      brandNames,
      totalProducts,
      hasMoreProducts,
      isLoadingCatalogue,
      isLoadingMore,
      isOfflineFallback,
      refreshCatalogue,
      loadMoreProducts,
      filterMetadata,
      contactConfig,
      registerProducts,
      getProductById,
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
