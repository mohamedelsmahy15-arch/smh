export type SmhStyleMood = 'dark' | 'light';
export type SmhStyleFilter =
  | 'recommended'
  | 'dark-extra'
  | 'light-extra'
  | 'dark'
  | 'light'
  | 'all';

export interface SmhPresetPsychologyMeta {
  shortTitle: string;
  shortUse: string;
  mood: SmhStyleMood;
  specialties: string[];
}

export interface OrderedPresetEntry<T> {
  key: string;
  value: T;
  recommended: boolean;
  shortTitle: string;
  shortUse: string;
  mood: SmhStyleMood;
}

export interface SmhStyleFilterCounts {
  recommended: number;
  'dark-extra': number;
  'light-extra': number;
  dark: number;
  light: number;
  all: number;
}

export interface NextUnseenStyleResult {
  key: string;
  suggestedFilter: SmhStyleFilter;
  completedAll: boolean;
}

export const SMH_STYLE_FILTER_TABS: Array<{ key: SmhStyleFilter; label: string }> = [
  { key: 'recommended', label: 'الأنسب لك' },
  { key: 'dark-extra', label: 'داكن آخر' },
  { key: 'light-extra', label: 'فاتح' },
  { key: 'all', label: 'الكل' },
];

export const SMH_PRESET_PSYCHOLOGY: Record<string, SmhPresetPsychologyMeta> = {
  'brand-auto': {
    shortTitle: 'من لوجوك',
    shortUse: 'ألوان متناغمة من اللوجو',
    mood: 'dark',
    specialties: ['all'],
  },
  'dark-grill': {
    shortTitle: 'فحم داكن',
    shortUse: 'مشويات وفحم · دافئ',
    mood: 'dark',
    specialties: ['waqid', 'burger', 'crepe'],
  },
  'street-bold': {
    shortTitle: 'كرانشي حار',
    shortUse: 'كرنشي وستريت · قوي',
    mood: 'dark',
    specialties: ['crispy', 'crepe', 'burger', 'fashion'],
  },
  'dark-noir': {
    shortTitle: 'نوار فاخر',
    shortUse: 'برجر وسهرة · فخم',
    mood: 'dark',
    specialties: ['burger', 'waqid', 'pizza', 'seafood', 'cafe'],
  },
  'velvet-roma': {
    shortTitle: 'روما نبيتي',
    shortUse: 'بيتزا وفرن · نبيتي',
    mood: 'dark',
    specialties: ['pizza', 'waqid', 'cafe'],
  },
  'warm-street': {
    shortTitle: 'ستريت ذهبي',
    shortUse: 'كريب وشاورما · ذهبي',
    mood: 'dark',
    specialties: ['crepe', 'crispy', 'burger', 'waqid'],
  },
  'midnight-sea': {
    shortTitle: 'بحري ليلي',
    shortUse: 'أسماك وسهرة · فيروزي',
    mood: 'dark',
    specialties: ['seafood', 'clinic'],
  },
  'espresso-lounge': {
    shortTitle: 'إسبريسو',
    shortUse: 'كافيه وسهرة · دافئ',
    mood: 'dark',
    specialties: ['cafe', 'gelato'],
  },
  'gelato-soir': {
    shortTitle: 'جيلاتي سهرة',
    shortUse: 'جيلاتي وحلويات · ناعم',
    mood: 'dark',
    specialties: ['gelato', 'cafe'],
  },
  'light-cafe': {
    shortTitle: 'كافيه نهاري',
    shortUse: 'كافيه ومخبوزات · فاتح',
    mood: 'light',
    specialties: ['cafe', 'gelato', 'clinic'],
  },
  'alex-sea': {
    shortTitle: 'بحر فاتح',
    shortUse: 'أسماك نهاري · إسكندراني',
    mood: 'light',
    specialties: ['seafood', 'cafe'],
  },
  'alex-retro': {
    shortTitle: 'كورنيش زمان',
    shortUse: 'طابع كلاسيك · دافئ',
    mood: 'light',
    specialties: ['gelato', 'cafe', 'fashion', 'crepe'],
  },
  'minimal-clean': {
    shortTitle: 'مينيمال',
    shortUse: 'هادئ وواضح · فاتح',
    mood: 'light',
    specialties: ['clinic', 'cafe', 'pizza', 'seafood', 'fashion'],
  },
};

