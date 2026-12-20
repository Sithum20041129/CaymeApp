import { Image, ImageContentFit } from 'expo-image';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Palette, Spacing, Typography } from '@/theme/tokens';

const WSRV_ORIGIN = 'https://wsrv.nl';
const ALLOWED_WP_HOST = 'caymelighting.com';
const DEFAULT_CARD_WIDTH = 600;

interface ProductImageProps {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  transition?: number;
  maxWidth?: number;
  fallbackIconSize?: number;
  showFallbackLabel?: boolean;
}

/**
 * Unwraps `/api/image?url=...` proxy URLs (and upgrades insecure http://)
 * to recover the canonical HTTPS WordPress source image URL.
 */
function extractCanonicalSourceUrl(rawUri: string): string | null {
  try {
    const parsed = new URL(rawUri);

    // Unwrap cayme-api /api/image?url=... (avoids an extra 302 redirect hop on iOS)
    if (parsed.pathname === '/api/image') {
      const inner = parsed.searchParams.get('url');
      if (inner) {
        return extractCanonicalSourceUrl(inner);
      }
      return null;
    }

    // Already a wsrv.nl URL — keep its inner source if present
    if (parsed.hostname === 'wsrv.nl' || parsed.hostname.endsWith('.wsrv.nl')) {
      const inner = parsed.searchParams.get('url');
      if (inner) {
        return extractCanonicalSourceUrl(inner);
      }
      return null;
    }

    if (
      parsed.hostname === ALLOWED_WP_HOST ||
      parsed.hostname.endsWith(`.${ALLOWED_WP_HOST}`)
    ) {
      return rawUri.replace(/^http:\/\//i, 'https://');
    }

    return null;
  } catch {
    return null;
  }
}

function isSvgUrl(url: string): boolean {
  const pathOnly = url.toLowerCase().split('?')[0];
  return pathOnly.endsWith('.svg');
}

function isJpegUrl(url: string): boolean {
  const pathOnly = url.toLowerCase().split('?')[0];
  return pathOnly.endsWith('.jpg') || pathOnly.endsWith('.jpeg');
}

function buildWsrvImageUrl(
  sourceUrl: string,
  width: number,
  format: 'png' | 'jpg',
  options?: { flattenWhiteBg?: boolean; retryToken?: number }
): string {
  const safeWidth = Math.min(Math.max(Math.round(width), 120), 1600);
  const params = new URLSearchParams();
  params.set('url', sourceUrl);
  params.set('w', String(safeWidth));
  params.set('we', '1');
  params.set('output', format);
  if (format === 'jpg') {
    params.set('q', '85');
    if (options?.flattenWhiteBg) {
      params.set('bg', 'ffffff');
    }
  }
  if (options?.retryToken) {
    params.set('t', String(options.retryToken));
  }
  return `${WSRV_ORIGIN}/?${params.toString()}`;
}

/**
 * Builds a prioritized, iOS/Android-safe list of candidate image URLs:
 * 1. Direct wsrv.nl rasterized PNG (or JPEG for .jpg) — zero 302 redirect hop,
 *    handles Canva masked SVGs (like PD-P98722), WebP, and oversized PNGs.
 * 2. Lightweight white-flattened sRGB JPEG via wsrv.nl (~10-40KB) — guaranteed
 *    decodable by iOS CGImage/UIImage and recovers from slow cold PNG timeouts.
 * 3. Direct WordPress URL for raster formats (PNG/JPG), or a final wsrv.nl retry
 *    for SVGs once the upstream cache has warmed.
 */
function buildImageCandidates(uri: string, maxWidth: number): string[] {
  const canonicalWpUrl = extractCanonicalSourceUrl(uri);
  if (!canonicalWpUrl) {
    return [uri];
  }

  const preferJpg = isJpegUrl(canonicalWpUrl);
  const svgSource = isSvgUrl(canonicalWpUrl);
  const candidates: string[] = [];

  // Tier 1: Direct wsrv.nl (preserves transparency for SVG/PNG/WebP, no 302 hop)
  candidates.push(
    buildWsrvImageUrl(canonicalWpUrl, maxWidth, preferJpg ? 'jpg' : 'png')
  );

  // Tier 2: Compact sRGB JPEG fallback (smaller, faster, universally accepted by iOS)
  const fallbackWidth = Math.min(maxWidth, 640);
  candidates.push(
    buildWsrvImageUrl(canonicalWpUrl, fallbackWidth, 'jpg', {
      flattenWhiteBg: true,
    })
  );

  // Tier 3: Direct WordPress URL for standard raster images, or final warm wsrv.nl retry for SVG/WebP
  if (!svgSource && !canonicalWpUrl.toLowerCase().split('?')[0].endsWith('.webp')) {
    candidates.push(canonicalWpUrl);
  } else {
    candidates.push(
      buildWsrvImageUrl(canonicalWpUrl, fallbackWidth, 'png', {
        retryToken: 1,
      })
    );
  }

  return Array.from(new Set(candidates));
}

export function ProductImage({
  uri,
  style,
  contentFit = 'contain',
  transition = 180,
  maxWidth = DEFAULT_CARD_WIDTH,
  fallbackIconSize = 24,
  showFallbackLabel = false,
}: ProductImageProps) {
  const candidates = useMemo(
    () => (uri ? buildImageCandidates(uri, maxWidth) : []),
    [uri, maxWidth]
  );

  const [loadState, setLoadState] = useState<{
    uri: string | undefined;
    attemptIndex: number;
    isLoaded: boolean;
    failedAll: boolean;
  }>({
    uri,
    attemptIndex: 0,
    isLoaded: false,
    failedAll: false,
  });

  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [uri]);

  const isCurrentUri = loadState.uri === uri;
  const attemptIndex = isCurrentUri ? loadState.attemptIndex : 0;
  const isLoaded = isCurrentUri ? loadState.isLoaded : false;
  const failedAll = isCurrentUri ? loadState.failedAll : false;

  const activeUri = candidates[attemptIndex];

  const handleLoadError = () => {
    if (!uri) return;

    const nextIndex = attemptIndex + 1;
    if (nextIndex < candidates.length) {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
      // Brief delay lets cold upstream image conversions finish caching before retry
      const delayMs = nextIndex === 1 ? 500 : 1000;
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;
        setLoadState({
          uri,
          attemptIndex: nextIndex,
          isLoaded: false,
          failedAll: false,
        });
      }, delayMs);
    } else {
      setLoadState({
        uri,
        attemptIndex,
        isLoaded: false,
        failedAll: true,
      });
    }
  };

  if (!uri || !activeUri || failedAll) {
    return (
      <View style={[styles.fallback, style]}>
        <Icon name="grid" size={fallbackIconSize} color={Palette.disabled} />
        {showFallbackLabel && (
          <Text style={styles.fallbackText}>No Image</Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {!isLoaded && (
        <View style={styles.loaderOverlay} pointerEvents="none">
          <ActivityIndicator size="small" color={Palette.disabled} />
        </View>
      )}
      <Image
        source={{ uri: activeUri, cacheKey: activeUri }}
        recyclingKey={activeUri}
        style={styles.image}
        contentFit={contentFit}
        transition={transition}
        cachePolicy="memory-disk"
        allowDownscaling={false}
        onLoad={() =>
          setLoadState({
            uri,
            attemptIndex,
            isLoaded: true,
            failedAll: false,
          })
        }
        onError={handleLoadError}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
  },
  fallbackText: {
    ...Typography.micro,
    color: Palette.textSecondary,
  },
});
