import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { ProductCard } from '@/components/ui/ProductCard';
import {
  EmptyState,
  LoadingGrid,
  OfflineBanner,
  PaginationFooter,
} from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { BRANDS, SEED_PRODUCTS } from '@/data/catalog';
import { usePaginatedProducts } from '@/hooks/usePaginatedProducts';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { BrandName, CatalogProduct, SortOption } from '@/types/product';
import { countActiveFilters } from '@/utils/filterProducts';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
];

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const { numColumns, isTablet, maxContentWidth, scaleFont } = useResponsive();
  const {
    products,
    totalProducts,
    hasMoreProducts,
    isLoadingCatalogue,
    isLoadingMore,
    isOfflineFallback,
    refreshCatalogue,
    loadMoreProducts,
    filterMetadata,
    filters,
    setFilters,
    resetFilters,
    sortBy,
    setSortBy,
    isInCart,
    toggleQuickCart,
  } = useAppState();

  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [expandedBrand, setExpandedBrand] = useState<BrandName | null>(
    'Cayman Newlight'
  );

  useEffect(() => {
    const trimmed = searchText.trim();
    const delay = trimmed ? 300 : 0;
    const timer = setTimeout(() => setDebouncedSearch(trimmed), delay);
    return () => clearTimeout(timer);
  }, [searchText]);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const isBackendFilteredQuery =
    activeFilterCount > 0 ||
    debouncedSearch.length > 0 ||
    sortBy !== 'newest';

  const filteredQuery = usePaginatedProducts({
    filters,
    search: debouncedSearch,
    sortBy,
    enabled: isBackendFilteredQuery,
  });

  const displayedProducts = isBackendFilteredQuery
    ? filteredQuery.items
    : products;
  const displayedTotal = isBackendFilteredQuery
    ? filteredQuery.total
    : totalProducts;
  const displayedHasMore = isBackendFilteredQuery
    ? filteredQuery.hasMore
    : hasMoreProducts;
  const displayedLoading = isBackendFilteredQuery
    ? filteredQuery.isLoading
    : isLoadingCatalogue;
  const displayedRefreshing = isBackendFilteredQuery
    ? filteredQuery.isRefreshing
    : isLoadingCatalogue && products.length > 0;
  const displayedLoadingMore = isBackendFilteredQuery
    ? filteredQuery.isLoadingMore
    : isLoadingMore;
  const displayedOffline = isBackendFilteredQuery
    ? filteredQuery.isOffline
    : isOfflineFallback;

  const handleLoadMore = useCallback(() => {
    if (isBackendFilteredQuery) {
      filteredQuery.loadMore();
    } else {
      loadMoreProducts();
    }
  }, [isBackendFilteredQuery, filteredQuery, loadMoreProducts]);

  const handleRefresh = useCallback(() => {
    if (isBackendFilteredQuery) {
      filteredQuery.refresh();
    } else {
      refreshCatalogue();
    }
  }, [isBackendFilteredQuery, filteredQuery, refreshCatalogue]);

  // Extract subcategories per brand from backend metadata (all products) or local fallback
  const brandSubcategories = useMemo(() => {
    if (filterMetadata?.brandSubcategories) {
      return filterMetadata.brandSubcategories;
    }
    const source = products.length > 0 ? products : SEED_PRODUCTS;
    const map: Record<BrandName, string[]> = {
      'Cayman Newlight': [],
      'Hyundai Lighting': [],
      Luceva: [],
    };
    BRANDS.forEach((b) => {
      const catSet = new Set<string>();
      source
        .filter((p) => p.brand === b.name)
        .forEach((p) => {
          p.categories.forEach((c) => {
            if (
              c !== 'Cayman Newlight' &&
              c !== 'Hyundai Lighting' &&
              c !== 'Luceva'
            ) {
              catSet.add(c);
            }
          });
        });
      map[b.name] = Array.from(catSet).sort();
    });
    return map;
  }, [filterMetadata, products]);

  const handleSelectBrandAll = useCallback(
    (brand: BrandName) => {
      setFilters((prev) => ({
        ...prev,
        brands: [brand],
        categories: [],
      }));
      setSidePanelOpen(false);
    },
    [setFilters]
  );

  const handleSelectSubcategory = useCallback(
    (brand: BrandName, subcategory: string) => {
      setFilters((prev) => ({
        ...prev,
        brands: [brand],
        categories: [subcategory],
      }));
      setSidePanelOpen(false);
    },
    [setFilters]
  );

  const handleSelectAllProducts = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      brands: [],
      categories: [],
    }));
    setSidePanelOpen(false);
  }, [setFilters]);

  const removeChip = useCallback(
    (
      group:
        | 'categories'
        | 'brands'
        | 'productTypes'
        | 'powers'
        | 'colorTemperatures'
        | 'voltages',
      value: string
    ) => {
      setFilters((prev) => ({
        ...prev,
        [group]:
          group === 'brands'
            ? prev.brands.filter((b) => b !== (value as BrandName))
            : (prev[group] as string[]).filter((item) => item !== value),
      }));
    },
    [setFilters]
  );

  const activeChips = useMemo(() => {
    const chips: {
      group:
        | 'categories'
        | 'brands'
        | 'productTypes'
        | 'powers'
        | 'colorTemperatures'
        | 'voltages';
      value: string;
    }[] = [];
    filters.brands.forEach((v) => chips.push({ group: 'brands', value: v }));
    filters.categories.forEach((v) =>
      chips.push({ group: 'categories', value: v })
    );
    filters.productTypes.forEach((v) =>
      chips.push({ group: 'productTypes', value: v })
    );
    filters.powers.forEach((v) => chips.push({ group: 'powers', value: v }));
    filters.colorTemperatures.forEach((v) =>
      chips.push({ group: 'colorTemperatures', value: v })
    );
    return chips;
  }, [filters]);

  const cardWidth =
    numColumns === 4 ? '23.8%' : numColumns === 3 ? '32%' : '48.5%';

  const renderItem = useCallback(
    ({ item }: { item: CatalogProduct }) => (
      <View style={{ width: cardWidth }}>
        <ProductCard
          product={item}
          isInCart={isInCart(item.id)}
          onPress={() => router.push(`/product/${item.id}`)}
          onToggleCart={() => toggleQuickCart(item)}
        />
      </View>
    ),
    [cardWidth, isInCart, toggleQuickCart]
  );

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? 'Newest';

  const modalFilterCount =
    filters.productTypes.length +
    filters.powers.length +
    filters.colorTemperatures.length;

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { fontSize: scaleFont(26) }]}>
            Products
          </Text>
          <Text style={[styles.countText, { fontSize: scaleFont(13) }]}>
            {displayedLoading && displayedProducts.length === 0
              ? 'Loading...'
              : `${displayedTotal ?? displayedProducts.length}${
                  displayedTotal === null && displayedHasMore ? '+' : ''
                } ${(displayedTotal ?? displayedProducts.length) === 1 ? 'item' : 'items'}`}
          </Text>
        </View>

        {/* Search Input */}
        <View style={styles.searchBar}>
          <Icon name="search" size={17} color={Palette.textSecondary} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search by code, name, brand or wattage"
            placeholderTextColor={Palette.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          {searchText.length > 0 && (
            <Pressable
              onPress={() => setSearchText('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <Icon name="close" size={16} color={Palette.textSecondary} />
            </Pressable>
          )}
        </View>

        {/* Side Panel, Filter & Sort Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setSidePanelOpen(true)}
            style={({ pressed }) => [
              styles.controlBtn,
              (filters.brands.length > 0 || filters.categories.length > 0) &&
                styles.controlBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name="grid"
              size={15}
              color={
                filters.brands.length > 0 || filters.categories.length > 0
                  ? Palette.buttonText
                  : Palette.textPrimary
              }
            />
            <Text
              style={[
                styles.controlBtnText,
                (filters.brands.length > 0 || filters.categories.length > 0) &&
                  styles.controlBtnTextActive,
              ]}
            >
              Brands
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/filters')}
            style={({ pressed }) => [
              styles.controlBtn,
              modalFilterCount > 0 && styles.controlBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name="filter"
              size={15}
              color={
                modalFilterCount > 0
                  ? Palette.buttonText
                  : Palette.textPrimary
              }
            />
            <Text
              style={[
                styles.controlBtnText,
                modalFilterCount > 0 && styles.controlBtnTextActive,
              ]}
            >
              Filter{modalFilterCount > 0 ? ` (${modalFilterCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSortModalVisible(true)}
            style={({ pressed }) => [
              styles.controlBtn,
              pressed && styles.pressed,
            ]}
          >
            <Icon name="sort" size={15} color={Palette.textPrimary} />
            <Text style={styles.controlBtnText}>Sort: {currentSortLabel}</Text>
          </Pressable>
        </View>

        {/* Removable Active Filter Chips */}
        {activeChips.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {activeChips.map((chip) => (
              <Pressable
                key={`${chip.group}-${chip.value}`}
                onPress={() => removeChip(chip.group, chip.value)}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{chip.value}</Text>
                <Icon name="close" size={12} color={Palette.textSecondary} />
              </Pressable>
            ))}
            <Pressable onPress={resetFilters} style={styles.clearChip}>
              <Text style={styles.clearChipText}>Clear all</Text>
            </Pressable>
          </ScrollView>
        )}
      </View>

      {displayedOffline && <OfflineBanner />}

      {/* Product Grid */}
      {displayedLoading && displayedProducts.length === 0 ? (
        <LoadingGrid count={6} />
      ) : displayedProducts.length === 0 ? (
        <EmptyState
          icon="search"
          title="No matching products"
          message="Try adjusting your search query or clearing some active filters."
          actionLabel={
            activeFilterCount > 0 || searchText ? 'Reset Filters' : undefined
          }
          onAction={() => {
            resetFilters();
            setSearchText('');
          }}
        />
      ) : (
        <FlatList
          key={`products-grid-${numColumns}`}
          data={displayedProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={numColumns}
          contentContainerStyle={[
            styles.listContent,
            isTablet && {
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          refreshing={displayedRefreshing}
          onRefresh={handleRefresh}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            <PaginationFooter
              isLoadingMore={displayedLoadingMore}
              hasMore={displayedHasMore}
              loadedCount={displayedProducts.length}
              totalCount={displayedTotal}
            />
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
        />
      )}

      {/* Side Panel Drawer (Brands with Expandable Subcategories) */}
      <Modal
        visible={sidePanelOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSidePanelOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <View
            style={[
              styles.drawerPanel,
              { paddingTop: Math.max(insets.top, Spacing.md) },
            ]}
          >
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Brands &amp; Categories</Text>
              <Pressable
                onPress={() => setSidePanelOpen(false)}
                hitSlop={10}
                accessibilityLabel="Close side panel"
              >
                <Icon name="close" size={20} color={Palette.textPrimary} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.drawerScroll}
            >
              <Pressable
                onPress={handleSelectAllProducts}
                style={[
                  styles.allProductsRow,
                  filters.brands.length === 0 &&
                    filters.categories.length === 0 &&
                    styles.drawerItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.allProductsText,
                    filters.brands.length === 0 &&
                      filters.categories.length === 0 &&
                      styles.drawerItemTextActive,
                  ]}
                >
                  All Products
                </Text>
              </Pressable>

              {BRANDS.map((brand) => {
                const isExpanded = expandedBrand === brand.name;
                const subcats = brandSubcategories[brand.name] ?? [];
                const isBrandSelected =
                  filters.brands.includes(brand.name) &&
                  filters.categories.length === 0;

                return (
                  <View key={brand.slug} style={styles.drawerBrandBlock}>
                    <Pressable
                      onPress={() =>
                        setExpandedBrand(isExpanded ? null : brand.name)
                      }
                      style={styles.drawerBrandHeader}
                    >
                      <Text style={styles.drawerBrandName}>{brand.name}</Text>
                      <Icon
                        name={isExpanded ? 'minus' : 'plus'}
                        size={16}
                        color={Palette.textSecondary}
                      />
                    </Pressable>

                    {isExpanded && (
                      <View style={styles.drawerSubList}>
                        <Pressable
                          onPress={() => handleSelectBrandAll(brand.name)}
                          style={[
                            styles.drawerSubItem,
                            isBrandSelected && styles.drawerItemActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.drawerSubText,
                              isBrandSelected && styles.drawerItemTextActive,
                            ]}
                          >
                            All {brand.name}
                          </Text>
                        </Pressable>

                        {subcats.map((sub) => {
                          const selected =
                            filters.brands.includes(brand.name) &&
                            filters.categories.includes(sub);
                          return (
                            <Pressable
                              key={`${brand.slug}-${sub}`}
                              onPress={() =>
                                handleSelectSubcategory(brand.name, sub)
                              }
                              style={[
                                styles.drawerSubItem,
                                selected && styles.drawerItemActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.drawerSubText,
                                  selected && styles.drawerItemTextActive,
                                ]}
                              >
                                {sub}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>

          <Pressable
            style={styles.drawerBackdrop}
            onPress={() => setSidePanelOpen(false)}
          />
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSortModalVisible(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Sort Products</Text>
            {SORT_OPTIONS.map((opt) => {
              const selected = sortBy === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setSortBy(opt.value);
                    setSortModalVisible(false);
                  }}
                  style={styles.sortOption}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      selected && styles.sortOptionTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {selected && (
                    <Icon name="check" size={18} color={Palette.textPrimary} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    backgroundColor: Palette.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    ...Typography.h1,
    color: Palette.textPrimary,
  },
  countText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surfaceSecondary,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.sm,
    height: 42,
    gap: Spacing.xs,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Palette.textPrimary,
    paddingVertical: 0,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.background,
  },
  controlBtnActive: {
    backgroundColor: Palette.buttonPrimary,
    borderColor: Palette.buttonPrimary,
  },
  controlBtnText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  controlBtnTextActive: {
    ...Typography.captionMedium,
    color: Palette.buttonText,
  },
  chipsRow: {
    gap: Spacing.xs,
    paddingTop: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.surfaceSecondary,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingVertical: 5,
    paddingHorizontal: Spacing.sm,
  },
  chipText: {
    ...Typography.caption,
    color: Palette.textPrimary,
  },
  clearChip: {
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  clearChipText: {
    ...Typography.captionMedium,
    color: Palette.textSecondary,
    textDecorationLine: 'underline',
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  pressed: {
    opacity: 0.78,
  },
  drawerOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Palette.overlayDark,
  },
  drawerPanel: {
    width: 300,
    maxWidth: '82%',
    backgroundColor: Palette.background,
    height: '100%',
    borderRightWidth: 1,
    borderRightColor: Palette.border,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  drawerBackdrop: {
    flex: 1,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  drawerTitle: {
    ...Typography.h3,
    color: Palette.textPrimary,
  },
  drawerScroll: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xs,
  },
  allProductsRow: {
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.xs,
  },
  allProductsText: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
  },
  drawerBrandBlock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
    paddingTop: Spacing.xs,
  },
  drawerBrandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: Spacing.xs,
  },
  drawerBrandName: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
  },
  drawerSubList: {
    paddingLeft: Spacing.sm,
    gap: 2,
    paddingBottom: Spacing.xs,
  },
  drawerSubItem: {
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.xs,
  },
  drawerSubText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  drawerItemActive: {
    backgroundColor: Palette.buttonPrimary,
  },
  drawerItemTextActive: {
    color: Palette.buttonText,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Palette.overlayDark,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.background,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xs,
  },
  modalTitle: {
    ...Typography.h3,
    color: Palette.textPrimary,
    marginBottom: Spacing.xs,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  sortOptionText: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  sortOptionTextActive: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
  },
});
