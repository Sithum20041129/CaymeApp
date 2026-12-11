import { Image, ImageContentFit } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Palette, Spacing, Typography } from '@/theme/tokens';

interface ProductImageProps {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  transition?: number;
  fallbackIconSize?: number;
  showFallbackLabel?: boolean;
}

/**
 * In-memory cache & concurrency-limited queue for iOS Canva SVGs.
 * Canva-exported SVGs on caymelighting.com wrap embedded base64 PNG/JPEG
 * rasters inside `<mask>`/`<clipPath>` which iOS SDWebImageSVGCoder renders blank.
 */
const iosSvgCache = new Map<string, string>();
const iosSvgInFlight = new Map<string, Promise<string | null>>();

const MAX_CONCURRENT = 4;
let activeCount = 0;
const waitQueue: (() => void)[] = [];

function acquireSlot(): Promise<void> {
  if (activeCount < MAX_CONCURRENT) {
    activeCount++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(() => {
      activeCount++;
      resolve();
    });
  });
}

function releaseSlot() {
  activeCount = Math.max(0, activeCount - 1);
  const next = waitQueue.shift();
  if (next) next();
}

async function resolveIosSvgUri(url: string): Promise<string | null> {
  const cached = iosSvgCache.get(url);
  if (cached) return cached;

  const existing = iosSvgInFlight.get(url);
  if (existing) return existing;

  const promise = (async () => {
    await acquireSlot();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(url, {
        headers: { Accept: 'image/svg+xml,text/plain,*/*' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) return null;
      const svgText = await res.text();
      const matches = svgText.match(
        /data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+/g
      );
      if (matches && matches.length > 0) {
        let largest = matches[0];
        for (let i = 1; i < matches.length; i++) {
          if (matches[i].length > largest.length) {
            largest = matches[i];
          }
        }
        const cleaned = largest.replace(/\s+/g, '');
        iosSvgCache.set(url, cleaned);
        return cleaned;
      }
      // Pure vector SVG without embedded raster
      iosSvgCache.set(url, url);
      return url;
    } catch {
      // Do NOT cache failures so subsequent mounts/scrolls can retry cleanly
      return null;
    } finally {
      releaseSlot();
    }
  })();

  iosSvgInFlight.set(url, promise);
  const result = await promise;
  iosSvgInFlight.delete(url);
  return result;
}

export function ProductImage({
  uri,
  style,
  contentFit = 'contain',
  transition = 180,
  fallbackIconSize = 24,
  showFallbackLabel = false,
}: ProductImageProps) {
  const isSvg = Boolean(uri && uri.toLowerCase().split('?')[0].endsWith('.svg'));
  const needsIosSvgExtract = Platform.OS === 'ios' && isSvg;

  const [imgState, setImgState] = useState<{
    uri: string | undefined;
    resolvedUri: string | undefined;
    hasError: boolean;
  }>(() => ({
    uri,
    resolvedUri: !uri
      ? undefined
      : needsIosSvgExtract
        ? iosSvgCache.get(uri)
        : uri,
    hasError: false,
  }));

  useEffect(() => {
    if (!uri || !needsIosSvgExtract) {
      return;
    }

    const cached = iosSvgCache.get(uri);
    if (cached) {
      return;
    }

    let cancelled = false;
    resolveIosSvgUri(uri).then((extracted) => {
      if (!cancelled) {
        if (extracted) {
          setImgState({ uri, resolvedUri: extracted, hasError: false });
        } else {
          setImgState({ uri, resolvedUri: undefined, hasError: true });
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [uri, needsIosSvgExtract]);

  const isSameUri = imgState.uri === uri;
  const hasError = isSameUri ? imgState.hasError : false;
  const resolvedUri = !uri
    ? undefined
    : !needsIosSvgExtract
      ? uri
      : (iosSvgCache.get(uri) ?? (isSameUri ? imgState.resolvedUri : undefined));

  if (!uri || hasError) {
    return (
      <View style={[styles.fallback, style]}>
        <Icon name="grid" size={fallbackIconSize} color={Palette.disabled} />
        {showFallbackLabel && (
          <Text style={styles.fallbackText}>No Image</Text>
        )}
      </View>
    );
  }

  if (!resolvedUri) {
    return (
      <View style={[styles.fallback, style]}>
        <ActivityIndicator size="small" color={Palette.disabled} />
      </View>
    );
  }

  const isDataUri = resolvedUri.startsWith('data:');

  return (
    <Image
      source={{ uri: resolvedUri }}
      style={[styles.image, style as never]}
      contentFit={contentFit}
      transition={transition}
      cachePolicy={isDataUri ? 'none' : 'memory-disk'}
      onError={() =>
        setImgState({ uri, resolvedUri: undefined, hasError: true })
      }
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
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
