import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChallengeShareUrl,
  buildSmhProjectRequestMessage,
  computeChallengeSummary,
  createInitialChallengeState,
  formatPresetTransition,
  getChallengeHostPrompt,
  getChallengeLauncherLabel,
  getChallengeVocabulary,
  getNextStageId,
  getPrevStageId,
  isStageGoalCompleted,
  recordMenuSaved,
  recordOrderTest,
  recordQrAction,
  recordStyleSwitch,
  setChallengeBrandName,
} from './challenge.js';
import { buildWhatsAppUrl } from './whatsapp.js';

test('challenge stage progression moves forward and backward cleanly', () => {
  assert.equal(getNextStageId('hero'), 'style');
  assert.equal(getNextStageId('style'), 'menu');
  assert.equal(getNextStageId('menu'), 'qr');
  assert.equal(getNextStageId('qr'), 'victory');
  assert.equal(getNextStageId('victory'), 'victory');

  assert.equal(getPrevStageId('hero'), 'hero');
  assert.equal(getPrevStageId('style'), 'hero');
  assert.equal(getPrevStageId('menu'), 'style');
  assert.equal(getPrevStageId('victory'), 'qr');
});

test('challenge records real style, menu, detail, and QR actions immutably', () => {
  const initial = createInitialChallengeState('dark-grill');
  assert.equal(isStageGoalCompleted(initial, 'style'), false);

  const samePreset = recordStyleSwitch(initial, 'dark-grill');
  assert.equal(samePreset.styleChanges, 0);

  const switched = recordStyleSwitch(initial, 'alex-sea');
  assert.equal(switched.styleChanges, 1);
  assert.equal(switched.currentPreset, 'alex-sea');
  assert.equal(initial.styleChanges, 0);
  assert.equal(isStageGoalCompleted(switched, 'style'), true);

  const saved = recordMenuSaved(switched, 'كفتة بلدي', '120 ج ← 130 ج');
  assert.equal(saved.menuSaved, 1);
  assert.equal(saved.lastModifiedItemName, 'كفتة بلدي');
  assert.equal(saved.lastModifiedDetail, '120 ج ← 130 ج');
  assert.equal(isStageGoalCompleted(saved, 'menu'), true);

  const withQr = recordQrAction(saved);
  assert.equal(withQr.qrInteracted, 1);
  assert.equal(isStageGoalCompleted(withQr, 'qr'), true);

  const summary = computeChallengeSummary(withQr);
  assert.deepEqual(summary, {
    scorePercent: 100,
    milestonesDone: 3,
    totalMilestones: 3,
    customizedStyle: true,
    editedMenu: true,
    builtQr: true,
  });

  assert.equal(formatPresetTransition('مشويات داكن', 'بحر إسكندرية'), 'مشويات داكن ← بحر إسكندرية');
  assert.equal(formatPresetTransition('مشويات داكن', 'مشويات داكن'), 'مشويات داكن');
});

test('challenge prompts and share URLs stay cleanly localized and scoped', () => {
  const prompt = getChallengeHostPrompt('hero', 'وقيد');
  assert.match(prompt, /وقيد/);

  const url = buildChallengeShareUrl(
    'https://smh.example.com/?hub=smh&theme=alex-sea#smh',
    'seafood'
  );
  assert.equal(url, 'https://smh.example.com/?theme=alex-sea&demo=seafood&challenge=1');
});

test('challenge launcher labels adapt cleanly by business activity and mode', () => {
  assert.equal(getChallengeLauncherLabel('عيادة أسنان', 'booking'), 'جرّب موقعك كصاحب العيادة');
  assert.equal(getChallengeLauncherLabel('كافيه وحلويات', 'order'), 'جرّب موقعك كصاحب الكافيه');
  assert.equal(getChallengeLauncherLabel('متجر ملابس كاجوال', 'order'), 'جرّب موقعك كصاحب المتجر');
  assert.equal(getChallengeLauncherLabel('مطعم مشويات على الفحم', 'order'), 'جرّب تحدي صاحب المطعم');
});

