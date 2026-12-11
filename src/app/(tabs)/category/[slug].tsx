import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ProductCard } from '@/components/ui/ProductCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  EmptyState,
  FullScreenLoader,
  PaginationFooter,
} from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { MAIN_CATEGORIES } from '@/data/catalog';
import { usePaginatedProducts } from '@/hooks/usePaginatedProducts';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Spacing, Typography } from '@/theme/tokens';
import { EMPTY_FILTERS, FilterState } from '@/types/product';

export default function CategoryScreen() {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { numColumns, isTablet, maxContentWidth } = useResponsive();
  const { isInCart, toggleQuickCart } = useAppState();
  const cardWidth =
    numColumns === 4 ? '23.8%' : numColumns === 3 ? '32%' : '48.5%';

  const categoryInfo = useMemo(
    () => MAIN_CATEGORIES.find((c) => c.slug === slug),
    [slug]
  );

  const displayName = name || categoryInfo?.name || slug || 'Category';

  const categoryFilters = useMemo<FilterState>(
    () => ({
      ...EMPTY_FILTERS,
      categories: [displayName],
    }),
    [displayName]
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
    filters: categoryFilters,
    sortBy: 'newest',
    enabled: true,
  });

  const countDisplay = total ?? items.length;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={displayName}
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
          title="No products in this category"
          message="Browse the full catalogue or try another lighting category."
          actionLabel="View All Products"
          onAction={() => router.replace('/(tabs)/products')}
        />
      ) : (
        <FlatList
          key={`cat-grid-${numColumns}`}
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          contentContainerStyle={[
            styles.listContent,
            isTablet && { maxWidth: maxContentWidth, width: '100%', alignSelf: 'center' },
          ]}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          refreshing={isRefreshing}
          onRefresh={refresh}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            categoryInfo?.description ? (
              <Text style={styles.description}>{categoryInfo.description}</Text>
            ) : undefined
          }
          ListFooterComponent={
            <PaginationFooter
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              loadedCount={items.length}
              totalCount={total}
            />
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
  description: {
    ...Typography.body,
    color: Palette.textSecondary,
    marginBottom: Spacing.md,
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  cardWrap: {
    width: '48.5%',
  },
});
