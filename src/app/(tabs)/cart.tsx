import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { ProductImage } from '@/components/ui/ProductImage';
import { EmptyState } from '@/components/ui/StateViews';
import { useAppState } from '@/context/AppStateContext';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { EnquiryItem } from '@/types/product';
import {
  openMultipleProductEmailEnquiry,
  openMultipleProductEnquiry,
} from '@/utils/whatsapp';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { isTablet, maxContentWidth, scaleFont } = useResponsive();
  const {
    cartItems,
    updateCartQty,
    removeFromCart,
    toggleCartItemEnquiry,
    toggleAllCartEnquiry,
    clearCart,
  } = useAppState();

  const selectedItems = useMemo(
    () => cartItems.filter((item) => item.includedInEnquiry ?? true),
    [cartItems]
  );

  const allSelected =
    cartItems.length > 0 && selectedItems.length === cartItems.length;

  const renderCartItem = ({ item }: { item: EnquiryItem }) => {
    const checked = item.includedInEnquiry ?? true;
    const keyItemNo = item.selectedVariant?.itemNo;

    return (
      <View style={styles.card}>
        {/* Checkbox to include in enquiry */}
        <Pressable
          onPress={() => toggleCartItemEnquiry(item.product.id, keyItemNo)}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={`Include ${item.product.productCode} in enquiry`}
          style={[styles.checkbox, checked && styles.checkboxChecked]}
        >
          {checked ? (
            <Icon name="check" size={14} color={Palette.buttonText} />
          ) : null}
        </Pressable>

        <Pressable
          onPress={() => router.push(`/product/${item.product.id}`)}
          style={({ pressed }) => [styles.imageBox, pressed && styles.pressed]}
        >
          <ProductImage uri={item.product.images[0]} contentFit="contain" />
        </Pressable>

        <View style={styles.info}>
          <Pressable onPress={() => router.push(`/product/${item.product.id}`)}>
            <Text style={[styles.brand, { fontSize: scaleFont(11) }]}>
              {item.product.brand.toUpperCase()}
            </Text>
            <Text
              style={[styles.name, { fontSize: scaleFont(15) }]}
              numberOfLines={1}
            >
              {item.product.productName}
            </Text>
            <Text
              style={[styles.code, { fontSize: scaleFont(13) }]}
              numberOfLines={1}
            >
              {keyItemNo ? `Variant: ${keyItemNo}` : `Code: ${item.product.productCode}`}
            </Text>
          </Pressable>

          <View style={styles.bottomRow}>
            <View style={styles.qtyControls}>
              <Pressable
                onPress={() => updateCartQty(item.product.id, keyItemNo, -1)}
                style={styles.qtyBtn}
                accessibilityLabel="Decrease quantity"
              >
                <Icon name="minus" size={14} color={Palette.textPrimary} />
              </Pressable>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <Pressable
                onPress={() => updateCartQty(item.product.id, keyItemNo, 1)}
                style={styles.qtyBtn}
                accessibilityLabel="Increase quantity"
              >
                <Icon name="plus" size={14} color={Palette.textPrimary} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => removeFromCart(item.product.id, keyItemNo)}
              hitSlop={8}
              accessibilityLabel="Remove from cart"
              style={styles.removeBtn}
            >
              <Icon name="trash" size={16} color={Palette.textSecondary} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
        <View
          style={[
            styles.headerRow,
            isTablet && {
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          <View>
            <Text style={[styles.title, { fontSize: scaleFont(26) }]}>
              Enquiry List
            </Text>
            <Text style={[styles.subtitle, { fontSize: scaleFont(13) }]}>
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} ·{' '}
              {selectedItems.length} selected for quotation
            </Text>
          </View>
          <View style={styles.headerRight}>
            {cartItems.length > 0 && (
              <Pressable onPress={clearCart} hitSlop={8}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {cartItems.length === 0 ? (
        <EmptyState
          icon="cart"
          title="Your enquiry list is empty"
          message="Add lighting products to your enquiry list, select the items you need, and request a quotation via WhatsApp or Email."
          actionLabel="Browse Products"
          onAction={() => router.push('/(tabs)/products')}
        />
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) =>
              `${item.product.id}-${item.selectedVariant?.itemNo ?? 'base'}`
            }
            renderItem={renderCartItem}
            contentContainerStyle={[
              styles.list,
              isTablet && {
                maxWidth: maxContentWidth,
                width: '100%',
                alignSelf: 'center',
              },
            ]}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <Pressable
                onPress={() => toggleAllCartEnquiry(!allSelected)}
                style={styles.selectAllRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    allSelected && styles.checkboxChecked,
                  ]}
                >
                  {allSelected ? (
                    <Icon name="check" size={14} color={Palette.buttonText} />
                  ) : null}
                </View>
                <Text style={styles.selectAllText}>
                  {allSelected
                    ? 'Deselect all from enquiry'
                    : 'Select all for enquiry'}
                </Text>
              </Pressable>
            }
          />

          <View style={styles.footer}>
            <View
              style={[
                styles.footerActions,
                isTablet && {
                  maxWidth: maxContentWidth,
                  width: '100%',
                  alignSelf: 'center',
                },
              ]}
            >
              <PrimaryButton
                label={
                  selectedItems.length > 0
                    ? `WhatsApp (${selectedItems.length})`
                    : 'Select items'
                }
                disabled={selectedItems.length === 0}
                onPress={() => openMultipleProductEnquiry(selectedItems)}
                style={{ flex: 1 }}
                leftIcon={
                  <Icon name="whatsapp" size={18} color={Palette.buttonText} />
                }
              />
              <SecondaryButton
                label="Email"
                disabled={selectedItems.length === 0}
                onPress={() => openMultipleProductEmailEnquiry(selectedItems)}
                style={{ flex: 0.7 }}
                leftIcon={
                  <Icon name="mail" size={17} color={Palette.textPrimary} />
                }
              />
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
    backgroundColor: Palette.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h1,
    color: Palette.textPrimary,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
  },
  compareBtnText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  clearText: {
    ...Typography.captionMedium,
    color: Palette.textSecondary,
    textDecorationLine: 'underline',
  },
  list: {
    padding: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: 96,
  },
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  selectAllText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Palette.background,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.sm,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: Radii.xs,
    borderWidth: 1.5,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Palette.buttonPrimary,
    borderColor: Palette.buttonPrimary,
  },
  imageBox: {
    width: 78,
    height: 78,
    borderRadius: Radii.xs,
    backgroundColor: Palette.surfaceSecondary,
    padding: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  brand: {
    ...Typography.micro,
    color: Palette.textSecondary,
  },
  name: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
  },
  code: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...Typography.bodyMedium,
    color: Palette.textPrimary,
    minWidth: 22,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 4,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Palette.background,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  footerActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
});
