import React, { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';

/**
 * Centered Line Divider (`— Section Title —`)
 * Separates editorial and catalog sections cleanly over a neutral canvas.
 */
export function SectionDivider({
  title,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.dividerWrap, style]}>
      <View style={styles.dividerCenter}>
        <View style={styles.dividerRule} />
        <Text style={styles.dividerTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.dividerRule} />
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          accessibilityRole="button"
          style={styles.dividerAction}
        >
          <Text style={styles.dividerActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Clean Pill Search Bar (`Search for products`)
 * Supports both tap-to-navigate trigger mode and interactive TextInput mode.
 */
export function SearchPillBar({
  placeholder = 'Search for products',
  value,
  onChangeText,
  onSubmitEditing,
  onPress,
  style,
}: {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const isInteractive = typeof onChangeText === 'function';

  return (
    <View style={[styles.pillRow, style]}>
      {isInteractive ? (
        <View style={styles.pillContainer}>
          <Icon name="search" size={16} color={Palette.textSecondary} />
          <TextInput
            value={value}
            onChangeText={onChangeText}
            onSubmitEditing={onSubmitEditing}
            placeholder={placeholder}
            placeholderTextColor={Palette.textMuted}
            style={styles.pillInput}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {value && value.length > 0 ? (
            <Pressable
              onPress={() => onChangeText('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <Icon name="close" size={15} color={Palette.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable
          onPress={onPress}
          accessibilityRole="search"
          accessibilityLabel={placeholder}
          style={({ pressed }) => [
            styles.pillContainer,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="search" size={16} color={Palette.textSecondary} />
          <Text style={styles.pillPlaceholder} numberOfLines={1}>
            {placeholder}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/**
 * Inline Asynchronous Two-Dot Pulse Loader (gold + muted gray)
 * Used inside split panes when switching categories without flashing the whole screen.
 */
export function TwoDotPulseLoader({ label }: { label?: string }) {
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 420,
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 420,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const dot1Opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.35],
  });
  const dot2Opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });
  const dot1Scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1.15, 0.85],
  });
  const dot2Scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.15],
  });

  return (
    <View style={styles.pulseWrap}>
      <View style={styles.pulseRow}>
        <Animated.View
          style={[
            styles.pulseDot,
            styles.pulseDotGold,
            { opacity: dot1Opacity, transform: [{ scale: dot1Scale }] },
          ]}
        />
        <Animated.View
          style={[
            styles.pulseDot,
            styles.pulseDotGray,
            { opacity: dot2Opacity, transform: [{ scale: dot2Scale }] },
          ]}
        />
      </View>
      {label ? <Text style={styles.pulseLabel}>{label}</Text> : null}
    </View>
  );
}

/**
 * Smooth launch fade-in wrapper for hero banners and editorial modules.
 */
export function FadeInView({
  children,
  delay = 0,
  duration = 300,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const anim = Animated.timing(opacity, {
      toValue: 1,
      duration,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    });
    anim.start();
    return () => anim.stop();
  }, [opacity, delay, duration]);

  return (
    <Animated.View style={[{ opacity }, style]}>{children}</Animated.View>
  );
}

const styles = StyleSheet.create({
  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    minHeight: 28,
  },
  dividerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dividerRule: {
    width: 24,
    height: 1.5,
    backgroundColor: Palette.borderStrong,
    borderRadius: 1,
  },
  dividerTitle: {
    ...Typography.h3,
    color: Palette.textPrimary,
    letterSpacing: 0.4,
  },
  dividerAction: {
    position: 'absolute',
    right: Spacing.md,
    paddingVertical: 4,
  },
  dividerActionText: {
    ...Typography.captionMedium,
    color: Palette.accentPrimary,
  },

  pillRow: {
    flex: 1,
  },
  pillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.canvas,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 14,
    height: 38,
    gap: 8,
  },
  pillInput: {
    flex: 1,
    ...Typography.body,
    color: Palette.textPrimary,
    paddingVertical: 0,
  },
  pillPlaceholder: {
    flex: 1,
    ...Typography.caption,
    fontSize: 13,
    color: Palette.textMuted,
  },
  pillRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pressed: {
    opacity: 0.78,
  },

  pulseWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: 8,
  },
  pulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulseDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  pulseDotGold: {
    backgroundColor: Palette.accentPrimary,
  },
  pulseDotGray: {
    backgroundColor: Palette.borderStrong,
  },
  pulseLabel: {
    ...Typography.micro,
    color: Palette.textMuted,
  },
});