test('recordOrderTest, setChallengeBrandName, and buildSmhProjectRequestMessage stay accurate', () => {
  const base = createInitialChallengeState('dark-grill');
  const named = setChallengeBrandName(base, '  مطعم الباشا  ');
  const tested = recordOrderTest(named);
  assert.equal(named.customBrandName, 'مطعم الباشا');
  assert.equal(tested.testedOrder, 1);

  const brief = buildSmhProjectRequestMessage({
    templateName: 'وقيد',
    businessType: 'مطعم مشويات على الفحم',
    customBrandName: tested.customBrandName,
    city: 'الإسكندرية',
    mode: 'order',
    presetTransition: 'مشويات داكن ← بحر إسكندرية',
    editedItemName: 'كفتة بلدي',
    editedDetail: '120 ج ← 130 ج',
    qrTested: true,
    orderFlowTested: true,
    note: 'أريد ربط 3 فروع',
  });
  assert.match(brief, /مطعم الباشا/);
  assert.match(brief, /مشويات داكن ← بحر إسكندرية/);
  assert.match(brief, /كفتة بلدي/);
  assert.match(brief, /كود QR/);
  assert.match(brief, /أريد ربط 3 فروع/);
});

test('getChallengeVocabulary and briefs adapt cleanly for clinic booking and fashion retail', () => {
  const clinicVocab = getChallengeVocabulary('عيادة أسنان وتجميل', 'booking');
  assert.equal(clinicVocab.kind, 'booking');
  assert.equal(clinicVocab.menuShort, 'الخدمات');
  assert.equal(clinicVocab.qrLedgerLabel, 'كود QR للاستقبال');
  assert.match(getChallengeHostPrompt('hero', 'نور دينتال', 'عيادة أسنان وتجميل', 'booking'), /قبل ما يحجز/);
  assert.match(getChallengeHostPrompt('qr', 'نور دينتال', 'عيادة أسنان وتجميل', 'booking'), /للاستقبال/);

  const clinicBrief = buildSmhProjectRequestMessage({
    templateName: 'نور دينتال',
    businessType: 'عيادة أسنان وتجميل',
    mode: 'booking',
    presetTransition: 'أبيض هادئ',
    qrTested: true,
    orderFlowTested: true,
  });
  assert.match(clinicBrief, /صفحة خدمات وحجز مواعيد/);
  assert.match(clinicBrief, /للاستقبال والحجز/);
  assert.doesNotMatch(clinicBrief, /للطاولات/);

  const fashionVocab = getChallengeVocabulary('متجر ملابس كاجوال', 'order');
  assert.equal(fashionVocab.kind, 'retail');
  assert.equal(fashionVocab.menuShort, 'المنتجات');
  assert.equal(fashionVocab.qrLedgerLabel, 'كود QR للمتجر والتغليف');

  const fashionBrief = buildSmhProjectRequestMessage({
    templateName: 'فَرِيد ستور',
    businessType: 'متجر ملابس كاجوال',
    mode: 'order',
    presetTransition: 'ستريت جريء',
    qrTested: true,
  });
  assert.match(fashionBrief, /متجر إلكتروني \+ طلب واتساب/);
  assert.match(fashionBrief, /للمتجر والتغليف/);
  assert.doesNotMatch(fashionBrief, /منيو/);

  const waUrl = buildWhatsAppUrl('01024235205', clinicBrief);
  assert.ok(waUrl.startsWith('https://wa.me/201024235205?text='));
});

test('customized multi-specialty brief reflects owner brand and combo without leaking generic demo name', () => {
  const comboBrief = buildSmhProjectRequestMessage({
    templateName: 'فرن لوران',
    businessType: 'مطعم (بيتزا · مشويات · كريب وشاورما)',
    customBrandName: 'فرن لوران',
    city: 'الإسكندرية',
    mode: 'order',
    presetTransition: 'سهرة فخمة ← ستريت فود دافئ',
    editedItemName: 'مارجريتا نابولي',
    editedDetail: '195 ج ← 205 ج',
    qrTested: true,
  });
  assert.match(comboBrief, /فرن لوران/);
  assert.match(comboBrief, /بيتزا · مشويات · كريب وشاورما/);
  assert.match(comboBrief, /سهرة فخمة ← ستريت فود دافئ/);
  assert.match(comboBrief, /مارجريتا نابولي \(195 ج ← 205 ج\)/);
  assert.doesNotMatch(comboBrief, /وقيد/);
});


