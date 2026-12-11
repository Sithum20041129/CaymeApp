import { Palette } from '@/theme/tokens';
import { SFSymbol, SymbolView } from 'expo-symbols';
import React from 'react';
import { Platform, Text, View } from 'react-native';

export type AppIconName =
  | 'home'
  | 'grid'
  | 'list'
  | 'cart'
  | 'heart'
  | 'heart.fill'
  | 'projects'
  | 'contact'
  | 'search'
  | 'camera'
  | 'scan'
  | 'filter'
  | 'sort'
  | 'chevronDown'
  | 'back'
  | 'close'
  | 'arrowRight'
  | 'external'
  | 'compare'
  | 'whatsapp'
  | 'mail'
  | 'globe'
  | 'phone'
  | 'plus'
  | 'minus'
  | 'check'
  | 'trash'
  | 'info'
  | 'shield'
  | 'doc'
  | 'sparkles'
  | 'layers'
  | 'award'
  | 'sun';

const SYMBOL_MAP: Record<
  AppIconName,
  { ios: SFSymbol; iosFilled?: SFSymbol; android: string; fallback: string }
> = {
  home: { ios: 'house', iosFilled: 'house.fill', android: 'home', fallback: '⌂' },
  grid: {
    ios: 'square.grid.2x2',
    iosFilled: 'square.grid.2x2.fill',
    android: 'grid_view',
    fallback: '⊞',
  },
  list: { ios: 'list.bullet', android: 'view_list', fallback: '☰' },
  cart: { ios: 'cart', iosFilled: 'cart.fill', android: 'shopping_cart', fallback: '🛒' },
  heart: { ios: 'heart', android: 'favorite_border', fallback: '♡\uFE0E' },
  'heart.fill': { ios: 'heart.fill', android: 'favorite', fallback: '♥\uFE0E' },
  projects: {
    ios: 'photo.on.rectangle',
    iosFilled: 'photo.fill.on.rectangle.fill',
    android: 'collections',
    fallback: '◫',
  },
  contact: {
    ios: 'bubble.left.and.bubble.right',
    iosFilled: 'bubble.left.and.bubble.right.fill',
    android: 'chat',
    fallback: '✉',
  },
  search: { ios: 'magnifyingglass', android: 'search', fallback: '⌕' },
  camera: { ios: 'camera', android: 'photo_camera', fallback: '◎' },
  scan: { ios: 'qrcode.viewfinder', android: 'qr_code_scanner', fallback: '⊞' },
  filter: { ios: 'slider.horizontal.3', android: 'tune', fallback: '☰' },
  sort: { ios: 'arrow.up.arrow.down', android: 'sort', fallback: '⇅' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', fallback: '▾' },
  back: { ios: 'chevron.left', android: 'arrow_back', fallback: '‹' },
  close: { ios: 'xmark', android: 'close', fallback: '✕' },
  arrowRight: { ios: 'arrow.right', android: 'arrow_forward', fallback: '→' },
  external: { ios: 'arrow.up.right', android: 'open_in_new', fallback: '↗' },
  compare: { ios: 'square.split.2x1', android: 'compare_arrows', fallback: '⇄' },
  whatsapp: { ios: 'message.fill', android: 'chat', fallback: '✆' },
  mail: { ios: 'envelope', android: 'mail_outline', fallback: '✉' },
  globe: { ios: 'globe', android: 'language', fallback: '◎' },
  phone: { ios: 'phone', android: 'phone', fallback: '☏' },
  plus: { ios: 'plus', android: 'add', fallback: '+' },
  minus: { ios: 'minus', android: 'remove', fallback: '−' },
  check: { ios: 'checkmark', android: 'check', fallback: '✓' },
  trash: { ios: 'trash', android: 'delete_outline', fallback: '⌫' },
  info: { ios: 'info.circle', android: 'info_outline', fallback: 'ⓘ' },
  shield: { ios: 'lock.shield', android: 'verified_user', fallback: '◈' },
  doc: { ios: 'doc.text', android: 'description', fallback: '▤' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', fallback: '✦' },
  layers: { ios: 'square.stack.3d.up', iosFilled: 'square.stack.3d.up.fill', android: 'category', fallback: '◫' },
  award: { ios: 'rosette', android: 'workspace_premium', fallback: '★' },
  sun: { ios: 'sun.max', android: 'wb_sunny', fallback: '☀' },
};

/**
 * Crisp inline SVG icon renderer for Web.
 * Supports filled active tab states vs outline inactive states cleanly.
 */
function renderWebSvgIcon(
  name: AppIconName,
  size: number,
  color: string,
  filled = false
) {
  const strokeProps = {
    fill: 'none',
    stroke: color,
    strokeWidth: filled ? 2.1 : 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let body: React.ReactNode;
  switch (name) {
    case 'home':
      body = filled ? (
        <path
          d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z"
          fill={color}
          stroke={color}
          strokeWidth={1.5}
        />
      ) : (
        <>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
        </>
      );
      break;
    case 'grid':
      body = (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1.5" fill={filled ? color : 'none'} />
          <rect x="14" y="3" width="7" height="7" rx="1.5" fill={filled ? color : 'none'} />
          <rect x="3" y="14" width="7" height="7" rx="1.5" fill={filled ? color : 'none'} />
          <rect x="14" y="14" width="7" height="7" rx="1.5" fill={filled ? color : 'none'} />
        </>
      );
      break;
    case 'list':
      body = (
        <>
          <line x1="8" y1="6" x2="20" y2="6" />
          <line x1="8" y1="12" x2="20" y2="12" />
          <line x1="8" y1="18" x2="20" y2="18" />
          <circle cx="4" cy="6" r="1.2" fill={color} stroke="none" />
          <circle cx="4" cy="12" r="1.2" fill={color} stroke="none" />
          <circle cx="4" cy="18" r="1.2" fill={color} stroke="none" />
        </>
      );
      break;
    case 'cart':
      body = (
        <>
          <circle cx="9" cy="20" r="1.6" fill={color} stroke="none" />
          <circle cx="18" cy="20" r="1.6" fill={color} stroke="none" />
          <path
            d="M2.5 3.5h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h9.2a1.5 1.5 0 0 0 1.45-1.15L21 7H6.2"
            fill={filled ? color : 'none'}
          />
        </>
      );
      break;
    case 'heart':
      body = (
        <path d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.6 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.4 0 5.3 3.4 4.2 6.4-1.7 4.4-9.2 9.1-9.2 9.1z" />
      );
      break;
    case 'heart.fill':
      body = (
        <path
          d="M12 20.5s-7.5-4.7-9.2-9.1C1.7 8.4 3.6 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.4 0 5.3 3.4 4.2 6.4-1.7 4.4-9.2 9.1-9.2 9.1z"
          fill={color}
        />
      );
      break;
    case 'projects':
      body = (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="M21 15.5l-5-5L5 20" />
        </>
      );
      break;
    case 'contact':
      body = (
        <path
          d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"
          fill={filled ? color : 'none'}
        />
      );
      break;
    case 'search':
      body = (
        <>
          <circle cx="11" cy="11" r="7" />
          <line x1="20.5" y1="20.5" x2="16.2" y2="16.2" />
        </>
      );
      break;
    case 'camera':
      body = (
        <>
          <path d="M21 18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13.5" r="3.2" />
        </>
      );
      break;
    case 'scan':
      body = (
        <>
          <path d="M4 8V5a1 1 0 0 1 1-1h3" />
          <path d="M16 4h3a1 1 0 0 1 1 1v3" />
          <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
          <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </>
      );
      break;
    case 'filter':
      body = (
        <>
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
          <circle cx="9" cy="6" r="2" fill={Palette.background} />
          <circle cx="15" cy="12" r="2" fill={Palette.background} />
          <circle cx="10" cy="18" r="2" fill={Palette.background} />
        </>
      );
      break;
    case 'sort':
      body = (
        <>
          <path d="M7 4v16" />
          <path d="M3.5 7.5L7 4l3.5 3.5" />
          <path d="M17 20V4" />
          <path d="M13.5 16.5L17 20l3.5-3.5" />
        </>
      );
      break;
    case 'chevronDown':
      body = <polyline points="6 9 12 15 18 9" />;
      break;
    case 'back':
      body = <polyline points="15 18 9 12 15 6" />;
      break;
    case 'close':
      body = (
        <>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </>
      );
      break;
    case 'arrowRight':
      body = (
        <>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </>
      );
      break;
    case 'external':
      body = (
        <>
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </>
      );
      break;
    case 'compare':
      body = (
        <>
          <polyline points="16 3 21 8 16 13" />
          <line x1="4" y1="8" x2="21" y2="8" />
          <polyline points="8 21 3 16 8 11" />
          <line x1="20" y1="16" x2="3" y2="16" />
        </>
      );
      break;
    case 'whatsapp':
      body = (
        <>
          <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.7A8.5 8.5 0 1 1 20.5 11.5z" />
          <path d="M9.5 9.2c.3-.6.6-.6 1-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.5-.1.7l-.5.6c.5.9 1.2 1.6 2.1 2.1l.6-.5c.2-.2.5-.2.7-.1l1.7.7c.3.1.4.3.4.5v.5c0 .4-.1.8-.6 1-1 .4-2.5.1-4.3-1.2-1.8-1.3-2.9-3.1-2.7-4.8z" />
        </>
      );
      break;
    case 'mail':
      body = (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <polyline points="3 7 12 13 21 7" />
        </>
      );
      break;
    case 'globe':
      body = (
        <>
          <circle cx="12" cy="12" r="9" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" />
        </>
      );
      break;
    case 'phone':
      body = (
        <path d="M21 16.5v3a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.2 19.2 0 0 1-6-6 19.6 19.6 0 0 1-3-8.6A2 2 0 0 1 3.3 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L7.4 9.9a15.5 15.5 0 0 0 6.7 6.7l1.2-1.2a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z" />
      );
      break;
    case 'plus':
      body = (
        <>
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </>
      );
      break;
    case 'minus':
      body = <line x1="5" y1="12" x2="19" y2="12" />;
      break;
    case 'check':
      body = <polyline points="20 6 9 17 4 12" />;
      break;
    case 'trash':
      body = (
        <>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </>
      );
      break;
    case 'info':
      body = (
        <>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <circle cx="12" cy="8.5" r="0.7" fill={color} stroke="none" />
        </>
      );
      break;
    case 'shield':
      body = (
        <>
          <path d="M12 2.5l7.5 3.5v6c0 4.6-3.2 8.4-7.5 9.5-4.3-1.1-7.5-4.9-7.5-9.5V6L12 2.5z" />
          <polyline points="9 12 11.2 14.2 15.5 9.8" />
        </>
      );
      break;
    case 'doc':
      body = (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="14" y2="17" />
        </>
      );
      break;
    case 'sparkles':
      body = (
        <>
          <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.7L12 3z" />
          <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
        </>
      );
      break;
    case 'layers':
      body = (
        <>
          <polygon
            points="12 2.5 21 7.5 12 12.5 3 7.5 12 2.5"
            fill={filled ? color : 'none'}
          />
          <polyline points="3 12.5 12 17.5 21 12.5" />
          <polyline points="3 17 12 22 21 17" />
        </>
      );
      break;
    case 'award':
      body = (
        <>
          <circle cx="12" cy="9" r="5.5" />
          <polyline points="8.5 13.8 7 21.5 12 19 17 21.5 15.5 13.8" />
        </>
      );
      break;
    case 'sun':
      body = (
        <>
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
          <line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
          <line x1="4.9" y1="19.1" x2="6.7" y2="17.3" />
          <line x1="17.3" y1="6.7" x2="19.1" y2="4.9" />
        </>
      );
      break;
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{ display: 'block', flexShrink: 0 }}
        {...strokeProps}
      >
        {body}
      </svg>
    </View>
  );
}

interface IconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  filled?: boolean;
}

export function Icon({
  name,
  size = 20,
  color = Palette.textPrimary,
  filled = false,
}: IconProps) {
  if (Platform.OS === 'web') {
    return renderWebSvgIcon(name, size, color, filled);
  }

  const mapped = SYMBOL_MAP[name];

  // On Android, Material Symbols renders `favorite` as an outline
  // by default, so render a monochrome text heart glyph for crisp filled vs outline states.
  if (Platform.OS !== 'ios' && (name === 'heart' || name === 'heart.fill')) {
    return (
      <View
        style={{
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          style={{
            fontSize: size * 0.95,
            lineHeight: size,
            color,
            userSelect: 'none',
          }}
        >
          {mapped.fallback}
        </Text>
      </View>
    );
  }

  return (
    <SymbolView
      name={{
        ios: filled && mapped.iosFilled ? mapped.iosFilled : mapped.ios,
        android: mapped.android as never,
        web: mapped.android as never,
      }}
      size={size}
      tintColor={color}
      fallback={
        <View
          style={{
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: size * 0.85, color, lineHeight: size }}>
            {mapped.fallback}
          </Text>
        </View>
      }
    />
  );
}
