export type TemplateLayout = 'editorial' | 'street-bold' | 'minimal-clean';

export interface ThemePreset {
  label: string;
  layout?: TemplateLayout;
  mode: 'dark' | 'light';
  colors: {
    bg: string;
    surface: string;
    surfaceElevated: string;
    line: string;
    ink: string;
    inkMuted: string;
    accent: string;
    accentHover: string;
    accentInk: string;
    secondary: string;
    danger: string;
    success: string;
    whatsapp: string;
    whatsappInk: string;
    heroVeil: string;
  };
  fonts: {
    display: string;
    body: string;
    googleFontsUrl: string;
  };
  radius: {
    card: string;
    button: string;
    input: string;
    tab: string;
  };
  defaultSections?: string[];
}

export interface MenuSize {
  id: string;
  label: string;
  price: number;
}

export interface MenuAddon {
  id: string;
  label: string;
  price: number;
  image?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  bannerImage?: string;
  bannerAlt?: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  desc: string;
  price: number;
  image?: string;
  imageAlt?: string;
  badge?: string;
  featured?: boolean;
  soldOut?: boolean;
  duration?: string;
  specialist?: string;
  sizes?: MenuSize[];
  addons?: MenuAddon[];
}

export interface OfferCombo {
  id: string;
  name: string;
  desc: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  image?: string;
  imageAlt?: string;
  itemsIncluded?: string[];
  expiresNote?: string;
}

export interface PromoCode {
  code: string;
  label: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder?: number;
  active?: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  eta: string;
  active?: boolean;
}

export interface PaymentMethod {
  id: string;
  label: string;
  sub: string;
}

export interface CartLine {
  key: string;
  id: string;
  name: string;
  image: string;
  unitPrice: number;
  qty: number;
  size: MenuSize | null;
  addons: MenuAddon[];
  note: string;
  isCombo: boolean;
}

export interface CheckoutForm {
  mode: 'delivery' | 'pickup';
  name: string;
  phone: string;
  zoneId: string;
  address: string;
  payment: string;
  note: string;
}

export interface BookingForm {
  name: string;
  phone: string;
  date: string;
  time: string;
  note: string;
}

export interface BookingConfig {
  enabled: boolean;
  sectionTitle?: string;
  sectionSubtitle?: string;
  availableSlots?: string[];
  specialistLabel?: string;
  durationLabel?: string;
}

export interface AppConfig {
  business: {
    mode?: 'order' | 'booking';
    name: string;
    latinName: string;
    logo?: string;
    logoSurface?: 'dark' | 'light' | 'transparent';
    tagline: string;
    description: string;
    businessType: string;
    city: string;
    areaHighlight: string;
    branchAddress: string;
    whatsapp: string;
    phoneDisplay: string;
    currency: string;
    currencyLabel: string;
    establishedYear?: string;
    badgeNote?: string;
    workingHours: {
      timezone: string;
      display: string;
      schedule: Array<{ day: number; open: string; close: string }>;
    };
    social: {
      instagram?: string;
      facebook?: string;
      tiktok?: string;
      mapUrl?: string;
    };
    story: {
      eyebrow: string;
      title: string;
      paragraphs: string[];
      quote: string;
      image?: string;
      imageAlt?: string;
      stats: Array<{ value: string; label: string }>;
    };
  };
  sections?: string[];
  theme: {
    preset: string;
    presets: Record<string, ThemePreset>;
  };
  booking?: BookingConfig;
  announcement: {
    enabled: boolean;
    text: string;
    code?: string;
    ctaText?: string;
    ctaTarget?: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    image?: string;
    imageAlt?: string;
    primaryCta: string;
    secondaryCta: string;
    secondaryCtaTarget?: string;
    trustNote: string;
  };
  trustBar: Array<{
    id: string;
    icon: string;
    title: string;
    subtitle: string;
  }>;
  menu: {
    categories: MenuCategory[];
    items: MenuItem[];
  };
  offers: {
    sectionTitle: string;
    sectionSubtitle: string;
    promoBanner?: {
      eyebrow: string;
      title: string;
      desc: string;
      code: string;
      image?: string;
      imageAlt?: string;
    };
    promoCodes: PromoCode[];
    combos: OfferCombo[];
  };
  delivery: {
    sectionTitle: string;
    sectionSubtitle: string;
    fee: number;
    freeOver: number;
    minOrder: number;
    estimatedTime: string;
    pickupEnabled: boolean;
    pickupLabel: string;
    pickupNote: string;
    zones: DeliveryZone[];
    paymentMethods: PaymentMethod[];
    mapEmbedUrl?: string;
    mapDirectionsUrl?: string;
  };
  whatsapp: {
    headerTitle: string;
    greeting: string;
    includeUtm: boolean;
    floatingEnabled: boolean;
    floatingLabel: string;
    floatingMessage: string;
    footerNote: string;
    labels: Record<string, string>;
  };
  social_proof: {
    sectionTitle: string;
    rating: string;
    reviewCount: string;
    disclaimer?: string;
    reviews: Array<{
      id: string;
      name: string;
      area: string;
      rating: number;
      order: string;
      text: string;
    }>;
  };
  faq: {
    sectionTitle: string;
    items: Array<{ id: string; question: string; answer: string }>;
  };
  ctaBanner: {
    headline: string;
    subheadline: string;
    buttonText: string;
    image?: string;
    imageAlt?: string;
  };
  seo: {
    title: string;
    description: string;
    keywords?: string;
    ogImage?: string;
    siteName?: string;
    locale?: string;
    canonicalUrl?: string;
    priceRange?: string;
    servesCuisine?: string;
  };
  tracking: {
    metaPixelId?: string;
    gaMeasurementId?: string;
    tiktokPixelId?: string;
    debug?: boolean;
  };
  pwa?: {
    name: string;
    shortName: string;
    description: string;
    themeColor: string;
    backgroundColor: string;
  };
  ui: Record<string, string>;
}
