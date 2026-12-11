/**
 * Central configuration for Cayman Lighting (Sri Lanka).
 *
 * Update the WhatsApp number and Sri Lanka showroom details here once
 * confirmed by the client without modifying any individual screen.
 */
export const COMPANY_CONFIG = {
  name: 'Cayman Lighting',
  country: 'Sri Lanka',
  websiteUrl: 'https://caymelighting.com/',
  privacyPolicyUrl: 'https://caymelighting.com/privacy-policy/',
  logoUrl: 'https://caymelighting.com/wp-content/uploads/2025/12/cayman-logo-02-scaled.png',
  heroImageUrl:
    'https://caymelighting.com/wp-content/uploads/2025/11/ai-generated-modern-styled-entryway-min-scaled.jpg',
  secondaryHeroImageUrl:
    'https://caymelighting.com/wp-content/uploads/2025/11/view-futuristic-lighting-lamp-design-scaled.jpg',

  /** Official Cayman Lighting Sri Lanka WhatsApp Business & telephone number */
  whatsappNumber: '94778628582',
  whatsappDisplay: '+94 77 862 8582',

  /** Verified company email from caymelighting.com */
  email: 'contact@caymelighting.com',

  /** Business telephone number (no showroom address/hours displayed) */
  telephone: '+94 77 862 8582' as string | null,
  address: null as string | null,
  openingHours: null as string | null,

  /** Official social accounts linked from caymelighting.com */
  socialLinks: [
    {
      id: 'facebook',
      name: 'Facebook',
      glyph: 'f',
      url: 'https://www.facebook.com/hyundailightingae/',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      glyph: 'in',
      url: 'https://www.linkedin.com/company/hyundailighting/',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      glyph: 'IG',
      url: 'https://www.instagram.com/hyundailight.ae',
    },
    {
      id: 'x',
      name: 'X',
      glyph: '𝕏',
      url: 'https://x.com/HyundaiLightAE',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      glyph: '▶\uFE0E',
      url: 'https://www.youtube.com/@HyundaiLightingUAE',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      glyph: '♪',
      url: 'https://www.tiktok.com/@hyundai_lighting.ae',
    },
  ],
} as const;
