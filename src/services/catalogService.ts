import { COMPANY_CONFIG } from '@/config/company';
import { BRANDS, SEED_PRODUCTS } from '@/data/catalog';
import {
  BrandItem,
  BrandName,
  CatalogProduct,
  FilterState,
  ProductVariant,
  SortOption,
} from '@/types/product';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = '@cayman_catalogue_cache_v2';
const FILTER_META_CACHE_KEY = '@cayman_filter_meta_v2';
const BRANDS_CACHE_KEY = '@cayman_brands_cache_v1';
const CONTACT_CONFIG_CACHE_KEY = '@cayman_contact_config_v1';
const DEFAULT_API_URL = 'https://cayme-api.ghyasirusanjaya.workers.dev';
const BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL
).replace(/\/+$/, '');

export const DEFAULT_PAGE_SIZE = 20;

interface RawWooProduct {
  id: number;
  name: string;
  slug: string;
  brand?: string;
  permalink?: string;
  description: string;
  images: { id: number; src: string; alt: string }[];
  categories: { id: number; name: string; slug?: string }[];
}

export interface ProductsQuery {
  page?: number;
  perPage?: number;
  search?: string;
  sortBy?: SortOption;
  filters?: Partial<FilterState>;
}

export interface PaginatedProductsResult {
  products: CatalogProduct[];
  page: number;
  perPage: number;
  total: number | null;
  totalPages: number | null;
  hasMore: boolean;
  fromNetwork: boolean;
}

export interface FilterOptionsMetadata {
  categories: string[];
  brands: BrandName[];
  productTypes: string[];
  powers: string[];
  colorTemperatures: string[];
  voltages: string[];
}

export interface FilterMetadata {
  totalProducts: number;
  brands?: BrandItem[];
  brandSubcategories: Record<BrandName, string[]>;
  options: FilterOptionsMetadata;
}

export interface RemoteContactConfig {
  whatsappNumber: string;
  whatsappDisplay: string;
  telephone: string | null;
  email: string;
}

export const DEFAULT_CONTACT_CONFIG: RemoteContactConfig = {
  whatsappNumber: COMPANY_CONFIG.whatsappNumber,
  whatsappDisplay: COMPANY_CONFIG.whatsappDisplay,
  telephone: COMPANY_CONFIG.telephone,
  email: COMPANY_CONFIG.email,
};

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8211;/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSpecKey(raw: string): string {
  const k = raw
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace('v oltage', 'voltage')
    .replace('efficieny', 'efficiency')
    .replace('efficacy', 'efficiency')
    .trim();

  const map: Record<string, string> = {
    'item no.': 'itemNo',
    'item no': 'itemNo',
    power: 'power',
    voltage: 'voltage',
    'input voltage': 'inputVoltage',
    'output voltage': 'outputVoltage',
    'output current': 'outputCurrent',
    'color temperature': 'colorTemperature',
    'led colour': 'ledColour',
    luminous: 'luminousOutput',
    lumen: 'luminousOutput',
    'luminous efficiency': 'luminousEfficiency',
    size: 'dimensions',
    'size (l*w*h)': 'dimensions',
    'light size': 'dimensions',
    'housing size': 'housingSize',
    'cut-out': 'cutOut',
    'beam angle': 'beamAngle',
    cri: 'cri',
    material: 'material',
    'operating temperature': 'operatingTemperature',
    'tape length': 'tapeLength',
  };
  return map[k] ?? k;
}

function parseVariantsFromHtml(html: string): ProductVariant[] {
  const rows = html.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
  if (!rows || rows.length < 2) return [];

  const headerCells = rows[0].match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi) ?? [];
  const headers = headerCells.map((c) => normalizeSpecKey(stripHtml(c)));

  const variants: ProductVariant[] = [];
  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i].match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi) ?? [];
    const values = cells.map((c) => stripHtml(c));
    if (!values.some(Boolean)) continue;

    const variant: ProductVariant = {};
    values.forEach((val, idx) => {
      const key = headers[idx];
      if (key && val) {
        variant[key] = val;
      }
    });
    if (Object.keys(variant).length > 0) {
      variants.push(variant);
    }
  }
  return variants;
}

function detectBrand(
  categories: { name: string; slug?: string }[]
): BrandName {
  const combined = categories.map((c) =>
    `${c.name ?? ''} ${c.slug ?? ''}`.toLowerCase()
  );
  if (combined.some((c) => c.includes('hyundai'))) return 'Hyundai Lighting';
  if (combined.some((c) => c.includes('luceva'))) return 'Luceva';
  return 'Cayman Newlight';
}

