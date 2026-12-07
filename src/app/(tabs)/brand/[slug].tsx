import { Image } from 'expo-image';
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
import { EmptyState } from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { BRANDS } from '@/data/catalog';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { productMatchesCategory } from '@/utils/filterProducts';

export default function BrandScreen() {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { numColumns, isTablet, maxContentWidth } = useResponsive();
  const { products, isInCart, toggleQuickCart } = useAppState();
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

  const brandName = brandInfo?.name ?? name ?? 'Brand';

  const brandProducts = useMemo(
    () =>
      products.filter(
        (p) => p.brand.toLowerCase() === brandName.toLowerCase()
      ),
    [products, brandName]
  );

  const brandCategories = useMemo(() => {
    const set = new Set<string>();
    brandProducts.forEach((p) => {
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
  }, [brandProducts]);

  const items = useMemo(() => {
    if (selectedCategory === 'All') return brandProducts;
    return brandProducts.filter((p) =>
      productMatchesCategory(p, selectedCategory)
    );
  }, [brandProducts, selectedCategory]);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={brandName}
        subtitle={`${items.length} ${items.length === 1 ? 'product' : 'products'}`}
      />

      {brandProducts.length === 0 ? (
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
    backgroundColor: Palette.background,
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
