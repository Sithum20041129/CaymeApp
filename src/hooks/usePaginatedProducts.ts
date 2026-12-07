import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '@/context/AppStateContext';
import {
  DEFAULT_PAGE_SIZE,
  fetchProductsPage,
} from '@/services/catalogService';
import {
  CatalogProduct,
  EMPTY_FILTERS,
  FilterState,
  SortOption,
} from '@/types/product';
import { filterAndSortProducts } from '@/utils/filterProducts';

interface UsePaginatedProductsOptions {
  filters?: FilterState;
  search?: string;
  sortBy?: SortOption;
  perPage?: number;
  enabled?: boolean;
}

export interface UsePaginatedProductsResult {
  items: CatalogProduct[];
  total: number | null;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isOffline: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

interface PaginatedState {
  loadedKey: string;
  items: CatalogProduct[];
  total: number | null;
  hasMore: boolean;
  isOffline: boolean;
}

function appendUnique(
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

export function usePaginatedProducts({
  filters = EMPTY_FILTERS,
  search = '',
  sortBy = 'newest',
  perPage = DEFAULT_PAGE_SIZE,
  enabled = true,
}: UsePaginatedProductsOptions): UsePaginatedProductsResult {
  const { products: cachedDefaultProducts, registerProducts } = useAppState();

  const [state, setState] = useState<PaginatedState>({
    loadedKey: '',
    items: [],
    total: null,
    hasMore: false,
    isOffline: false,
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const pageRef = useRef(0);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const offlineRef = useRef(false);
  const requestSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const fallbackRef = useRef<CatalogProduct[]>(cachedDefaultProducts);

  useEffect(() => {
    fallbackRef.current = cachedDefaultProducts;
  }, [cachedDefaultProducts]);

  const queryKey = useMemo(
    () =>
      JSON.stringify({
        filters,
        search: search.trim(),
        sortBy,
        perPage,
      }),
    [filters, search, sortBy, perPage]
  );

  const queryRef = useRef({ filters, search, sortBy, perPage, queryKey });
  useEffect(() => {
    queryRef.current = { filters, search, sortBy, perPage, queryKey };
  }, [filters, search, sortBy, perPage, queryKey]);

  useEffect(() => {
    if (!enabled) {
      abortRef.current?.abort();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const seq = ++requestSeqRef.current;
    loadingMoreRef.current = false;

    const currentQuery = { filters, search, sortBy, perPage };

    fetchProductsPage(
      {
        page: 1,
        perPage: currentQuery.perPage,
        filters: currentQuery.filters,
        search: currentQuery.search,
        sortBy: currentQuery.sortBy,
      },
      controller.signal
    )
      .then((res) => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        registerProducts(res.products);
        pageRef.current = res.page;
        hasMoreRef.current = res.hasMore;
        offlineRef.current = false;
        setIsLoadingMore(false);
        setState({
          loadedKey: queryKey,
          items: res.products,
          total: res.total,
          hasMore: res.hasMore,
          isOffline: false,
        });
      })
      .catch(() => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        const fallbackFiltered = filterAndSortProducts(
          fallbackRef.current,
          currentQuery.filters,
          currentQuery.search,
          currentQuery.sortBy
        );
        pageRef.current = 1;
        hasMoreRef.current = false;
        offlineRef.current = true;
        setIsLoadingMore(false);
        setState({
          loadedKey: queryKey,
          items: fallbackFiltered,
          total: fallbackFiltered.length,
          hasMore: false,
          isOffline: true,
        });
      });

    return () => {
      controller.abort();
    };
  }, [enabled, queryKey, filters, search, sortBy, perPage, registerProducts]);

  const loadMore = useCallback(async () => {
    if (
      !enabled ||
      loadingMoreRef.current ||
      !hasMoreRef.current ||
      offlineRef.current
    ) {
      return;
    }

    const seq = requestSeqRef.current;
    const nextPage = pageRef.current + 1;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);

    const {
      filters: qFilters,
      search: qSearch,
      sortBy: qSortBy,
      perPage: qPerPage,
    } = queryRef.current;

    try {
      const res = await fetchProductsPage({
        page: nextPage,
        perPage: qPerPage,
        filters: qFilters,
        search: qSearch,
        sortBy: qSortBy,
      });

      if (seq !== requestSeqRef.current) return;

      registerProducts(res.products);
      if (res.products.length === 0) {
        hasMoreRef.current = false;
        setState((prev) => ({ ...prev, hasMore: false }));
      } else {
        pageRef.current = res.page;
        hasMoreRef.current = res.hasMore;
        setState((prev) => ({
          ...prev,
          items: appendUnique(prev.items, res.products),
          total: res.total !== null ? res.total : prev.total,
          hasMore: res.hasMore,
        }));
      }
    } catch {
      // Keep existing pages on transient load-more failure
    } finally {
      if (seq === requestSeqRef.current) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      }
    }
  }, [enabled, registerProducts]);

  const refresh = useCallback(async () => {
    if (!enabled) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const seq = ++requestSeqRef.current;
    loadingMoreRef.current = false;
    setIsLoadingMore(false);
    setIsRefreshing(true);

    const {
      filters: qFilters,
      search: qSearch,
      sortBy: qSortBy,
      perPage: qPerPage,
      queryKey: qKey,
    } = queryRef.current;

    try {
      const res = await fetchProductsPage(
        {
          page: 1,
          perPage: qPerPage,
          filters: qFilters,
          search: qSearch,
          sortBy: qSortBy,
        },
        controller.signal
      );

      if (controller.signal.aborted || seq !== requestSeqRef.current) return;

      registerProducts(res.products);
      pageRef.current = res.page;
      hasMoreRef.current = res.hasMore;
      offlineRef.current = false;
      setState({
        loadedKey: qKey,
        items: res.products,
        total: res.total,
        hasMore: res.hasMore,
        isOffline: false,
      });
    } catch {
      if (controller.signal.aborted || seq !== requestSeqRef.current) return;
      const fallbackFiltered = filterAndSortProducts(
        fallbackRef.current,
        qFilters,
        qSearch,
        qSortBy
      );
      pageRef.current = 1;
      hasMoreRef.current = false;
      offlineRef.current = true;
      setState({
        loadedKey: qKey,
        items: fallbackFiltered,
        total: fallbackFiltered.length,
        hasMore: false,
        isOffline: true,
      });
    } finally {
      if (seq === requestSeqRef.current) {
        setIsRefreshing(false);
      }
    }
  }, [enabled, registerProducts]);

  const isCurrentKey = state.loadedKey === queryKey;

  return {
    items: enabled && isCurrentKey ? state.items : [],
    total: enabled && isCurrentKey ? state.total : null,
    hasMore: enabled && isCurrentKey ? state.hasMore : false,
    isLoading: enabled && !isCurrentKey,
    isLoadingMore: enabled && isCurrentKey ? isLoadingMore : false,
    isRefreshing: enabled ? isRefreshing : false,
    isOffline: enabled && isCurrentKey ? state.isOffline : false,
    loadMore,
    refresh,
  };
}