export function mapRawProduct(raw: RawWooProduct): CatalogProduct {
  const rawCats = raw.categories ?? [];
  const categories = rawCats.map((c) => stripHtml(c.name));
  const variants = parseVariantsFromHtml(raw.description ?? '');
  const first = variants[0] ?? {};
  const resolvedBrand =
    typeof raw.brand === 'string' && raw.brand.trim()
      ? stripHtml(raw.brand)
      : detectBrand(rawCats);

  return {
    id: String(raw.id),
    slug: raw.slug,
    productName: stripHtml(raw.name),
    productCode: stripHtml(raw.name),
    brand: resolvedBrand,
    categories,
    description: '',
    images: (raw.images ?? []).map((img) => img.src).filter(Boolean),
    variants,
    specifications: {
      power: first.power,
      voltage: first.voltage,
      inputVoltage: first.inputVoltage,
      outputVoltage: first.outputVoltage,
      outputCurrent: first.outputCurrent,
      colorTemperature: first.colorTemperature,
      ledColour: first.ledColour,
      luminousOutput: first.luminousOutput,
      luminousEfficiency: first.luminousEfficiency,
      dimensions: first.dimensions,
      housingSize: first.housingSize,
      cutOut: first.cutOut,
      beamAngle: first.beamAngle,
      cri: first.cri,
      material: first.material,
      operatingTemperature: first.operatingTemperature,
      tapeLength: first.tapeLength,
    },
    sourceUrl: raw.permalink ?? '',
  };
}

export async function loadCachedCatalogue(): Promise<CatalogProduct[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CatalogProduct[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data
  }
  return SEED_PRODUCTS;
}

