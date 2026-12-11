# Cayman Lighting — App Store & Google Play Submission Checklist

This guide lists everything needed to publish the **Cayman Lighting** mobile app on the Apple App Store (iPhone & iPad) and Google Play Store (Android), written in plain language.

---

## Completed Items

### 1. Business Contact Details
- [x] **WhatsApp Business & Telephone Number**: Set to `+94 77 862 8582` (`src/config/company.ts`).
- [x] **Company Email**: Set to `contact@caymelighting.com`.
- [x] **Social Media Links**: Kept the 6 official Hyundai Lighting UAE links as requested.
- [x] **Showroom Details**: Left hidden as requested.
- [x] **Email Enquiry Fallback**: Added a direct Email quotation option alongside WhatsApp so customers and app reviewers without WhatsApp installed can still send enquiries.

### 2. Branded App Icon, Opening Screen Logo & Play Store Banner
All placeholder Expo icons have been replaced with formatted **Cayman New Light** artwork:
- [x] **App Icon (iOS & Android)**: `assets/images/icon.png` (`1024 × 1024`, opaque PNG — Apple App Store compliant)
- [x] **Android Adaptive Icons**: `assets/images/android-icon-foreground.png`, `assets/images/android-icon-background.png`, and `assets/images/android-icon-monochrome.png` (`1024 × 1024`, centered inside Android's safe zone so circular masks never crop the logo)
- [x] **Opening Screen (Splash) Logo**: `assets/images/splash-icon.png` (navy logo centered for the white launch screen)
- [x] **Google Play Store Banner (Feature Graphic)**: `assets/store/play-store-banner.png` (`1024 × 500`, ready to upload directly to Google Play Console)
- [x] **Web Icon**: `assets/images/favicon.png` (`64 × 64`)

---

## Remaining Items Before Submitting

### 3. Set Up Official Company Store Accounts
To publish under **Cayman Lighting**, create developer accounts registered to your company:
- [ ] **Apple Developer Program** (iPhone & iPad): \$99/year — register as an **Organization** (requires a free D-U-N-S business number).
- [ ] **Google Play Console** (Android): \$25 one-time fee — register as an **Organization** (company accounts avoid Google's 14-day private tester requirement for personal accounts).

### 4. Brand Authorization Proof (Hyundai Lighting & Luceva)
Because the app features well-known third-party brands (**Hyundai Lighting** and **Luceva**), Apple and Google reviewers frequently ask for proof that you are allowed to represent them:
- [ ] Prepare an official **distributor / brand authorization letter** (PDF) for **Hyundai Lighting** and **Luceva**.
- [ ] Attach the authorization letter in **App Store Connect → App Review Notes** and submit Google Play's **Advance Notice** form before publishing so reviewers know Cayman Lighting is an authorized partner.

### 5. Prepare Store Listing Text & Screenshots
Fill out your public store pages on App Store Connect and Google Play Console:
- [ ] **App Name**: `Cayman Lighting`
- [ ] **Short Description** *(1–2 sentences)*: e.g., *"Explore Cayman Lighting's architectural LED catalogue, check technical specs, and request quotations via WhatsApp or Email."*
- [ ] **Full Description**: Short overview explaining that users can browse Cayman Newlight, Hyundai Lighting, and Luceva lighting products, filter by technical specs, and request project quotations (no account or payment required).
- [ ] **App Screenshots**: Take clean screenshots of Home, Products, Product Details, and Enquiry List on:
  - iPhone (6.7" / 6.9")
  - iPad (13" — required because tablet layout is enabled)
  - Android phone (and optional Android tablet)
- [ ] **Upload Play Store Banner**: Upload `assets/store/play-store-banner.png` (`1024 × 500`) as the Feature Graphic in Google Play Console.
- [ ] **Support Contact**: Enter `contact@caymelighting.com` and `https://caymelighting.com/`.
- [ ] **Reviewer Note**: Briefly note for Apple/Google reviewers that this is a B2B architectural lighting product catalogue and quotation app (no sign-in, no prices, and no in-app purchases; enquiries are sent via WhatsApp or Email).

### 6. Confirm Website Privacy Policy Covers the Mobile App
- [ ] Review `https://caymelighting.com/privacy-policy/` and make sure it mentions the **Cayman Lighting mobile app** (no account registration, enquiry lists and recent searches stored only on the user's device, product data/images fetched securely over HTTPS, and enquiries sent only when the user chooses WhatsApp or Email).
- [ ] Paste `https://caymelighting.com/privacy-policy/` into the Privacy Policy URL field in both App Store Connect and Google Play Console.

### 7. Final Technical Release Steps (Developer)
- [ ] Deploy the updated product backend (`cayme-api`) so all 514 website products, infinite scroll, and filters are live before reviewers test the app.
- [ ] Build the final production iOS and Android packages using EAS Build (`eas build --platform all --profile production`).
- [ ] Test the installed builds on a real iPhone/iPad and Android phone (verify icon, opening logo, product scrolling, filters, and WhatsApp/Email enquiries).
- [ ] Submit to Apple App Store and Google Play Store for review (approval typically takes **1–5 business days**).
