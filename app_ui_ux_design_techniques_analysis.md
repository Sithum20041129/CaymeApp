# App UI/UX Design Techniques Analysis

This document outlines the mobile B2B/B2C e-commerce UI/UX design patterns observed across the native app video and mini-program screenshot. The interface prioritizes clean visual hierarchy, fast catalog browsing, and low-friction product discovery.

---

## 1. Layout & Navigation Architecture

* **Master-Detail Split View:** The `Classify` screen divides the viewport into a fixed vertical category sidebar on the left (~25% width) and a scrollable subcategory panel on the right, allowing users to jump across lighting categories (`Bulb`, `Module`, `Down Light`, `Linear Light`, etc.) without triggering full-page transitions.
* **Persistent Bottom Tab Bar:** A 4-tab footer (`Home`, `Classify`, `Cart`, `My`) keeps primary journeys within thumb reach, pairing filled black active icons against muted outline icons for inactive states and using a red numeric badge (`2`) on `Cart` to show live item counts.
* **Card-Based Responsive Grids:** Subcategories use square thumbnail grids (3 columns in the app video; 2 columns with grouped bold section headers like `Filament Bulb` in the screenshot), while product search results use a 2-column elevated card layout over a light-gray canvas to separate items cleanly without heavy borders.
* **Platform-Adaptive Top Chrome:** The native iOS app uses standard navigation chevrons (`<`) and top-bar utility icons, whereas the screenshot uses a mini-program floating capsule control (`•••`, `—`, `⊙`) alongside a centered screen title (`Classify`).

---

## 2. Visual Hierarchy, Color & Typography

* **Neutral Canvas with Functional Accents:** White content surfaces and soft light-gray structural backgrounds (`#F5F5F5`) keep attention on product photography. Accent colors serve strict semantic roles: warm gold/amber indicates the active category state, while crimson red draws immediate focus to prices, cart badges, and add-to-cart actions.
* **Active-State Surface Merging:** Selecting a sidebar category turns its background from light gray to pure white—visually connecting it to the right content pane—while adding a thin vertical gold indicator bar on the left edge and tinting the label gold.
* **Structured Product Card Typography:** Product listing cards follow a clear four-tier scanning hierarchy: muted micro-label (`Model:`), dark bold SKU code (`HYD-W114`), oversized bold red price (`$48.32`) with a smaller unit suffix (`/PCS`), and low-emphasis variant counts (`(18specifications)`).
* **Centered Line Dividers:** Home screen sections use minimalist typography flanked by short horizontal rules (`— Introduction —`, `— Hot Product —`) to separate editorial and catalog modules cleanly.
* **Ellipsis Truncation:** Long category and subcategory names automatically clip with trailing ellipses (`Track Spot L...`, `Surface mou...`, `Grille...`, `Ceiling...`) to preserve grid alignment and prevent uneven row heights.

---

## 3. E-Commerce Discovery & Conversion Patterns

* **Multimodal Search Bar:** A persistent pill-shaped search input (`Search for products`) combines keyword search with a QR/barcode scanner shortcut and, in the native app, an embedded camera icon for visual/image search.
* **Hero Carousel with Pagination Dots:** The home screen opens with a rounded-corner banner slider showcasing facilities and showrooms, anchored by pagination indicators at the bottom center (an elongated active pill paired with circular inactive dots).
* **Quick-Action Icon Grid:** A 5-column horizontal icon row (`Product`, `Promotion`, `Coupons`, `Flash sale`, `Points Mall`) uses uniform monochrome icons to expose high-value commercial entry points above the fold.
* **Sticky Filter, Sort & View Controls:** The product listing header integrates a horizontal toolbar with dropdown sort/filter selectors (`Product`, `Inventory`, `Default`), a funnel-icon filter trigger (`Screen`), and a top-right layout toggle button to switch between grid and list views.
* **One-Tap Add-to-Cart CTA:** Each product card places a circular red shopping cart icon in the bottom-right corner, letting returning or B2B buyers add SKUs straight from the listing grid.
* **Contextual vs. Studio Photography:** Category thumbnails mix lifestyle interior shots (demonstrating fixtures in real rooms) with isolated product cutouts, while the product listing grid standardizes on white-background studio cutouts for effortless side-by-side comparison.

---

## 4. Editorial & Brand Storytelling

* **Asymmetric Split Layout:** The `About Hyundai` block pairs left-aligned corporate copy with a white-background exhibition graphic on the right to break up text density.
* **Infographic Wave Timeline:** The `Brief History` section turns chronological milestones (`1976.12` through `2020–2023`) into a custom horizontal wave graphic, making brand heritage scannable at a glance.

---

## 5. Micro-Interactions & Loading States

* **Inline Asynchronous Loaders:** Switching categories in `Classify` displays a subtle two-dot orange/gray pulsing indicator inside the right pane while keeping the sidebar interactive and avoiding jarring screen flashes.
* **Progressive / Lazy Image Loading:** Subcategory text labels render immediately while thumbnails load asynchronously afterward (visible when switching to `Panel Light` and `Linear Light`), reducing perceived wait times.
* **Full-Screen Activity Spinner:** Opening a full product catalog page displays a centered radial spinner with explicit `"Loading..."` feedback while results fetch.
* **Smooth Launch Fade-In:** Home screen banners and editorial graphics fade in cleanly on launch rather than popping in abruptly.

---

## 6. Interface Variations: Native App (Video) vs. Mini-Program (Screenshot)

| Design Element | Native App (Video) | Mini-Program View (Screenshot) |
| :--- | :--- | :--- |
| **Top Header** | Search bar integrated directly into top header; back chevron on inner screens | Centered `Classify` title with top-right capsule menu (`•••`, `—`, `⊙`) |
| **Search Input Tools** | Camera icon inside pill + scanner icon outside on right | Scanner icon embedded inside the right edge of the pill |
| **Category Grid Layout** | 3-column flat grid inside a white container over a gray canvas | 2-column grid with bold subcategory section headers (e.g., `Filament Bulb`) |
| **Bottom Navigation** | Solid icon states with live red counter badge (`2`) on `Cart` | Outline/filled icon states with a clean, unbadged `Cart` icon |