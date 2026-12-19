import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { useAppState } from '@/context/AppStateContext';
import { useResponsive } from '@/hooks/useResponsive';
import { Palette } from '@/theme/tokens';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { cartCount } = useAppState();
  const { isTablet } = useResponsive();

  const isWeb = Platform.OS === 'web';
  const baseBarHeight = isWeb ? 64 : Platform.OS === 'ios' ? 58 : 66;
  const bottomPad = isWeb ? 8 : Math.max(insets.bottom, 10);

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.accentPrimary,
        tabBarInactiveTintColor: Palette.textSecondary,
        tabBarStyle: {
          backgroundColor: Palette.background,
          borderTopColor: Palette.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: baseBarHeight + insets.bottom,
          paddingBottom: bottomPad,
          paddingTop: isWeb ? 6 : 8,
          elevation: 0,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: isWeb ? 0 : 2,
        },
        tabBarIconStyle: isWeb
          ? {
              flex: 0,
              height: isTablet ? 24 : 22,
              marginBottom: 2,
            }
          : undefined,
        tabBarLabelStyle: {
          fontSize: isTablet ? 12 : 10.5,
          lineHeight: isTablet ? 15 : 13,
          fontWeight: '600',
          letterSpacing: 0.1,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <Icon
              name="home"
              size={isTablet ? 23 : 21}
              color={focused ? Palette.accentPrimary : Palette.textSecondary}
              filled={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Products',
          tabBarIcon: ({ focused }) => (
            <Icon
              name="grid"
              size={isTablet ? 23 : 21}
              color={focused ? Palette.accentPrimary : Palette.textSecondary}
              filled={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Enquiries',
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconWrap}>
              <Icon
                name="cart"
                size={isTablet ? 23 : 21}
                color={focused ? Palette.accentPrimary : Palette.textSecondary}
                filled={focused}
              />
              {cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {cartCount > 99 ? '99+' : cartCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: 'Contact',
          tabBarIcon: ({ focused }) => (
            <Icon
              name="contact"
              size={isTablet ? 23 : 21}
              color={focused ? Palette.accentPrimary : Palette.textSecondary}
              filled={focused}
            />
          ),
        }}
      />

      {/* Hidden nested routes that keep the bottom tab bar visible */}
      <Tabs.Screen name="categories" options={{ tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="product/[id]" options={{ tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="category/[slug]" options={{ tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="brand/[slug]" options={{ tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="about" options={{ tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="privacy" options={{ tabBarItemStyle: { display: 'none' } }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Palette.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Palette.buttonText,
    fontSize: 9,
    fontWeight: '700',
  },
});
