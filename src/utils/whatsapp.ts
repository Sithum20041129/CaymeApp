import * as WebBrowser from 'expo-web-browser';
import { Alert, Linking, Platform } from 'react-native';
import { COMPANY_CONFIG } from '@/config/company';
import { CatalogProduct, EnquiryItem, ProductVariant } from '@/types/product';

export interface RuntimeContactConfig {
  whatsappNumber: string;
  whatsappDisplay: string;
  telephone: string | null;
  email: string;
}

let runtimeContact: RuntimeContactConfig = {
  whatsappNumber: COMPANY_CONFIG.whatsappNumber,
  whatsappDisplay: COMPANY_CONFIG.whatsappDisplay,
  telephone: COMPANY_CONFIG.telephone,
  email: COMPANY_CONFIG.email,
};

export function setRuntimeContactConfig(
  next: Partial<RuntimeContactConfig>
): void {
  const digits = (next.whatsappNumber ?? runtimeContact.whatsappNumber).replace(
    /[^0-9]/g,
    ''
  );
  runtimeContact = {
    whatsappNumber: digits || COMPANY_CONFIG.whatsappNumber,
    whatsappDisplay:
      next.whatsappDisplay?.trim() ||
      (digits ? `+${digits}` : COMPANY_CONFIG.whatsappDisplay),
    telephone:
      next.telephone === undefined ? runtimeContact.telephone : next.telephone,
    email: next.email?.trim() || runtimeContact.email,
  };
}

export function getRuntimeContactConfig(): RuntimeContactConfig {
  return runtimeContact;
}

export function formatProductEnquiryMessage(
  product: CatalogProduct,
  selectedVariant?: ProductVariant,
  quantity = 1
): string {
  const lines = [
    `Hello ${COMPANY_CONFIG.name},`,
    '',
    'I would like to enquire about the following product:',
    '',
    `Product: ${product.productCode}`,
    `Brand: ${product.brand}`,
  ];

  if (selectedVariant?.itemNo) {
    lines.push(`Selected Variant: ${selectedVariant.itemNo}`);
  }
  if (selectedVariant?.power) {
    lines.push(`Power: ${selectedVariant.power}`);
  }
  if (selectedVariant?.colorTemperature) {
    lines.push(`Colour Temperature: ${selectedVariant.colorTemperature}`);
  }

  lines.push(`Quantity: ${quantity}`);
  lines.push('');
  lines.push('Please provide more information.');
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

export function formatMultipleEnquiryMessage(items: EnquiryItem[]): string {
  const lines = [
    `Hello ${COMPANY_CONFIG.name},`,
    '',
    'I would like to enquire about the following products:',
    '',
  ];

  items.forEach((item, index) => {
    const variantLabel = item.selectedVariant?.itemNo
      ? ` (${item.selectedVariant.itemNo})`
      : '';
    lines.push(
      `${index + 1}. ${item.product.productCode}${variantLabel} — ${item.product.brand} × ${item.quantity}`
    );
  });

  lines.push('');
  lines.push('Please share availability and further details.');
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const phone = runtimeContact.whatsappNumber.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
}

export function buildNativeWhatsAppUrl(message: string): string {
  const phone = runtimeContact.whatsappNumber.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  return `whatsapp://send?phone=${phone}&text=${encoded}`;
}

export function buildEmailEnquiryUrl(subject: string, message: string): string {
  const params = new URLSearchParams({
    subject,
    body: message,
  });
  return `mailto:${runtimeContact.email}?${params.toString()}`;
}

export async function openEmailEnquiry(
  subject: string,
  message: string
): Promise<boolean> {
  const url = buildEmailEnquiryUrl(subject, message);
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen || Platform.OS === 'web') {
      await Linking.openURL(url);
      return true;
    }
    Alert.alert(
      'Email Not Configured',
      `No email client is configured on this device. Please send your enquiry to ${runtimeContact.email}.`
    );
    return false;
  } catch {
    Alert.alert(
      'Could Not Open Email',
      `Please contact us directly at ${runtimeContact.email}.`
    );
    return false;
  }
}

async function openWhatsAppWithMessage(
  message: string,
  _emailSubject: string
): Promise<boolean> {
  const webUrl = buildWhatsAppUrl(message);
  const nativeUrl = buildNativeWhatsAppUrl(message);

  // Web (mobile Safari/Chrome & desktop): open wa.me directly
  if (Platform.OS === 'web') {
    try {
      await Linking.openURL(webUrl);
      return true;
    } catch {
      return false;
    }
  }

  // Step 1: Try launching the native WhatsApp app directly
  try {
    if (Platform.OS === 'ios') {
      const canOpenNative = await Linking.canOpenURL(nativeUrl);
      if (canOpenNative) {
        await Linking.openURL(nativeUrl);
        return true;
      }
    } else {
      // On Android 11+, canOpenURL can falsely return false due to package visibility rules;
      // invoke openURL directly so Android resolves WhatsApp / WhatsApp Business via Intent.
      await Linking.openURL(nativeUrl);
      return true;
    }
  } catch {
    // Fall through to universal https://wa.me link
  }

  // Step 2: Universal link fallback (works for WhatsApp, WhatsApp Business, and browser)
  try {
    await Linking.openURL(webUrl);
    return true;
  } catch {
    // Fall through to in-app browser
  }

  // Step 3: In-app browser fallback
  try {
    await WebBrowser.openBrowserAsync(webUrl);
    return true;
  } catch {
    Alert.alert(
      'Could Not Open WhatsApp',
      `Please message us on WhatsApp at ${runtimeContact.whatsappDisplay}.`
    );
    return false;
  }
}

export async function openProductEnquiry(
  product: CatalogProduct,
  selectedVariant?: ProductVariant,
  quantity = 1
): Promise<boolean> {
  const message = formatProductEnquiryMessage(product, selectedVariant, quantity);
  return openWhatsAppWithMessage(
    message,
    `Product Enquiry: ${product.productCode}`
  );
}

export async function openProductEmailEnquiry(
  product: CatalogProduct,
  selectedVariant?: ProductVariant,
  quantity = 1
): Promise<boolean> {
  const message = formatProductEnquiryMessage(product, selectedVariant, quantity);
  return openEmailEnquiry(`Product Enquiry: ${product.productCode}`, message);
}

export async function openMultipleProductEnquiry(
  items: EnquiryItem[]
): Promise<boolean> {
  if (items.length === 0) return false;
  const message = formatMultipleEnquiryMessage(items);
  return openWhatsAppWithMessage(
    message,
    `Product Quotation Enquiry (${items.length} ${items.length === 1 ? 'item' : 'items'})`
  );
}

export async function openMultipleProductEmailEnquiry(
  items: EnquiryItem[]
): Promise<boolean> {
  if (items.length === 0) return false;
  const message = formatMultipleEnquiryMessage(items);
  return openEmailEnquiry(
    `Product Quotation Enquiry (${items.length} ${items.length === 1 ? 'item' : 'items'})`,
    message
  );
}

export async function openGeneralEnquiry(subject?: string): Promise<boolean> {
  const lines = [
    `Hello ${COMPANY_CONFIG.name},`,
    '',
    subject
      ? `I would like to enquire about: ${subject}`
      : 'I would like to enquire about your lighting products and solutions.',
    '',
    'Thank you.',
  ];
  return openWhatsAppWithMessage(
    lines.join('\n'),
    subject ? `Enquiry: ${subject}` : `General Enquiry — ${COMPANY_CONFIG.name}`
  );
}
