import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { SMH_COPY, SMH_SITE_CONTACT } from '../../data/smhSiteData';
import {
  buildInquiryMessage,
  buildSmhWhatsAppUrl,
  validateSmhInquiryForm,
  type SmhFormErrors,
  type SmhInquiryForm,
  type SmhLang,
  type SmhPackageId,
} from '../../utils/smhSite';
import { SmhCard } from './SmhCard';

interface SmhContactSectionProps {
  lang: SmhLang;
  preselectedPackage: SmhPackageId | 'unsure';
  prefillBusinessName?: string;
  prefillBusinessType?: string;
}

export function SmhContactSection({
  lang,
  preselectedPackage,
  prefillBusinessName = '',
  prefillBusinessType = '',
}: SmhContactSectionProps) {
  const t = SMH_COPY[lang].contactSection;

  const [form, setForm] = useState<SmhInquiryForm>({
    name: '',
    businessName: prefillBusinessName,
    businessType: prefillBusinessType,
    phone: '',
    packageId: preselectedPackage,
    note: '',
  });
  const [errors, setErrors] = useState<SmhFormErrors>({});
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [touchedFields, setTouchedFields] = useState({
    businessName: false,
    businessType: false,
  });

  useEffect(() => {
    setForm((prev) => ({ ...prev, packageId: preselectedPackage }));
  }, [preselectedPackage]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      businessName: touchedFields.businessName ? prev.businessName : prefillBusinessName,
      businessType: touchedFields.businessType ? prev.businessType : prefillBusinessType,
    }));
  }, [prefillBusinessName, prefillBusinessType, touchedFields.businessName, touchedFields.businessType]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(SMH_SITE_CONTACT.phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateSmhInquiryForm(form, lang);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const msg = buildInquiryMessage(form, lang);
    setPreparedUrl(buildSmhWhatsAppUrl(msg));
  };

  const directWaUrl = buildSmhWhatsAppUrl(
    lang === 'ar'
      ? 'أهلاً SMH Digital Solutions، حابب أستفسر عن الحل المناسب لنشاطي.'
      : 'Hello SMH Digital Solutions, I would like to discuss the right setup for my business.'
  );

  return (
    <section
      id="contact"
      className="scroll-mt-16 border-t border-white/10 bg-[#020D1E]/95 py-16 sm:py-24"
      aria-labelledby="contact-heading"
    >
      <div className="smh-rv mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Direct contact column */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs font-bold text-[#FCD978]">{t.kicker}</p>
            <h2
              id="contact-heading"
              className="mt-3 text-balance text-2xl font-extrabold leading-snug text-white sm:text-4xl"
            >
              {t.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E6EBF0]/85 sm:text-base">
              {t.subtitle}
            </p>
            <p className="mt-4 rounded-xl border border-[#DBA434]/35 bg-[#081C40]/85 px-4 py-3 text-xs leading-relaxed text-[#D3D3D3]">
              {lang === 'ar'
                ? 'الخطوة التانية (اختيارية): بعد ما تجرّب النموذج، ابعت اللوجو ولينك صفحتك على واتساب لمراجعة يدوية مجانية من محمد، وهنرشّحلك أنسب شكل يزوّد طلباتك. ولو نشاطك غير المطاعم (عيادة / متجر / شركة) اختار نوع نشاطك في الفورم وهنظبّطه لك.'
                : 'Step 2 (optional): After trying the demo, send your logo & Facebook link on WhatsApp for a free manual review by Mohamed. Non-restaurant businesses (clinics, retail, services) are welcome via the form too.'}
            </p>
          </div>

          <SmhCard className="mt-8 rounded-2xl border border-[#D3D3D3]/16 bg-[#081C40]/88 p-6">
            <p className="text-xs font-semibold text-[#FCD978]">{t.directLabel}</p>
            <p className="mt-2 text-2xl font-extrabold tracking-wide text-white tabular-nums">
              <span dir="ltr" className="inline-block select-all">
                {SMH_SITE_CONTACT.phoneDisplay}
              </span>
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="smh-btn-glow smh-icon-trigger smh-ico-wa inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#074C40] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0A6253]"
              >
                <MessageCircle className="smh-ico h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                <span>{t.openDirectWa}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border border-white/15 px-4 text-xs font-semibold text-[#D3D3D3] transition-colors hover:border-[#DBA434]/60 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#FCD978]" aria-hidden="true" />
                    <span>{t.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{t.copyBtn}</span>
                  </>
                )}
              </button>
            </div>
          </SmhCard>
        </div>

        {/* Form column */}
        <div className="lg:col-span-7">
          {preparedUrl ? (
            <SmhCard
              role="status"
              aria-live="polite"
              className="flex h-full flex-col justify-center rounded-xl border border-[#DBA434]/50 bg-[#020D1E]/95 p-6 sm:p-8"
            >
              <p className="text-lg font-bold text-[#FCD978]">{t.readyTitle}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#D3D3D3]/90">{t.readyBody}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={preparedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="smh-btn-glow smh-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md px-6 text-sm font-bold text-[#020D1E]"
                >
                  <span>{t.openPreparedWa}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreparedUrl(null)}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-white/15 px-5 text-sm font-medium text-[#D3D3D3] transition-colors hover:border-white/35 hover:text-white"
                >
                  {t.editAgain}
                </button>
              </div>
            </SmhCard>
          ) : (
            <SmhCard
              as="form"
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-white/12 bg-[#020D1E]/95 p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="smh-name" className="block text-xs font-semibold text-[#D3D3D3]">
                    {t.labels.name}
                  </label>
                  <input
                    id="smh-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={t.placeholders.name}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-2 h-11 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 text-sm text-white placeholder-[#D3D3D3]/40 focus:border-[#DBA434] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="smh-biz" className="block text-xs font-semibold text-[#D3D3D3]">
                    {t.labels.businessName}
                  </label>
                  <input
                    id="smh-biz"
                    type="text"
                    value={form.businessName}
                    onChange={(e) => {
                      setTouchedFields((prev) => ({ ...prev, businessName: true }));
                      setForm((prev) => ({ ...prev, businessName: e.target.value }));
                      if (errors.businessName) {
                        setErrors((prev) => ({ ...prev, businessName: undefined }));
                      }
                    }}
                    placeholder={t.placeholders.businessName}
                    aria-invalid={Boolean(errors.businessName)}
                    className="mt-2 h-11 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 text-sm text-white placeholder-[#D3D3D3]/40 focus:border-[#DBA434] focus:outline-none"
                  />
                  {errors.businessName && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.businessName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="smh-type" className="block text-xs font-semibold text-[#D3D3D3]">
                    {t.labels.businessType}
                  </label>
                  <input
                    id="smh-type"
                    type="text"
                    value={form.businessType}
                    onChange={(e) => {
                      setTouchedFields((prev) => ({ ...prev, businessType: true }));
                      setForm((prev) => ({ ...prev, businessType: e.target.value }));
                    }}
                    placeholder={t.placeholders.businessType}
                    className="mt-2 h-11 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 text-sm text-white placeholder-[#D3D3D3]/40 focus:border-[#DBA434] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="smh-phone" className="block text-xs font-semibold text-[#D3D3D3]">
                    {t.labels.phone}
                  </label>
                  <input
                    id="smh-phone"
                    type="tel"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder={t.placeholders.phone}
                    aria-invalid={Boolean(errors.phone)}
                    className="mt-2 h-11 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 text-sm text-white placeholder-[#D3D3D3]/40 focus:border-[#DBA434] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="smh-package" className="block text-xs font-semibold text-[#D3D3D3]">
                  {t.labels.packageId}
                </label>
                <select
                  id="smh-package"
                  value={form.packageId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      packageId: e.target.value as SmhInquiryForm['packageId'],
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 text-sm text-white focus:border-[#DBA434] focus:outline-none"
                >
                  <option value="launch">{t.packageOptions.launch}</option>
                  <option value="smart">{t.packageOptions.smart}</option>
                  <option value="business">{t.packageOptions.business}</option>
                  <option value="unsure">{t.packageOptions.unsure}</option>
                </select>
              </div>

              <div className="mt-5">
                <label htmlFor="smh-note" className="block text-xs font-semibold text-[#D3D3D3]">
                  {t.labels.note}
                </label>
                <textarea
                  id="smh-note"
                  rows={3}
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder={t.placeholders.note}
                  className="mt-2 w-full rounded-md border border-white/15 bg-[#06142B] px-3.5 py-2.5 text-sm text-white placeholder-[#D3D3D3]/40 focus:border-[#DBA434] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="smh-btn-glow smh-btn-primary mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-6 text-sm font-bold text-[#020D1E]"
              >
                <span>{t.submitBtn}</span>
              </button>
            </SmhCard>
          )}
        </div>
      </div>
    </section>
  );
}