export function getPresetShortUse(presetKey: string): string {
  return SMH_PRESET_PSYCHOLOGY[presetKey]?.shortUse || '';
}

export function getPresetShortTitle(presetKey: string, fallbackLabel?: string): string {
  return SMH_PRESET_PSYCHOLOGY[presetKey]?.shortTitle || fallbackLabel || presetKey;
}

export function getPresetMood(
  presetKey: string,
  fallbackMode?: string,
  brandAutoMode?: SmhStyleMood
): SmhStyleMood {
  if (presetKey === 'brand-auto' && brandAutoMode) {
    return brandAutoMode;
  }
  const meta = SMH_PRESET_PSYCHOLOGY[presetKey];
  if (meta) return meta.mood;
  return fallbackMode === 'light' ? 'light' : 'dark';
}

export function getRecommendedPresetKeys(
  businessType = '',
  availableKeys: string[] = []
): string[] {
  const t = String(businessType || '').toLowerCase();
  let preferred: string[];

  if (/بحر|سمك|أسماك|اسماك|سي فود|seafood/.test(t)) {
    preferred = ['midnight-sea', 'dark-noir', 'alex-sea', 'minimal-clean'];
  } else if (/كافيه|قهو|كوفي|مخبز|bakery|cafe/.test(t)) {
    preferred = ['espresso-lounge', 'dark-noir', 'light-cafe', 'minimal-clean'];
  } else if (/جيلاتي|آيس|حلويات|وافل|gelato/.test(t)) {
    preferred = ['gelato-soir', 'espresso-lounge', 'alex-retro', 'light-cafe'];
  } else if (/بيتزا|pizza/.test(t)) {
    preferred = ['velvet-roma', 'dark-noir', 'warm-street', 'minimal-clean'];
  } else if (/برجر|burger/.test(t)) {
    preferred = ['dark-noir', 'dark-grill', 'warm-street', 'street-bold'];
  } else if (/كرنشي|كرانشي|كرسبي|فرايد|crispy/.test(t)) {
    preferred = ['street-bold', 'warm-street', 'dark-noir', 'dark-grill'];
  } else if (/كريب|شاورما|ستريت|crepe/.test(t)) {
    preferred = ['warm-street', 'street-bold', 'dark-grill', 'dark-noir'];
  } else if (/مشو|فحم|كفت|كباب|جزار|لحوم|grill|waqid/.test(t)) {
    preferred = ['dark-grill', 'dark-noir', 'warm-street', 'velvet-roma'];
  } else if (/عياد|دكتور|أسنان|اسنان|مركز|تجميل|صالون/.test(t)) {
    preferred = ['minimal-clean', 'midnight-sea', 'light-cafe', 'dark-noir'];
  } else if (/ملابس|متجر|ستور|أزياء|ازياء/.test(t)) {
    preferred = ['street-bold', 'dark-noir', 'minimal-clean', 'alex-retro'];
  } else {
    preferred = ['dark-noir', 'dark-grill', 'midnight-sea', 'light-cafe'];
  }

  if (availableKeys.length === 0) return preferred;
  const available = new Set(availableKeys);
  return preferred.filter((k) => available.has(k));
}

