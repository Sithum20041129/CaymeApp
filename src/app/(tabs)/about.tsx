import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/ui/Buttons';
import {
  FadeInView,
  SectionDivider,
} from '@/components/ui/DesignPatterns';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { COMPANY_CONFIG } from '@/config/company';
import { useAppState } from '@/context/AppStateContext';
import {
  Elevation,
  Palette,
  Radii,
  Spacing,
  Typography,
} from '@/theme/tokens';

export default function AboutScreen() {
  const { brands } = useAppState();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="About Cayman Lighting" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <FadeInView>
          <View style={styles.heroWrap}>
            <Image
              source={{ uri: COMPANY_CONFIG.heroImageUrl }}
              style={styles.heroImage}
              contentFit="cover"
              transition={250}
              cachePolicy="memory-disk"
            />
          </View>
        </FadeInView>

        {/* Asymmetric Split Layout: Left Corporate Copy + Right Showroom Graphic */}
        <View style={styles.section}>
          <SectionDivider title="Introduction" />
          <View style={styles.splitCard}>
            <View style={styles.splitTextCol}>
              <Text style={styles.eyebrow}>SINCE 2007</Text>
              <Text style={styles.splitHeading}>
                Architectural LED Lighting Solutions
              </Text>
              <Text style={styles.paragraph}>
                Since 2007, Cayman Lighting has delivered energy-efficient LED lighting across residential, commercial, industrial, indoor, and outdoor environments in Sri Lanka.
              </Text>
              <Text style={styles.paragraph}>
                Our catalogue spans pendants, anti-glare downlights, magnetic tracks, wall sconces, linear profiles, and weather-resistant exterior luminaires.
              </Text>
            </View>
            <View style={styles.splitMediaCol}>
              <Image
                source={{ uri: COMPANY_CONFIG.secondaryHeroImageUrl }}
                style={styles.splitImage}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            </View>
          </View>
        </View>

        {/* Our Brands */}
        <View style={styles.section}>
          <SectionDivider title="Our Brands" />
          <View style={styles.cardStack}>
            {brands.map((brand) => (
              <View key={brand.slug} style={styles.brandBox}>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={styles.brandDesc}>{brand.tagline}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Solutions */}
        <View style={styles.section}>
          <SectionDivider title="Solutions" />
          <View style={styles.solutionsGrid}>
            {[
              'Residential Lighting',
              'Commercial & Office',
              'Indoor Architectural',
              'Outdoor & Landscape',
            ].map((item) => (
              <View key={item} style={styles.solutionItem}>
                <View style={styles.solutionAccentDot} />
                <Text style={styles.solutionText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.ctaSection}>
          <PrimaryButton
            label="Explore Product Catalogue"
            onPress={() => router.replace('/(tabs)/products')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.canvas,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  heroWrap: {
    margin: Spacing.md,
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Palette.background,
    ...Elevation.card,
  },
  heroImage: {
    width: '100%',
    height: 190,
    backgroundColor: Palette.surfaceSecondary,
  },
  section: {
    paddingTop: Spacing.md,
  },
  splitCard: {
    marginHorizontal: Spacing.md,
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    ...Elevation.card,
  },
  splitTextCol: {
    flex: 1.35,
    gap: 6,
  },
  splitMediaCol: {
    width: 118,
    height: 168,
    borderRadius: Radii.sm,
    overflow: 'hidden',
    backgroundColor: Palette.canvas,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  splitImage: {
    width: '100%',
    height: '100%',
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    color: Palette.accentPrimary,
    letterSpacing: 1.2,
  },
  splitHeading: {
    ...Typography.h3,
    color: Palette.textPrimary,
  },
  paragraph: {
    ...Typography.caption,
    lineHeight: 19,
    color: Palette.textSecondary,
  },
  cardStack: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  brandBox: {
    padding: Spacing.md,
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    gap: 4,
    ...Elevation.card,
  },
  brandName: {
    ...Typography.h3,
    color: Palette.textPrimary,
  },
  brandDesc: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  solutionsGrid: {
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.xs,
  },
  solutionItem: {
    width: '48.5%',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Palette.background,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    ...Elevation.card,
  },
  solutionAccentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.accentPrimary,
  },
  solutionText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
    flex: 1,
  },
  ctaSection: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xl,
  },
});
