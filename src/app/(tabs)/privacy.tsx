import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SecondaryButton } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { COMPANY_CONFIG } from '@/config/company';
import { useAppState } from '@/context/AppStateContext';
import { Palette, Spacing, Typography } from '@/theme/tokens';

export default function PrivacyPolicyScreen() {
  const { contactConfig } = useAppState();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Privacy Policy" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Privacy Policy</Text>
        <Text style={styles.paragraph}>
          {COMPANY_CONFIG.name} values your privacy. This mobile application lets you browse lighting products, review technical specifications, and request product quotations without creating an account.
        </Text>

        <Text style={styles.subheading}>Information Stored Locally</Text>
        <Text style={styles.paragraph}>
          Your enquiry list, recent search terms, and a temporary product catalogue cache are stored locally on your device. This data is never uploaded to advertising or behavioral tracking servers.
        </Text>

        <Text style={styles.subheading}>Catalogue &amp; Image Delivery</Text>
        <Text style={styles.paragraph}>
          To display up-to-date product listings and optimize images for mobile screens, the app requests public product data and images from {COMPANY_CONFIG.name}&apos;s catalog API and content delivery network (Cloudflare Workers and image optimization services). Standard network metadata such as IP address may be processed transiently to deliver content securely over HTTPS.
        </Text>

        <Text style={styles.subheading}>WhatsApp &amp; Email Enquiries</Text>
        <Text style={styles.paragraph}>
          When you choose to request a quotation via WhatsApp or Email, the application pre-fills a message with your selected product codes, specifications, and quantities and opens your chosen messaging or mail app. Nothing is sent until you confirm and send it yourself.
        </Text>

        <Text style={styles.subheading}>Analytics &amp; Permissions</Text>
        <Text style={styles.paragraph}>
          This application does not collect personal identifiers, does not include third-party advertising SDKs or cross-app tracking, and does not request sensitive device permissions.
        </Text>

        <Text style={styles.subheading}>Contact</Text>
        <Text style={styles.paragraph}>
          For privacy-related questions, please contact us at {contactConfig.email} or visit {COMPANY_CONFIG.websiteUrl}.
        </Text>

        <View style={styles.webLinkBox}>
          <SecondaryButton
            label="View Online Privacy Policy"
            onPress={() =>
              WebBrowser.openBrowserAsync(COMPANY_CONFIG.privacyPolicyUrl).catch(
                () => {}
              )
            }
            leftIcon={<Icon name="external" size={16} color={Palette.textPrimary} />}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  heading: {
    ...Typography.h1,
    color: Palette.textPrimary,
    marginBottom: Spacing.xs,
  },
  subheading: {
    ...Typography.h3,
    color: Palette.textPrimary,
    marginTop: Spacing.md,
  },
  paragraph: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  webLinkBox: {
    marginTop: Spacing.md,
  },
});