export function orderPresetEntries<T extends { label?: string; mode?: string }>(
  entries: Array<[string, T]>,
  businessType = '',
  brandAutoMode?: SmhStyleMood
): Array<OrderedPresetEntry<T>> {
  const keys = entries.map(([k]) => k);
  const recommendedList = getRecommendedPresetKeys(businessType, keys);
  const recSet = new Set(recommendedList);
  const map = new Map(entries);

  const ordered: Array<OrderedPresetEntry<T>> = [];

  if (map.has('brand-auto')) {
    const val = map.get('brand-auto') as T;
    const resolvedBrandMode: SmhStyleMood =
      brandAutoMode || (val?.mode === 'light' ? 'light' : 'dark');
    ordered.push({
      key: 'brand-auto',
      value: val,
      recommended: true,
      shortTitle: getPresetShortTitle('brand-auto', val?.label),
      shortUse: getPresetShortUse('brand-auto'),
      mood: resolvedBrandMode,
    });
    recSet.add('brand-auto');
  }

  for (const key of recommendedList) {
    if (key === 'brand-auto') continue;
    const value = map.get(key);
    if (value !== undefined) {
      ordered.push({
        key,
        value,
        recommended: true,
        shortTitle: getPresetShortTitle(key, value?.label),
        shortUse: getPresetShortUse(key),
        mood: getPresetMood(key, value?.mode, brandAutoMode),
      });
    }
  }

  for (const [key, value] of entries) {
    if (!recSet.has(key)) {
      ordered.push({
        key,
        value,
        recommended: false,
        shortTitle: getPresetShortTitle(key, value?.label),
        shortUse: getPresetShortUse(key),
        mood: getPresetMood(key, value?.mode, brandAutoMode),
      });
    }
  }

  return ordered;
}

export function filterOrderedPresetsByMood<T>(
  ordered: Array<OrderedPresetEntry<T>>,
  filter: SmhStyleFilter
): Array<OrderedPresetEntry<T>> {
  if (filter === 'all') return ordered;
  if (filter === 'recommended') {
    const recs = ordered.filter((p) => p.recommended);
    return recs.length > 0 ? recs : ordered.slice(0, 4);
  }
  if (filter === 'dark-extra') {
    return ordered.filter((p) => !p.recommended && p.mood === 'dark');
  }
  if (filter === 'light-extra') {
    return ordered.filter((p) => !p.recommended && p.mood === 'light');
  }
  return ordered.filter((p) => p.mood === filter);
}

export function getStyleFilterCounts<T>(
  ordered: Array<OrderedPresetEntry<T>>
): SmhStyleFilterCounts {
  return {
    recommended: filterOrderedPresetsByMood(ordered, 'recommended').length,
    'dark-extra': filterOrderedPresetsByMood(ordered, 'dark-extra').length,
    'light-extra': filterOrderedPresetsByMood(ordered, 'light-extra').length,
    dark: filterOrderedPresetsByMood(ordered, 'dark').length,
    light: filterOrderedPresetsByMood(ordered, 'light').length,
    all: ordered.length,
  };
}

export function getPreferredTabForPreset<T>(
  preset: OrderedPresetEntry<T>
): SmhStyleFilter {
  if (preset.recommended) return 'recommended';
  return preset.mood === 'light' ? 'light-extra' : 'dark-extra';
}

export function getFirstStyleForFilter<T>(
  ordered: Array<OrderedPresetEntry<T>>,
  filter: SmhStyleFilter,
  seenKeys: Iterable<string> = []
): string | null {
  const list = filterOrderedPresetsByMood(ordered, filter);
  if (list.length === 0) return null;
  const seen = new Set(seenKeys);
  const firstUnseen = list.find((p) => !seen.has(p.key));
  return (firstUnseen || list[0]).key;
}

export function getNextSmartPresetKey<T>(
  currentKey: string,
  list: Array<OrderedPresetEntry<T>>
): string {
  if (list.length === 0) return currentKey;
  const idx = list.findIndex((p) => p.key === currentKey);
  if (idx === -1) return list[0].key;
  return list[(idx + 1) % list.length].key;
}

/**
 * Walks through UNSEEN presets first inside the active filter tab,
 * then flows smoothly into remaining unseen presets across the full catalog
 * so the owner never gets trapped repeating styles they already saw.
 */
