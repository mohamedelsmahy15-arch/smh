import { useState } from 'react';
import { Calendar, Check, Clock, Copy, MessageCircle, User, X } from 'lucide-react';
import type { AppConfig, BookingForm, MenuItem } from '../types';
import {
  buildWhatsAppBookingMessage,
  buildWhatsAppUrl,
  copyTextSafely,
  isValidEgyptianMobile,
} from '../../js/whatsapp.js';
import { trackEvent } from '../../js/tracking.js';

interface BookingModalProps {
  config: AppConfig;
  service: MenuItem | null;
  savedName: string;
  savedPhone: string;
  utm: Record<string, string>;
  onClose: () => void;
  onPersistContact: (name: string, phone: string) => void;
}

export function BookingModal({
  config,
  service,
  savedName,
  savedPhone,
  utm,
  onClose,
  onPersistContact,
}: BookingModalProps) {
  const { business, booking, ui } = config;
  const slots = booking?.availableSlots || [];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [form, setForm] = useState<BookingForm>({
    name: savedName || '',
    phone: savedPhone || '',
    date: tomorrow,
    time: slots[0] || '',
    note: '',
  });
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  if (!service) return null;

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = ui.nameError || 'اكتب اسمك';
    if (!isValidEgyptianMobile(form.phone)) next.phone = ui.phoneError || 'رقم موبايل مصري غير صحيح';
    if (!form.date) next.date = ui.bookingDateError || 'اختار تاريخ الحجز';
    if (slots.length > 0 && !form.time) next.time = ui.bookingTimeError || 'اختار الموعد المناسب';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleReview = () => {
    if (!validate()) return;
    onPersistContact(form.name.trim(), form.phone.trim());
    setStep('review');
  };

  const waMessage =
    step === 'review' ? buildWhatsAppBookingMessage({ config, service, bookingForm: form, utm }) : '';
  const waHref = step === 'review' ? buildWhatsAppUrl(business.whatsapp, waMessage) : '#';

  const handleCopy = async () => {
    const ok = await copyTextSafely(waMessage);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendWhatsApp = () => {
    trackEvent('WhatsAppClick', {
      currency: business.currency || 'EGP',
      value: service.price || 0,
      content_name: service.name,
      mode: 'booking',
      utm_source: utm.utm_source || 'direct',
    });
  };

  return (
    <div
      className="anim-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={service.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="anim-sheet-up flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden border shadow-2xl"
        style={{
          backgroundColor: 'var(--t-bg)',
          borderColor: 'var(--t-line)',
          borderRadius: 'var(--t-radius-card)',
        }}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{
            backgroundColor: 'var(--t-surface)',
            borderColor: 'var(--t-line)',
          }}
        >
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--t-secondary)' }}>
              {booking?.sectionTitle || ui.bookNow}
            </p>
            <h2 className="font-display mt-0.5 text-xl font-bold" style={{ color: 'var(--t-ink)' }}>
              {service.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--t-ink-muted)' }}>
              {service.price > 0 && (
                <span className="font-bold tabular-nums" style={{ color: 'var(--t-ink)' }}>
                  {service.price} {business.currencyLabel}
                </span>
              )}
              {service.duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {service.duration}
                </span>
              )}
              {service.specialist && (
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {service.specialist}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border"
            style={{
              borderColor: 'var(--t-line)',
              color: 'var(--t-ink)',
              borderRadius: 'var(--t-radius-button)',
            }}
            aria-label={ui.modalClose}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'form' ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="book-name" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.nameLabel}
                </label>
                <input
                  id="book-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder={ui.namePlaceholder}
                  className="mt-1.5 min-h-[46px] w-full border px-4 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: errors.name ? 'var(--t-danger)' : 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="book-phone" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.phoneLabel}
                </label>
                <input
                  id="book-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder={ui.phonePlaceholder}
                  className="mt-1.5 min-h-[46px] w-full border px-4 text-right text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: errors.phone ? 'var(--t-danger)' : 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="book-date" className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ui.bookingDateLabel || 'التاريخ المفضل'}</span>
                </label>
                <input
                  id="book-date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.date}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, date: e.target.value }));
                    setErrors((prev) => ({ ...prev, date: '' }));
                  }}
                  className="mt-1.5 min-h-[46px] w-full border px-4 text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: errors.date ? 'var(--t-danger)' : 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
                {errors.date && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                    {errors.date}
                  </p>
                )}
              </div>

              {slots.length > 0 && (
                <div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                    {ui.bookingTimeLabel || 'الموعد المفضل'}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {slots.map((slot) => {
                      const active = form.time === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, time: slot }));
                            setErrors((prev) => ({ ...prev, time: '' }));
                          }}
                          aria-pressed={active}
                          className="min-h-[44px] cursor-pointer border px-3 text-xs font-bold transition-colors"
                          style={{
                            borderColor: active ? 'var(--t-accent)' : 'var(--t-line)',
                            backgroundColor: active ? 'var(--t-accent)' : 'var(--t-surface)',
                            color: active ? 'var(--t-accent-ink)' : 'var(--t-ink)',
                            borderRadius: 'var(--t-radius-button)',
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  {errors.time && (
                    <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-danger)' }}>
                      {errors.time}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="book-note" className="block text-xs font-semibold" style={{ color: 'var(--t-ink-muted)' }}>
                  {ui.orderNoteLabel}
                </label>
                <textarea
                  id="book-note"
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder={ui.orderNotePlaceholder}
                  className="mt-1.5 w-full border p-3.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--t-surface)',
                    borderColor: 'var(--t-line)',
                    color: 'var(--t-ink)',
                    borderRadius: 'var(--t-radius-input)',
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <pre
                className="overflow-x-auto whitespace-pre-wrap break-words border p-4 font-sans text-sm leading-loose"
                style={{
                  backgroundColor: 'var(--t-surface)',
                  borderColor: 'var(--t-line)',
                  color: 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-card)',
                }}
              >
                {waMessage}
              </pre>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="min-h-[40px] cursor-pointer text-xs font-semibold underline underline-offset-4"
                style={{ color: 'var(--t-ink-muted)' }}
              >
                {ui.editDetails}
              </button>
            </div>
          )}
        </div>

        <div
          className="border-t p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--t-surface)',
            borderColor: 'var(--t-line)',
          }}
        >
          {step === 'form' ? (
            <button
              type="button"
              onClick={handleReview}
              className="flex min-h-[50px] w-full cursor-pointer items-center justify-center px-5 text-base font-bold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--t-accent)',
                color: 'var(--t-accent-ink)',
                borderRadius: 'var(--t-radius-button)',
              }}
            >
              {ui.reviewOrder}
            </button>
          ) : (
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                onClick={handleSendWhatsApp}
                className="flex min-h-[50px] flex-1 items-center justify-center gap-2 px-5 text-sm font-bold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--t-whatsapp)',
                  color: 'var(--t-whatsapp-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>{ui.sendBooking || ui.sendWhatsApp}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 border px-4 text-sm font-semibold"
                style={{
                  borderColor: 'var(--t-line)',
                  color: copied ? 'var(--t-success)' : 'var(--t-ink)',
                  borderRadius: 'var(--t-radius-button)',
                }}
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                <span>{copied ? (ui.copiedOrder || 'تم النسخ') : (ui.copyBooking || 'نسخ الحجز')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
