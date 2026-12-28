export type SmhStyleMood = 'dark' | 'light';
export type SmhStyleFilter = 'recommended' | 'dark' | 'light' | 'all';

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

export const SMH_STYLE_FILTER_TABS: Array<{ key: SmhStyleFilter; label: string }> = [
  { key: 'recommended', label: 'الأنسب لك' },
  { key: 'dark', label: 'داكن فاخر' },
  { key: 'light', label: 'فاتح مريح' },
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

export function getPresetMood(presetKey: string, fallbackMode?: string): SmhStyleMood {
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
  } else if (/مشوي|فحم|كفت|كباب|جزار|لحوم|grill|waqid/.test(t)) {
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
  businessType = ''
): Array<OrderedPresetEntry<T>> {
  const keys = entries.map(([k]) => k);
  const recommendedList = getRecommendedPresetKeys(businessType, keys);
  const recSet = new Set(recommendedList);
  const map = new Map(entries);

  const ordered: Array<OrderedPresetEntry<T>> = [];

  if (map.has('brand-auto')) {
    const val = map.get('brand-auto') as T;
    ordered.push({
      key: 'brand-auto',
      value: val,
      recommended: true,
      shortTitle: getPresetShortTitle('brand-auto', val?.label),
      shortUse: getPresetShortUse('brand-auto'),
      mood: getPresetMood('brand-auto', val?.mode),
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
        mood: getPresetMood(key, value?.mode),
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
        mood: getPresetMood(key, value?.mode),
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
  return ordered.filter((p) => p.mood === filter);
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