export function getNextUnseenStyleStep<T>(
  orderedAll: Array<OrderedPresetEntry<T>>,
  currentFilter: SmhStyleFilter,
  currentKey: string,
  seenKeys: Iterable<string>
): NextUnseenStyleResult {
  if (orderedAll.length === 0) {
    return { key: currentKey, suggestedFilter: currentFilter, completedAll: true };
  }
  const seen = new Set(seenKeys);
  seen.add(currentKey);

  const tabList = filterOrderedPresetsByMood(orderedAll, currentFilter);
  const unseenInTab = tabList.find((p) => !seen.has(p.key));
  if (unseenInTab) {
    return {
      key: unseenInTab.key,
      suggestedFilter: currentFilter,
      completedAll: false,
    };
  }

  // Flow seamlessly into the next unseen bucket in order: recommended -> dark-extra -> light-extra
  const bucketOrder: SmhStyleFilter[] = ['recommended', 'dark-extra', 'light-extra'];
  for (const bucket of bucketOrder) {
    const candidate = filterOrderedPresetsByMood(orderedAll, bucket).find(
      (p) => !seen.has(p.key)
    );
    if (candidate) {
      return {
        key: candidate.key,
        suggestedFilter: currentFilter === 'all' ? 'all' : bucket,
        completedAll: false,
      };
    }
  }

  // Everything has been seen! Stay put and signal completion (UI lets user reset or revisit).
  return {
    key: currentKey,
    suggestedFilter: currentFilter,
    completedAll: true,
  };
}

/**
 * Provides a calm, psychology-backed note when a warm savory venue (grill, burger,
 * pizza, crispy) previews a cool aquatic palette, or a seafood venue previews heavy
 * ember red, helping owners understand color–appetite congruence.
 */
export function getFoodMoodFitHint(
  businessType = '',
  presetKey = ''
): string | null {
  const t = String(businessType || '').toLowerCase();
  const isWarmSavory = /مشو|فحم|كفت|كباب|جزار|لحوم|برجر|بيتزا|كرنشي|كرانشي|كريب|شاورما|grill|burger|pizza|crispy|waqid/.test(t);
  const isSeafood = /بحر|سمك|أسماك|اسماك|سي فود|seafood/.test(t);

  if (isWarmSavory && (presetKey === 'midnight-sea' || presetKey === 'alex-sea')) {
    return 'ملاحظة بصرية: الأزرق الفيروزي أنسب للأسماك والبحريات — الدرجات الدافئة تفتح الشهية أكتر للمشويات واللحوم.';
  }
  if (isSeafood && (presetKey === 'dark-grill' || presetKey === 'velvet-roma')) {
    return 'ملاحظة بصرية: الأحمر والفحم أنسب للمشويات — الدرجات البحرية الهادئة بتدي إحساس طزاجة أعلى للأسماك.';
  }
  return null;
}

/**
 * Provides a calm, constructive note when an uploaded logo's native background
 * surface opposes the active preset's backdrop mode (dark logo on light theme
 * or vice versa), explaining why the crest medallion is used and noting that
 * matched styles integrate the logo directly without a frame.
 */
export function getLogoSurfaceFitHint(
  logoSurface?: string | null,
  themeMode?: string | null,
  hasLogo = false
): string | null {
  if (!hasLogo || !logoSurface || logoSurface === 'transparent') return null;
  if (logoSurface === 'dark' && themeMode === 'light') {
    return 'ملاحظة اللوجو: شعارك خلفيته داكنة، ففرّغناها تلقائياً عشان يندمج مع الستايل الفاتح بدون مربع أسود — ولو ألوانه فاتحة جداً بنحطه داخل ختم متناسق مع ألوان الصفحة.';
  }
  if (logoSurface === 'light' && themeMode === 'dark') {
    return 'ملاحظة اللوجو: شعارك خلفيته فاتحة، ففرّغناها تلقائياً عشان يندمج مع الستايل الداكن بدون مربع أبيض — ولو ألوانه داكنة جداً بنحطه داخل ختم فاتح أنيق.';
  }
  return null;
}
