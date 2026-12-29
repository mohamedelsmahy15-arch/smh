import type { AppConfig } from '../types';

export interface MenuItemDiff {
  itemId: string;
  itemName: string;
  kind: 'price' | 'size-price' | 'sold-out' | 'name' | 'photo' | 'desc' | 'added' | 'removed';
  summary: string;
  fromPrice?: number;
  toPrice?: number;
}

export interface DraftMenuDiffReport {
  changes: MenuItemDiff[];
  byItemId: Record<string, MenuItemDiff[]>;
  primaryHeadline: string;
  count: number;
}

/**
 * Computes human-readable before/after changes between the live config
 * and the merchant's draft inside the Control Hub so owners immediately
 * feel ownership and see exact price updates before & after saving.
 */
export function computeDraftMenuDiff(
  liveConfig: AppConfig,
  draftConfig: AppConfig
): DraftMenuDiffReport {
  const currency = draftConfig.business.currencyLabel || 'ج';
  const liveItems = liveConfig.menu.items || [];
  const draftItems = draftConfig.menu.items || [];

  const liveById = new Map(liveItems.map((item) => [item.id, item]));
  const draftById = new Map(draftItems.map((item) => [item.id, item]));

  const changes: MenuItemDiff[] = [];
  const byItemId: Record<string, MenuItemDiff[]> = {};

  const pushDiff = (diff: MenuItemDiff) => {
    changes.push(diff);
    if (!byItemId[diff.itemId]) byItemId[diff.itemId] = [];
    byItemId[diff.itemId].push(diff);
  };

  for (const draftItem of draftItems) {
    const liveItem = liveById.get(draftItem.id);
    if (!liveItem) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'added',
        summary: `صنف جديد (${draftItem.price} ${currency})`,
      });
      continue;
    }

    const hasSizes = Array.isArray(draftItem.sizes) && draftItem.sizes.length > 0;
    if (!hasSizes && liveItem.price !== draftItem.price) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'price',
        summary: `كان ${liveItem.price} ${currency} ← بقى ${draftItem.price} ${currency}`,
        fromPrice: liveItem.price,
        toPrice: draftItem.price,
      });
    }

    if (hasSizes) {
      const liveSizes = new Map((liveItem.sizes || []).map((s) => [s.id, s]));
      for (const sz of draftItem.sizes || []) {
        const prevSz = liveSizes.get(sz.id);
        if (prevSz && prevSz.price !== sz.price) {
          pushDiff({
            itemId: draftItem.id,
            itemName: draftItem.name,
            kind: 'size-price',
            summary: `${sz.label}: كان ${prevSz.price} ${currency} ← بقى ${sz.price} ${currency}`,
            fromPrice: prevSz.price,
            toPrice: sz.price,
          });
        }
      }
    }

    if (Boolean(liveItem.soldOut) !== Boolean(draftItem.soldOut)) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'sold-out',
        summary: draftItem.soldOut ? 'الحالة: متاح ← نفد' : 'الحالة: نفد ← متاح',
      });
    }

    if (liveItem.name !== draftItem.name) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'name',
        summary: `الاسم: «${liveItem.name}» ← «${draftItem.name}»`,
      });
    }

    if (liveItem.image !== draftItem.image) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'photo',
        summary: 'تم تحديث الصورة',
      });
    }

    if (liveItem.desc !== draftItem.desc) {
      pushDiff({
        itemId: draftItem.id,
        itemName: draftItem.name,
        kind: 'desc',
        summary: 'تم تحديث الوصف',
      });
    }
  }

  for (const liveItem of liveItems) {
    if (!draftById.has(liveItem.id)) {
      pushDiff({
        itemId: liveItem.id,
        itemName: liveItem.name,
        kind: 'removed',
        summary: `تم حذف «${liveItem.name}»`,
      });
    }
  }

  let primaryHeadline = '';
  if (changes.length === 1) {
    const first = changes[0];
    primaryHeadline =
      first.kind === 'added' || first.kind === 'removed'
        ? first.summary
        : `«${first.itemName}»: ${first.summary}`;
  } else if (changes.length > 1) {
    const first = changes[0];
    primaryHeadline = `عدّلت ${changes.length} تغييرات — أولها «${first.itemName}» (${first.summary})`;
  }

  return {
    changes,
    byItemId,
    primaryHeadline,
    count: changes.length,
  };
}
