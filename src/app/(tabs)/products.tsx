import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SearchPillBar,
  TwoDotPulseLoader,
} from '@/components/ui/DesignPatterns';
import { Icon } from '@/components/ui/Icon';
import { ProductCard } from '@/components/ui/ProductCard';
import {
  EmptyState,
  OfflineBanner,
  PaginationFooter,
} from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { BRANDS, MAIN_CATEGORIES, SEED_PRODUCTS } from '@/data/catalog';
import { usePaginatedProducts } from '@/hooks/usePaginatedProducts';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { BrandName, CatalogProduct, SortOption } from '@/types/product';
import { countActiveFilters } from '@/utils/filterProducts';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Default' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
];

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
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

  const handleSelectAllProducts = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      brands: [],
      categories: [],
    }));
  }, [setFilters]);

  const handleSelectBrand = useCallback(
    (brand: BrandName) => {
      setExpandedBrand((prev) => (prev === brand ? brand : brand));
      setFilters((prev) => ({
        ...prev,
        brands: [brand],
        categories: [],
      }));
    },
    [setFilters]
  );

  const handleToggleExpandBrand = useCallback((brand: BrandName) => {
    setExpandedBrand((prev) => (prev === brand ? null : brand));
  }, []);

  const handleSelectBrandSubcategory = useCallback(
    (brand: BrandName, subcategory: string) => {
      setFilters((prev) => ({
        ...prev,
        brands: [brand],
        categories: [subcategory],
      }));
    },
    [setFilters]
  );

  const handleSelectCategory = useCallback(
    (categoryName: string) => {
      setFilters((prev) => ({
        ...prev,
        brands: [],
        categories: [categoryName],
      }));
    },
    [setFilters]
  );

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
    filters.productTypes.forEach((v) =>
      chips.push({ group: 'productTypes', value: v })
    );
    filters.powers.forEach((v) => chips.push({ group: 'powers', value: v }));
    filters.colorTemperatures.forEach((v) =>
      chips.push({ group: 'colorTemperatures', value: v })
    );
    return chips;
  }, [filters]);

  // Responsive columns inside the right detail pane (accounting for persistent ~27% left sidebar)
  const gridColumns =
    windowWidth >= 1120 ? 4 : windowWidth >= 768 ? 3 : 2;
  const activeColumns = viewMode === 'list' ? 1 : gridColumns;
  const isCompactGrid = viewMode === 'grid' && windowWidth < 768;
  const cardWidth =
    activeColumns === 1
      ? '100%'
      : activeColumns === 4
        ? '23.8%'
        : activeColumns === 3
          ? '32%'
          : '48.5%';

  const renderItem = useCallback(
    ({ item }: { item: CatalogProduct }) => (
      <View style={[styles.cardSlot, { width: cardWidth }]}>
        <ProductCard
          product={item}
          layout={viewMode}
          compact={isCompactGrid}
          isInCart={isInCart(item.id)}
          onPress={() => router.push(`/product/${item.id}`)}
          onToggleCart={() => toggleQuickCart(item)}
        />
      </View>
    ),
    [cardWidth, viewMode, isCompactGrid, isInCart, toggleQuickCart]
  );

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? 'Default';

  const modalFilterCount =
    filters.productTypes.length +
    filters.powers.length +
    filters.colorTemperatures.length;
  const isAllSelected =
    filters.brands.length === 0 && filters.categories.length === 0;

  const activeHeading = useMemo(() => {
    if (filters.brands.length > 0 && filters.categories.length > 0) {
      return `${filters.brands[0]} · ${filters.categories[0]}`;
    }
    if (filters.brands.length > 0) return filters.brands[0];
    if (filters.categories.length > 0) return filters.categories[0];
    return 'All Products';
  }, [filters.brands, filters.categories]);

  return (
    <View style={styles.screen}>
      {/* Sticky Top Chrome: Pill Search + View Toggle + Sort/Filter Toolbar */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
        <View style={styles.searchHeaderRow}>
          <SearchPillBar
            placeholder="Search for products"
            value={searchText}
            onChangeText={setSearchText}
          />

          <Pressable
            onPress={() =>
              setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'))
            }
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              viewMode === 'grid'
                ? 'Switch to list view'
                : 'Switch to grid view'
            }
            style={({ pressed }) => [
              styles.viewToggleBtn,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name={viewMode === 'grid' ? 'list' : 'grid'}
              size={19}
              color={Palette.textPrimary}
            />
          </Pressable>
        </View>

        <View style={styles.toolbarRow}>
          <Text
            style={styles.activeHeading}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {activeHeading}
          </Text>

          <View style={styles.toolbarActions}>
            <Pressable
              onPress={() => setSortModalVisible(true)}
              style={({ pressed }) => [
                styles.toolbarItem,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.toolbarText,
                  sortBy !== 'newest' && styles.toolbarTextActive,
                ]}
                numberOfLines={1}
              >
                {currentSortLabel}
              </Text>
              <Icon
                name="chevronDown"
                size={13}
                color={
                  sortBy !== 'newest'
                    ? Palette.accentPrimary
                    : Palette.textSecondary
                }
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/filters')}
              style={({ pressed }) => [
                styles.toolbarFilterBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.toolbarText,
                  modalFilterCount > 0 && styles.toolbarTextActive,
                ]}
              >
                Screen{modalFilterCount > 0 ? ` (${modalFilterCount})` : ''}
              </Text>
              <Icon
                name="filter"
                size={14}
                color={
                  modalFilterCount > 0
                    ? Palette.accentPrimary
                    : Palette.textPrimary
                }
              />
            </Pressable>
          </View>
        </View>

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
                <Icon name="close" size={12} color={Palette.accentPrimary} />
              </Pressable>
            ))}
            <Pressable onPress={resetFilters} style={styles.clearChip}>
              <Text style={styles.clearChipText}>Clear all</Text>
            </Pressable>
          </ScrollView>
        )}
      </View>

      {displayedOffline && <OfflineBanner />}

      {/* Always-Open Master-Detail Split View */}
      <View style={styles.splitContainer}>
        {/* Persistent Left Sidebar: Brands & Categories */}
        <View style={styles.sidebar}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sidebarScroll}
          >
            {/* All Products */}
            <Pressable
              onPress={handleSelectAllProducts}
              accessibilityRole="tab"
              accessibilityState={{ selected: isAllSelected }}
              style={[
                styles.sidebarItem,
                isAllSelected && styles.sidebarItemActive,
              ]}
            >
              {isAllSelected ? <View style={styles.activeGoldBar} /> : null}
              <Text
                style={[
                  styles.sidebarLabel,
                  isAllSelected && styles.sidebarLabelActive,
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                All Products
              </Text>
            </Pressable>

            {/* Brands Section with Expandable Subcategories */}
            <Text style={styles.sidebarSectionLabel}>BRANDS</Text>
            {BRANDS.map((brand) => {
              const isExpanded = expandedBrand === brand.name;
              const subcats = brandSubcategories[brand.name] ?? [];
              const isBrandActive =
                filters.brands.includes(brand.name) &&
                filters.categories.length === 0;

              return (
                <View key={brand.slug}>
                  <View
                    style={[
                      styles.sidebarBrandRow,
                      isBrandActive && styles.sidebarItemActive,
                    ]}
                  >
                    {isBrandActive ? (
                      <View style={styles.activeGoldBar} />
                    ) : null}
                    <Pressable
                      onPress={() => handleSelectBrand(brand.name)}
                      style={styles.sidebarBrandTap}
                    >
                      <Text
                        style={[
                          styles.sidebarLabel,
                          isBrandActive && styles.sidebarLabelActive,
                        ]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {brand.name.replace(' Lighting', '').replace(' Newlight', '')}
                      </Text>
                    </Pressable>
                    {subcats.length > 0 ? (
                      <Pressable
                        onPress={() => handleToggleExpandBrand(brand.name)}
                        hitSlop={6}
                        accessibilityLabel={`Toggle ${brand.name} subcategories`}
                        style={styles.sidebarExpandBtn}
                      >
                        <Icon
                          name={isExpanded ? 'minus' : 'plus'}
                          size={12}
                          color={
                            isBrandActive
                              ? Palette.accentPrimary
                              : Palette.textMuted
                          }
                        />
                      </Pressable>
                    ) : null}
                  </View>

                  {isExpanded && subcats.length > 0 ? (
                    <View style={styles.sidebarSubGroup}>
                      {subcats.map((sub) => {
                        const subActive =
                          filters.brands.includes(brand.name) &&
                          filters.categories.includes(sub);
                        return (
                          <Pressable
                            key={`${brand.slug}-${sub}`}
                            onPress={() =>
                              handleSelectBrandSubcategory(brand.name, sub)
                            }
                            style={[
                              styles.sidebarSubItem,
                              subActive && styles.sidebarItemActive,
                            ]}
                          >
                            {subActive ? (
                              <View style={styles.activeGoldBar} />
                            ) : null}
                            <Text
                              style={[
                                styles.sidebarSubLabel,
                                subActive && styles.sidebarLabelActive,
                              ]}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {sub}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              );
            })}

            {/* Lighting Categories Section */}
            <Text style={styles.sidebarSectionLabel}>CATEGORIES</Text>
            {MAIN_CATEGORIES.map((cat) => {
              const catActive =
                filters.brands.length === 0 &&
                filters.categories.includes(cat.name);
              return (
                <Pressable
                  key={cat.slug}
                  onPress={() => handleSelectCategory(cat.name)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: catActive }}
                  style={[
                    styles.sidebarItem,
                    catActive && styles.sidebarItemActive,
                  ]}
                >
                  {catActive ? <View style={styles.activeGoldBar} /> : null}
                  <Text
                    style={[
                      styles.sidebarLabel,
                      catActive && styles.sidebarLabelActive,
                    ]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Right Scrollable Product Pane (Pure White Merged Surface) */}
        <View style={styles.detailPane}>
          <View style={styles.paneMetaRow}>
            <Text style={styles.paneCountText} numberOfLines={1}>
              {displayedLoading && displayedProducts.length === 0
                ? 'Loading...'
                : `${displayedTotal ?? displayedProducts.length}${
                    displayedTotal === null && displayedHasMore ? '+' : ''
                  } ${(displayedTotal ?? displayedProducts.length) === 1 ? 'item' : 'items'}`}
            </Text>
            {!isAllSelected ? (
              <Pressable onPress={handleSelectAllProducts} hitSlop={8}>
                <Text style={styles.paneResetText}>Show all</Text>
              </Pressable>
            ) : null}
          </View>

          {displayedLoading && displayedProducts.length === 0 ? (
            <TwoDotPulseLoader label={`Loading ${activeHeading}...`} />
          ) : displayedProducts.length === 0 ? (
            <EmptyState
              icon="search"
              title="No matching products"
              message="Try another brand/category or clear active filters."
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
              key={`products-${viewMode}-${activeColumns}`}
              data={displayedProducts}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              numColumns={activeColumns}
              contentContainerStyle={styles.listContent}
              columnWrapperStyle={
                activeColumns > 1 ? styles.columnWrapper : undefined
              }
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
        </View>
      </View>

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
                    <Icon name="check" size={18} color={Palette.accentPrimary} />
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
    paddingBottom: Spacing.xs,
    gap: Spacing.xs,
  },
  searchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  viewToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    backgroundColor: Palette.canvas,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
    gap: Spacing.xs,
  },
  activeHeading: {
    ...Typography.captionMedium,
    fontSize: 13,
    color: Palette.textPrimary,
    flex: 1,
  },
  toolbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  toolbarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  toolbarFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingLeft: Spacing.xs,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: Palette.borderStrong,
  },
  toolbarText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  toolbarTextActive: {
    color: Palette.accentPrimary,
  },
  chipsRow: {
    gap: Spacing.xs,
    paddingTop: 2,
    paddingBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.accentPrimarySoft,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.accentPrimary,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  chipText: {
    ...Typography.captionMedium,
    color: Palette.accentPrimary,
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
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: '27%',
    minWidth: 96,
    maxWidth: 172,
    backgroundColor: Palette.canvas,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: Palette.border,
  },
  sidebarScroll: {
    paddingBottom: Spacing.xxl,
  },
  sidebarSectionLabel: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    color: Palette.textMuted,
    letterSpacing: 0.8,
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 4,
  },
  sidebarItem: {
    position: 'relative',
    paddingVertical: 12,
    paddingHorizontal: 10,
    justifyContent: 'center',
    backgroundColor: Palette.canvas,
  },
  sidebarBrandRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.canvas,
  },
  sidebarBrandTap: {
    flex: 1,
    paddingVertical: 11,
    paddingLeft: 10,
    paddingRight: 4,
  },
  sidebarExpandBtn: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarSubGroup: {
    backgroundColor: '#EFEFEF',
  },
  sidebarSubItem: {
    position: 'relative',
    paddingVertical: 9,
    paddingLeft: 14,
    paddingRight: 8,
  },
  sidebarItemActive: {
    backgroundColor: Palette.background,
  },
  activeGoldBar: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: Palette.accentPrimary,
  },
  sidebarLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: Palette.textSecondary,
  },
  sidebarSubLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '400',
    color: Palette.textSecondary,
  },
  sidebarLabelActive: {
    color: Palette.accentPrimary,
    fontWeight: '700',
  },
  detailPane: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  paneMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.xs,
    paddingBottom: 4,
  },
  paneCountText: {
    fontSize: 11.5,
    color: Palette.textMuted,
  },
  paneResetText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Palette.accentPrimary,
  },
  listContent: {
    paddingHorizontal: Spacing.xs,
    paddingTop: 4,
    paddingBottom: Spacing.xl,
  },
  cardSlot: {
    marginBottom: Spacing.xs,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.78,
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
    paddingBottom: Spacing.xl,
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
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
  },
  sortOptionText: {
    ...Typography.body,
    color: Palette.textPrimary,
  },
  sortOptionTextActive: {
    color: Palette.accentPrimary,
    fontWeight: '700',
  },
});
