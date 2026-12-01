import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { ProductImage } from '@/components/ui/ProductImage';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { CatalogProduct } from '@/types/product';

interface ProductCardProps {
  product: CatalogProduct;
  isInCart: boolean;
  onPress: () => void;
  onToggleCart: () => void;
  style?: ViewStyle;
}

function getPrimaryCategoryLabel(product: CatalogProduct): string | null {
  const nonBrand = product.categories.find(
    (c) =>
      c !== 'Cayman Newlight' &&
      c !== 'Hyundai Lighting' &&
      c !== 'Luceva'
  );
  return nonBrand ?? null;
}

export const ProductCard = React.memo(function ProductCard({
  product,
  isInCart,
  onPress,
  onToggleCart,
  style,
}: ProductCardProps) {
  const { scaleFont } = useResponsive();
  const imageUri = product.images[0];
  const categoryLabel = getPrimaryCategoryLabel(product);

  return (
    <View style={[styles.card, style]}>
      <View style={styles.imageBox}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${product.productName}, ${product.brand}`}
          style={({ pressed }) => [styles.imagePress, pressed && styles.pressed]}
        >
          <ProductImage
            uri={imageUri}
            contentFit="contain"
            transition={180}
            showFallbackLabel
          />
        </Pressable>

        <Pressable
          onPress={onToggleCart}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            isInCart ? 'Remove from cart' : 'Add to cart'
          }
          style={[
            styles.cartBtn,
            isInCart && styles.cartBtnActive,
          ]}
        >
          <Icon
            name={isInCart ? 'check' : 'cart'}
            size={16}
            color={isInCart ? Palette.buttonText : Palette.textPrimary}
          />
        </Pressable>
      </View>

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`View ${product.productName}`}
        style={({ pressed }) => [styles.meta, pressed && styles.pressed]}
      >
        <Text
          style={[styles.brand, { fontSize: scaleFont(11) }]}
          numberOfLines={1}
        >
          {product.brand.toUpperCase()}
        </Text>
        <Text
          style={[styles.title, { fontSize: scaleFont(15) }]}
          numberOfLines={1}
        >
          {product.productName}
        </Text>
        <View style={styles.bottomRow}>
          <Text
            style={[styles.code, { fontSize: scaleFont(13) }]}
            numberOfLines={1}
          >
            {product.specifications.power
              ? product.specifications.power
              : product.productCode}
          </Text>
          {categoryLabel && (
            <Text style={styles.categoryTag} numberOfLines={1}>
              {categoryLabel}
            </Text>
          )}
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Palette.background,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: Palette.surfaceSecondary,
    position: 'relative',
  },
  imagePress: {
    width: '100%',
    height: '100%',
    padding: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBtn: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Palette.overlayLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  cartBtnActive: {
    borderColor: Palette.buttonPrimary,
    backgroundColor: Palette.buttonPrimary,
  },
  meta: {
    padding: Spacing.sm,
    gap: 3,
  },
  brand: {
    ...Typography.micro,
    color: Palette.textSecondary,
  },
  title: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginTop: 2,
  },
  code: {
    ...Typography.caption,
    color: Palette.textSecondary,
    flexShrink: 0,
  },
  categoryTag: {
    ...Typography.micro,
    color: Palette.textMuted,
    flexShrink: 1,
    textAlign: 'right',
  },
});
