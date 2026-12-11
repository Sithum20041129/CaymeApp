import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductCard } from '@/components/ui/ProductCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  EmptyState,
  FullScreenLoader,
  PaginationFooter,
} from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { BRANDS } from '@/data/catalog';
import { usePaginatedProducts } from '@/hooks/usePaginatedProducts';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { BrandName, EMPTY_FILTERS, FilterState } from '@/types/product';

export default function BrandScreen() {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { numColumns, isTablet, maxContentWidth } = useResponsive();
  const { products, filterMetadata, isInCart, toggleQuickCart } = useAppState();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const cardWidth =
    numColumns === 4 ? '23.8%' : numColumns === 3 ? '32%' : '48.5%';

  const brandInfo = useMemo(
    () =>
      BRANDS.find(
        (b) =>
          b.slug === slug ||
          b.name.toLowerCase() === (name ?? '').toLowerCase()
      ),
    [slug, name]
  );

  const brandName = (brandInfo?.name ?? name ?? 'Brand') as BrandName;

  const brandFilters = useMemo<FilterState>(
    () => ({
      ...EMPTY_FILTERS,
      brands: brandInfo ? [brandInfo.name] : [brandName],
      categories: selectedCategory === 'All' ? [] : [selectedCategory],
    }),
    [brandInfo, brandName, selectedCategory]
  );

  const {
    items,
    total,
    hasMore,
    isLoading,
    isLoadingMore,
    isRefreshing,
    loadMore,
    refresh,
  } = usePaginatedProducts({
    filters: brandFilters,
    sortBy: 'newest',
    enabled: true,
  });

  const brandCategories = useMemo(() => {
    const metaSubcats = filterMetadata?.brandSubcategories?.[brandName];
    if (metaSubcats && metaSubcats.length > 0) {
      return ['All', ...metaSubcats];
    }
    const set = new Set<string>();
    products
      .filter((p) => p.brand.toLowerCase() === brandName.toLowerCase())
      .forEach((p) => {
        p.categories.forEach((c) => {
          if (
            c !== 'Cayman Newlight' &&
            c !== 'Hyundai Lighting' &&
            c !== 'Luceva'
          ) {
            set.add(c);
          }
        });
      });
    return ['All', ...Array.from(set).sort()];
  }, [filterMetadata, products, brandName]);

  const countDisplay = total ?? items.length;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={brandName}
        subtitle={
          isLoading && items.length === 0
            ? 'Loading products...'
            : `${countDisplay} ${countDisplay === 1 ? 'product' : 'products'}`
        }
      />

      {isLoading && items.length === 0 ? (
        <FullScreenLoader label="Loading..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon="grid"
          title="No products found"
          message="Explore our full product catalogue."
          actionLabel="All Products"
          onAction={() => router.replace('/(tabs)/products')}
        />
      ) : (
        <FlatList
          key={`brand-grid-${numColumns}`}
          data={items}
          keyExtractor={(item) => item.id}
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
          refreshing={isRefreshing}
          onRefresh={refresh}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            <PaginationFooter
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              loadedCount={items.length}
              totalCount={total}
            />
          }
          ListHeaderComponent={
            brandCategories.length > 1 ? (
              <View style={styles.headerBlock}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterRow}
                >
                  {brandCategories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setSelectedCategory(cat)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <View style={{ width: cardWidth }}>
              <ProductCard
                product={item}
                isInCart={isInCart(item.id)}
                onPress={() => router.push(`/product/${item.id}`)}
                onToggleCart={() => toggleQuickCart(item)}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.canvas,
  },
  headerBlock: {
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  brandHeader: {
    padding: Spacing.md,
    backgroundColor: Palette.surfaceSecondary,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: Spacing.xs,
  },
  logo: {
    width: 88,
    height: 28,
  },
  tagline: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  filterRow: {
    gap: Spacing.xs,
    paddingVertical: 2,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.background,
  },
  filterChipActive: {
    backgroundColor: Palette.buttonPrimary,
    borderColor: Palette.buttonPrimary,
  },
  filterChipText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  filterChipTextActive: {
    color: Palette.buttonText,
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
});