export async function cacheDefaultCatalogue(
  products: CatalogProduct[]
): Promise<void> {
  if (products.length === 0) return;
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadCachedFilterMetadata(): Promise<FilterMetadata | null> {
  try {
    const raw = await AsyncStorage.getItem(FILTER_META_CACHE_KEY);
    if (raw) {
      return JSON.parse(raw) as FilterMetadata;
    }
  } catch {
    // Ignore cache read error
  }
  return null;
}

export async function loadCachedBrands(): Promise<BrandItem[]> {
  try {
    const raw = await AsyncStorage.getItem(BRANDS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BrandItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default brands
  }
  return BRANDS;
}

export async function loadCachedContactConfig(): Promise<RemoteContactConfig> {
  try {
    const raw = await AsyncStorage.getItem(CONTACT_CONFIG_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RemoteContactConfig>;
      const digits = (parsed.whatsappNumber || '').replace(/[^0-9]/g, '');
      if (digits) {
        return {
          whatsappNumber: digits,
          whatsappDisplay: parsed.whatsappDisplay?.trim() || `+${digits}`,
          telephone:
            parsed.telephone === null
              ? null
              : parsed.telephone?.trim() || DEFAULT_CONTACT_CONFIG.telephone,
          email: parsed.email?.trim() || DEFAULT_CONTACT_CONFIG.email,
        };
      }
    }
  } catch {
    // Fall back to bundled defaults
  }
  return DEFAULT_CONTACT_CONFIG;
}

/** Fetch dynamic contact config (WhatsApp number, telephone, email) from `cayme-api`. */
export async function fetchContactConfig(
  externalSignal?: AbortSignal
): Promise<RemoteContactConfig | null> {
  if (!BASE_URL) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      return null;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${BASE_URL}/api/config`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;

    const data = (await res.json()) as Partial<RemoteContactConfig>;
    const digits = (data?.whatsappNumber || '').replace(/[^0-9]/g, '');
    if (!digits) return null;

    const normalized: RemoteContactConfig = {
      whatsappNumber: digits,
      whatsappDisplay: data.whatsappDisplay?.trim() || `+${digits}`,
      telephone:
        data.telephone === null
          ? null
          : data.telephone?.trim() || `+${digits}`,
      email: data.email?.trim() || DEFAULT_CONTACT_CONFIG.email,
    };

    AsyncStorage.setItem(
      CONTACT_CONFIG_CACHE_KEY,
      JSON.stringify(normalized)
    ).catch(() => {});
    return normalized;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function fetchDynamicBrands(
  externalSignal?: AbortSignal
): Promise<BrandItem[] | null> {
  if (!BASE_URL) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      return null;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${BASE_URL}/api/brands`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const rawList = (await res.json()) as BrandItem[];
    if (!Array.isArray(rawList) || rawList.length === 0) return null;

    const normalized: BrandItem[] = rawList
      .filter((b) => b && typeof b.name === 'string' && b.name.trim())
      .map((b) => ({
        id: b.id,
        slug: b.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: stripHtml(b.name),
        tagline:
          b.tagline?.trim() || 'Architectural & LED lighting solutions.',
        logoUrl: b.logoUrl,
        count: b.count,
      }));

    if (normalized.length === 0) return null;
    AsyncStorage.setItem(BRANDS_CACHE_KEY, JSON.stringify(normalized)).catch(
      () => {}
    );
    return normalized;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function buildProductsUrl(query: ProductsQuery): string {
  const page = Math.max(1, query.page ?? 1);
  const perPage = Math.min(Math.max(1, query.perPage ?? DEFAULT_PAGE_SIZE), 100);
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('per_page', String(perPage));

  if (query.sortBy && query.sortBy !== 'newest') {
    params.set('sort', query.sortBy);
  }
  if (query.search && query.search.trim()) {
    params.set('search', query.search.trim());
  }

  const f = query.filters;
  if (f?.brands && f.brands.length > 0) {
    params.set('brand', f.brands.join(','));
  }
  if (f?.categories && f.categories.length > 0) {
    params.set('category', f.categories.join(','));
  }
  if (f?.productTypes && f.productTypes.length > 0) {
    params.set('product_type', f.productTypes.join(','));
  }
  if (f?.powers && f.powers.length > 0) {
    params.set('power', f.powers.join(','));
  }
  if (f?.colorTemperatures && f.colorTemperatures.length > 0) {
    params.set('cct', f.colorTemperatures.join(','));
  }
  if (f?.voltages && f.voltages.length > 0) {
    params.set('voltage', f.voltages.join(','));
  }

  return `${BASE_URL}/api/products?${params.toString()}`;
}

function parseOptionalInt(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value.trim())) return null;
  return Number.parseInt(value.trim(), 10);
}

/**
 * Fetch a single page of products from the Cloudflare backend (`cayme-api`),
 * supporting pagination, sorting, search, and backend filtering.
 */
export async function fetchProductsPage(
  query: ProductsQuery = {},
  externalSignal?: AbortSignal
): Promise<PaginatedProductsResult> {
  const page = Math.max(1, query.page ?? 1);
  const perPage = Math.min(Math.max(1, query.perPage ?? DEFAULT_PAGE_SIZE), 100);

  if (!BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
  }

  const controller = new AbortController();
  const timeoutMs = 15000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const res = await fetch(buildProductsUrl(query), {
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const rawList = (await res.json()) as RawWooProduct[];
    const products = Array.isArray(rawList) ? rawList.map(mapRawProduct) : [];

    const total = parseOptionalInt(res.headers.get('X-WP-Total'));
    const totalPages = parseOptionalInt(res.headers.get('X-WP-TotalPages'));

    let hasMore: boolean;
    if (totalPages !== null) {
      hasMore = page < totalPages;
    } else if (total !== null) {
      hasMore = page * perPage < total;
    } else {
      hasMore = products.length >= perPage;
    }

    return {
      products,
      page,
      perPage,
      total,
      totalPages,
      hasMore,
      fromNetwork: true,
    };
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/** Fetch a single product directly from `cayme-api` by numeric ID. */
export async function fetchProductById(
  id: string,
  externalSignal?: AbortSignal
): Promise<CatalogProduct | null> {
  if (!BASE_URL || !/^\d+$/.test(id)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      return null;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${BASE_URL}/api/products/${id}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as RawWooProduct;
    return mapRawProduct(raw);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/** Fetch full-catalogue filter options & brand subcategories from `cayme-api`. */
export async function fetchFilterMetadata(
  externalSignal?: AbortSignal
): Promise<FilterMetadata | null> {
  if (!BASE_URL) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      return null;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${BASE_URL}/api/filters`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as FilterMetadata;
    if (!data || !data.options || !data.brandSubcategories) return null;
    AsyncStorage.setItem(FILTER_META_CACHE_KEY, JSON.stringify(data)).catch(
      () => {}
    );
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

interface RawWooCategory {
  slug?: string;
  image?: { src?: string } | null;
}

/** Fetch category image URLs keyed by category slug from cayme-api. */
export async function fetchCategoryImages(): Promise<Record<string, string>> {
  if (!BASE_URL) {
    return {};
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${BASE_URL}/api/categories`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return {};
    }

    const rawCategories = (await res.json()) as RawWooCategory[];
    const imageMap: Record<string, string> = {};
    for (const cat of rawCategories) {
      if (cat.slug && cat.image?.src) {
        imageMap[cat.slug] = cat.image.src;
      }
    }
    return imageMap;
  } catch {
    return {};
  }
}
