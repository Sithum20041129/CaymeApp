import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { ProductImage } from '@/components/ui/ProductImage';
import { useResponsive } from '@/hooks/useResponsive';
import {
  Elevation,
  Palette,
  Radii,
  Spacing,
  Typography,
} from '@/theme/tokens';
import { CatalogProduct } from '@/types/product';

interface ProductCardProps {
  product: CatalogProduct;
  isInCart: boolean;
  onPress: () => void;
  onToggleCart: () => void;
  layout?: 'grid' | 'list';
  compact?: boolean;
  style?: ViewStyle;
}

function getPrimaryCategoryLabel(product: CatalogProduct): string | null {
  const brandLower = product.brand.trim().toLowerCase();
  const nonBrand = product.categories.find(
    (c) => c.trim().toLowerCase() !== brandLower
  );
  return nonBrand ?? null;
}

function getHighlightSpec(product: CatalogProduct): {
  primary: string;
  unit?: string;
} {
  const power = product.specifications.power?.trim();
  const cct = product.specifications.colorTemperature?.trim();
  if (power) {
    return { primary: power, unit: cct ? `· ${cct}` : '/PCS' };
  }
  if (cct) {
    return { primary: cct, unit: '/PCS' };
  }
  return { primary: 'Enquire', unit: '/PCS' };
}

