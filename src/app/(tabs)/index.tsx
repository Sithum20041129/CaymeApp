import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  FadeInView,
  SearchPillBar,
  SectionDivider,
} from '@/components/ui/DesignPatterns';
import { Icon } from '@/components/ui/Icon';
import { ProductCard } from '@/components/ui/ProductCard';
import { OfflineBanner } from '@/components/ui/StateViews';
import { COMPANY_CONFIG } from '@/config/company';
import { useAppState } from '@/context/AppStateContext';
import { MAIN_CATEGORIES } from '@/data/catalog';
import { useResponsive } from '@/hooks/useResponsive';
import {
  Elevation,
  Palette,
  Radii,
  Spacing,
  Typography,
} from '@/theme/tokens';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  onPress: () => void;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const heroScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const categoryScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const {
    isTablet,
    numColumns,
    categoryCardSize,
    maxContentWidth,
    scaleFont,
  } = useResponsive();
  const {
    products,
    brands,
    cartCount,
    isInCart,
    toggleQuickCart,
    isOfflineFallback,
  } = useAppState();

  const effectiveContentWidth = isTablet
    ? Math.min(windowWidth, maxContentWidth)
    : windowWidth;
  const slideWidth = Math.max(260, effectiveContentWidth - Spacing.md * 2);
  const carouselHeight = isTablet ? 280 : 210;

  const heroSlides = useMemo<HeroSlide[]>(
    () => [
      {
        id: 'architectural',
        eyebrow: 'ARCHITECTURAL & LED LIGHTING',
        title: 'Light that defines your space.',
        subtitle: 'Residential, commercial & exterior luminaires engineered since 2007.',
        ctaLabel: 'Explore Collection',
        imageUrl: COMPANY_CONFIG.heroImageUrl,
        onPress: () => router.push('/(tabs)/products'),
      },
      {
        id: 'designer',
        eyebrow: 'DESIGNER LUMINAIRES',
        title: 'Precision modern fixtures.',
        subtitle: 'Magnetic tracks, anti-glare downlights, and statement pendants.',
        ctaLabel: 'Browse Products',
        imageUrl: COMPANY_CONFIG.secondaryHeroImageUrl,
        onPress: () => router.push('/(tabs)/products'),
      },
      {
        id: 'commercial',
        eyebrow: 'PROJECT & B2B SUPPLY',
        title: 'Curated lighting brands.',
        subtitle:
          brands.length > 0
            ? `${brands.map((b) => b.name).join(', ')} under one roof.`
            : 'Architectural & commercial lighting brands under one roof.',
        ctaLabel: 'Our Story',
        imageUrl: COMPANY_CONFIG.heroImageUrl,
        onPress: () => router.push('/(tabs)/about'),
      },
    ],
    [brands]
  );

  // Subtle auto-advance for hero carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % heroSlides.length;
        heroScrollRef.current?.scrollTo({
          x: next * slideWidth,
          animated: true,
        });
        return next;
      });
    }, 5500);
    return () => clearInterval(interval);
  }, [heroSlides.length, slideWidth]);

  const handleHeroScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / slideWidth);
    if (index >= 0 && index < heroSlides.length) {
      setActiveSlide(index);
    }
  };

  const featuredProducts = useMemo(() => {
    const target = isTablet ? 8 : 6;
    const perBrand = Math.max(1, Math.ceil(target / Math.max(brands.length, 1)));
    const byBrand: typeof products = [];
    for (const b of brands) {
      byBrand.push(
        ...products.filter((p) => p.brand === b.name).slice(0, perBrand)
      );
    }
    if (byBrand.length < target) {
      const seen = new Set(byBrand.map((p) => p.id));
      for (const p of products) {
        if (!seen.has(p.id)) {
          byBrand.push(p);
          seen.add(p.id);
          if (byBrand.length >= target) break;
        }
      }
    }
    return byBrand.slice(0, target);
  }, [products, brands, isTablet]);

  const containerConstraint = isTablet
    ? {
        maxWidth: maxContentWidth,
        width: '100%' as const,
        alignSelf: 'center' as const,
      }
    : undefined;

  return (
    <View style={styles.screen}>
      {/* A. Top Chrome with Integrated Multimodal Pill Search Bar */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
        <Pressable
          onPress={() => router.push('/(tabs)/about')}
          accessibilityRole="button"
          accessibilityLabel="About Cayman Lighting"
          style={styles.logoBadge}
        >
          <Image
            source={{ uri: COMPANY_CONFIG.logoUrl }}
            style={styles.logo}
            contentFit="contain"
            cachePolicy="memory-disk"
          />
        </Pressable>

        <SearchPillBar
          placeholder="Search for products"
          onPress={() => router.push('/search')}
        />

        <Pressable
          onPress={() => router.push('/(tabs)/cart')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          style={styles.iconBtn}
        >
          <Icon name="cart" size={20} color={Palette.textPrimary} />
          {cartCount > 0 ? (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>
                {cartCount > 9 ? '9+' : cartCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {isOfflineFallback && <OfflineBanner />}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* B. Rounded Hero Carousel with Pagination Dots */}
        <FadeInView style={[styles.carouselSection, containerConstraint]}>
          <View style={[styles.carouselFrame, { height: carouselHeight }]}>
            <ScrollView
              ref={heroScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleHeroScrollEnd}
              scrollEventThrottle={16}
            >
              {heroSlides.map((slide) => (
                <Pressable
                  key={slide.id}
                  onPress={slide.onPress}
                  style={[
                    styles.slideCard,
                    { width: slideWidth, height: carouselHeight },
                  ]}
                >
                  <Image
                    source={{ uri: slide.imageUrl }}
                    style={styles.heroImage}
                    contentFit="cover"
                    transition={250}
                    cachePolicy="memory-disk"
                  />
                  <View style={styles.heroScrim} />
                  <View style={styles.heroOverlay}>
                    <Text style={styles.heroEyebrow}>{slide.eyebrow}</Text>
                    <Text
                      style={[
                        styles.heroTitle,
                        { fontSize: scaleFont(22), lineHeight: scaleFont(28) },
                      ]}
                      numberOfLines={2}
                    >
                      {slide.title}
                    </Text>
                    <Text style={styles.heroSubtitle} numberOfLines={2}>
                      {slide.subtitle}
                    </Text>
                    <View style={styles.heroCta}>
                      <Text style={styles.heroCtaText}>{slide.ctaLabel}</Text>
                      <Icon
                        name="arrowRight"
                        size={14}
                        color={Palette.textPrimary}
                      />
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            {/* Elongated active gold pill + circular inactive dots */}
            <View style={styles.dotsRow} pointerEvents="box-none">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <Pressable
                    key={slide.id}
                    onPress={() => {
                      setActiveSlide(idx);
                      heroScrollRef.current?.scrollTo({
                        x: idx * slideWidth,
                        animated: true,
                      });
                    }}
                    hitSlop={6}
                    accessibilityLabel={`Go to slide ${idx + 1}`}
                    style={[
                      styles.dot,
                      isActive ? styles.dotActive : styles.dotInactive,
                    ]}
                  />
                );
              })}
            </View>
          </View>
        </FadeInView>

        {/* C. Browse by Category */}
        <View style={[styles.section, containerConstraint]}>
          <SectionDivider
            title="Categories"
            actionLabel="All ›"
            onAction={() => router.push('/(tabs)/categories')}
          />

          <View style={styles.sliderWrapper}>
            <ScrollView
              ref={categoryScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {MAIN_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.slug}
                  onPress={() =>
                    router.push({
                      pathname: '/category/[slug]',
                      params: { slug: cat.slug, name: cat.name },
                    })
                  }
                  style={({ pressed }) => [
                    styles.categoryCard,
                    { width: Math.min(categoryCardSize, 98) },
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.categoryImageBox,
                      {
                        width: Math.min(categoryCardSize, 98),
                        height: Math.min(categoryCardSize, 98),
                      },
                    ]}
                  >
                    {cat.imageUrl ? (
                      <Image
                        source={{ uri: cat.imageUrl }}
                        style={styles.categoryImage}
                        contentFit="contain"
                        cachePolicy="memory-disk"
                      />
                    ) : (
                      <Icon name="grid" size={24} color={Palette.textPrimary} />
                    )}
                  </View>
                  <Text
                    style={styles.categoryName}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* D. Our Brands */}
        <View style={[styles.section, containerConstraint]}>
          <SectionDivider title="Our Brands" />
          <View style={styles.brandList}>
            {brands.map((brand) => (
              <Pressable
                key={brand.slug}
                onPress={() =>
                  router.push({
                    pathname: '/brand/[slug]',
                    params: { slug: brand.slug, name: brand.name },
                  })
                }
                style={({ pressed }) => [
                  styles.brandCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.brandInfo}>
                  <Text style={styles.brandName}>{brand.name}</Text>
                  <Text style={styles.brandTagline} numberOfLines={2}>
                    {brand.tagline}
                  </Text>
                </View>
                <Icon
                  name="arrowRight"
                  size={18}
                  color={Palette.accentPrimary}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {/* H. Hot Products 2-Column Elevated Grid */}
        <View style={[styles.section, containerConstraint]}>
          <SectionDivider
            title="Hot Products"
            actionLabel="All ›"
            onAction={() => router.push('/(tabs)/products')}
          />

          <View style={styles.productGrid}>
            {featuredProducts.map((product) => (
              <View
                key={product.id}
                style={{
                  width:
                    numColumns === 4
                      ? '23.8%'
                      : numColumns === 3
                        ? '32%'
                        : '48.5%',
                }}
              >
                <ProductCard
                  product={product}
                  isInCart={isInCart(product.id)}
                  onPress={() => router.push(`/product/${product.id}`)}
                  onToggleCart={() => toggleQuickCart(product)}
                />
              </View>
            ))}
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Palette.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  logoBadge: {
    backgroundColor: Palette.accentPrimary,
    borderRadius: Radii.sm,
    paddingHorizontal: 7,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 30,
    height: 18,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerBadge: {
    position: 'absolute',
    top: 2,
    right: 1,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Palette.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  headerBadgeText: {
    color: Palette.buttonText,
    fontSize: 9,
    fontWeight: '700',
  },
  scrollContent: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  carouselSection: {
    paddingHorizontal: Spacing.md,
  },
  carouselFrame: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Palette.textPrimary,
    ...Elevation.card,
  },
  slideCard: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(12, 12, 12, 0.5)',
  },
  heroOverlay: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    bottom: Spacing.lg,
    gap: 5,
  },
  heroEyebrow: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    color: Palette.accentOnDark,
    letterSpacing: 1.2,
  },
  heroTitle: {
    ...Typography.heroTitle,
    color: Palette.buttonText,
  },
  heroSubtitle: {
    ...Typography.caption,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  heroCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.background,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    marginTop: 4,
  },
  heroCtaText: {
    ...Typography.captionMedium,
    color: Palette.textPrimary,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: Palette.background,
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  section: {
    marginTop: Spacing.lg,
  },
  sliderWrapper: {
    position: 'relative',
  },
  horizontalList: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  categoryCard: {
    gap: 6,
    alignItems: 'center',
  },
  categoryImageBox: {
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...Elevation.card,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryName: {
    ...Typography.captionMedium,
    fontSize: 11.5,
    color: Palette.textPrimary,
    textAlign: 'center',
    width: '100%',
  },
  brandList: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Palette.background,
    borderRadius: Radii.md,
    gap: Spacing.md,
    ...Elevation.card,
  },
  brandInfo: {
    flex: 1,
    gap: 3,
  },
  brandName: {
    ...Typography.h3,
    color: Palette.textPrimary,
  },
  brandTagline: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  pressed: {
    opacity: 0.78,
  },
});