export const ProductCard = React.memo(function ProductCard({
  product,
  isInCart,
  onPress,
  onToggleCart,
  layout = 'grid',
  compact = false,
  style,
}: ProductCardProps) {
  const { scaleFont } = useResponsive();
  const imageUri = product.images[0];
  const categoryLabel = getPrimaryCategoryLabel(product);
  const specHighlight = getHighlightSpec(product);
  const variantCount = product.variants?.length ?? 0;
  const subMetaText =
    variantCount > 0
      ? `(${variantCount} ${variantCount === 1 ? 'specification' : 'specifications'})`
      : (categoryLabel ?? product.brand);

  const primaryTitle = product.productCode || product.productName;
  const showProductName =
    product.productName &&
    product.productName.trim().toLowerCase() !== primaryTitle.trim().toLowerCase();

  if (layout === 'list') {
    return (
      <View style={[styles.listCard, style]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${product.productName}, ${product.brand}`}
          style={({ pressed }) => [styles.listImagePress, pressed && styles.pressed]}
        >
          <ProductImage
            uri={imageUri}
            contentFit="contain"
            transition={180}
            showFallbackLabel
          />
        </Pressable>

        <View style={styles.listBody}>
          <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`View ${product.productName}`}
            style={({ pressed }) => [styles.listMeta, pressed && styles.pressed]}
          >
            <View style={styles.modelRow}>
              <Text style={styles.modelLabel}>Model:</Text>
              <Text style={styles.brandChip} numberOfLines={1}>
                {product.brand}
              </Text>
            </View>
            <Text
              style={[styles.skuTitle, { fontSize: scaleFont(15) }]}
              numberOfLines={1}
            >
              {primaryTitle}
            </Text>
            {showProductName ? (
              <Text style={styles.secondaryName} numberOfLines={1}>
                {product.productName}
              </Text>
            ) : null}
          </Pressable>

          <View style={styles.actionFooter}>
            <View style={styles.specStack}>
              <View style={styles.highlightRow}>
                <Text
                  style={[styles.highlightValue, { fontSize: scaleFont(16) }]}
                  numberOfLines={1}
                >
                  {specHighlight.primary}
                </Text>
                {specHighlight.unit ? (
                  <Text style={styles.highlightUnit} numberOfLines={1}>
                    {specHighlight.unit}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.variantCount} numberOfLines={1}>
                {subMetaText}
              </Text>
            </View>

            <Pressable
              onPress={onToggleCart}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isInCart ? 'Remove from enquiry list' : 'Add to enquiry list'
              }
              style={({ pressed }) => [
                styles.ctaCartBtn,
                isInCart && styles.ctaCartBtnActive,
                pressed && styles.pressed,
              ]}
            >
              <Icon
                name={isInCart ? 'check' : 'cart'}
                size={15}
                color={Palette.buttonText}
              />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, compact && styles.cardCompact, style]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${product.productName}, ${product.brand}`}
        style={({ pressed }) => [
          styles.imageBox,
          compact && styles.imageBoxCompact,
          pressed && styles.pressed,
        ]}
      >
        <ProductImage
          uri={imageUri}
          contentFit="contain"
          transition={180}
          showFallbackLabel={!compact}
          fallbackIconSize={compact ? 18 : 24}
        />
      </Pressable>

      <View style={[styles.meta, compact && styles.metaCompact]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`View ${product.productName}`}
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <View style={styles.modelRow}>
            <Text style={styles.modelLabel}>Model:</Text>
            {!compact ? (
              <Text style={styles.brandChip} numberOfLines={1}>
                {product.brand}
              </Text>
            ) : null}
          </View>

          <Text
            style={[
              styles.skuTitle,
              { fontSize: compact ? 12.5 : scaleFont(14) },
            ]}
            numberOfLines={1}
          >
            {primaryTitle}
          </Text>
        </Pressable>

        <View style={styles.actionFooter}>
          <View style={styles.specStack}>
            <View style={styles.highlightRow}>
              <Text
                style={[
                  styles.highlightValue,
                  { fontSize: compact ? 12.5 : scaleFont(15) },
                ]}
                numberOfLines={1}
              >
                {specHighlight.primary}
              </Text>
              {specHighlight.unit && !compact ? (
                <Text style={styles.highlightUnit} numberOfLines={1}>
                  {specHighlight.unit}
                </Text>
              ) : null}
            </View>
            <Text style={styles.variantCount} numberOfLines={1}>
              {subMetaText}
            </Text>
          </View>

          <Pressable
            onPress={onToggleCart}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              isInCart ? 'Remove from enquiry list' : 'Add to enquiry list'
            }
            style={({ pressed }) => [
              styles.ctaCartBtn,
              compact && styles.ctaCartBtnCompact,
              isInCart && styles.ctaCartBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name={isInCart ? 'check' : 'cart'}
              size={compact ? 13 : 15}
              color={Palette.buttonText}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    overflow: 'hidden',
    ...Elevation.card,
  },
  cardCompact: {
    borderRadius: Radii.sm,
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    overflow: 'hidden',
    padding: Spacing.sm,
    gap: Spacing.sm,
    ...Elevation.card,
  },
  pressed: {
    opacity: 0.82,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: Palette.background,
    padding: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  imageBoxCompact: {
    padding: 6,
  },
  listImagePress: {
    width: 104,
    height: 104,
    borderRadius: Radii.sm,
    backgroundColor: Palette.canvas,
    padding: Spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  listMeta: {
    gap: 2,
  },
  meta: {
    padding: Spacing.sm,
    gap: 4,
  },
  metaCompact: {
    padding: 8,
    gap: 2,
  },
  modelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  modelLabel: {
    ...Typography.micro,
    fontSize: 10,
    color: Palette.textMuted,
  },
  brandChip: {
    ...Typography.micro,
    fontSize: 10,
    color: Palette.textSecondary,
    flexShrink: 1,
    textAlign: 'right',
  },
  skuTitle: {
    ...Typography.h3,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginTop: 1,
  },
  secondaryName: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginTop: 4,
  },
  specStack: {
    flex: 1,
    gap: 1,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
    flexWrap: 'nowrap',
  },
  highlightValue: {
    fontWeight: '700',
    color: Palette.accentPrimary,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  highlightUnit: {
    fontSize: 10,
    fontWeight: '500',
    color: Palette.textSecondary,
    flexShrink: 1,
  },
  variantCount: {
    fontSize: 10,
    lineHeight: 14,
    color: Palette.textMuted,
  },
  ctaCartBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Palette.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ctaCartBtnCompact: {
    width: 26,
    height: 26,
  },
  ctaCartBtnActive: {
    backgroundColor: Palette.accentPrimaryDark,
  },
});
