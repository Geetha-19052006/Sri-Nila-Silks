import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Video, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import './VideoCallShopping.css';

type BookingDetails = {
  name: string;
  phone: string;
  email: string;
  collection: string;
  timeSlot: string;
  language: string;
};
type BookingField = keyof BookingDetails;
type BookingErrors = Partial<Record<BookingField, string>>;

const initialDetails: BookingDetails = { name: '', phone: '', email: '', collection: '', timeSlot: '', language: '' };
const categories = ['Silk Sarees', 'Bridal Lehengas', 'Salwar Suits', 'Kurtis', 'Handbags', 'Bed Covers', 'Bottles', 'Lounge Wear'];
const timeSlots = ['11 AM \u2013 1 PM', '2 PM \u2013 4 PM', '5 PM \u2013 7 PM', '7 PM \u2013 9 PM'];
const languages = ['Tamil', 'English'];

function fieldError(field: BookingField, value: string) {
  if (field === 'name' && !value.trim()) return 'Please enter your full name.';
  if (field === 'phone' && !/^\d{10}$/.test(value)) return 'Enter a valid 10-digit Indian phone number.';
  if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
  if (field === 'collection' && !value) return 'Choose a collection.';
  if (field === 'timeSlot' && !value) return 'Choose a preferred time slot.';
  if (field === 'language' && !value) return 'Choose a language.';
  return '';
}

function VideoCallBookingModal({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [details, setDetails] = useState<BookingDetails>(initialDetails);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [loading, onClose]);

  const updateField = (field: BookingField, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: fieldError(field, value) || undefined }));
  };

  const validateAll = () => {
    const nextErrors: BookingErrors = {};
    (Object.keys(details) as BookingField[]).forEach((field) => {
      const error = fieldError(field, details[field]);
      if (error) nextErrors[field] = error;
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateAll()) return;
    setLoading(true);
    // TODO: Connect VITE_VIDEO_CALL_SCRIPT_URL (Google Apps Script)
    window.setTimeout(() => {
      setLoading(false);
      setConfirmed(true);
    }, 650);
  };

  const renderError = (field: BookingField) => errors[field] ? <span className="vcs-error" role="alert">{t(errors[field])}</span> : null;

  return (
    <div className="vcs-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget && !loading) onClose(); }}>
      <section className="vcs-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button ref={closeRef} type="button" className="vcs-modal-close" aria-label="Close booking form" onClick={onClose} disabled={loading}><X size={21} /></button>
        {confirmed ? (
          <div className="vcs-confirmation">
            <span className="vcs-confirmation-mark" aria-hidden="true">&#10003;</span>
            <p className="vcs-modal-eyebrow">{t('SRI NILA SILKS VIRTUAL SHOWROOM')}</p>
            <h2 id={titleId}>{t('Booking Confirmed')}</h2>
            <p className="vcs-confirmation-intro">{t('Thank you, {name}. Your video call request is ready.', { name: details.name })}</p>
            <dl className="vcs-booking-summary">
              <div><dt>{t('Phone')}</dt><dd>{details.phone}</dd></div>
              <div><dt>{t('Email')}</dt><dd>{details.email}</dd></div>
              <div><dt>{t('Collection')}</dt><dd>{t(details.collection)}</dd></div>
              <div><dt>{t('Preferred time')}</dt><dd>{details.timeSlot}</dd></div>
              <div><dt>{t('Language')}</dt><dd>{t(details.language)}</dd></div>
            </dl>
            <p className="vcs-demo-note">{t('This is a frontend-only confirmation preview.')}</p>
            <button type="button" className="vcs-submit" onClick={onClose}>{t('DONE')}</button>
          </div>
        ) : (
          <>
            <p className="vcs-modal-eyebrow">{t('PERSONAL STYLE APPOINTMENT')}</p>
            <h2 id={titleId}>{t('Book a Video Call')}</h2>
            <p className="vcs-modal-intro">{t('Share a few details and choose a time for your showroom visit.')}</p>
            <form className="vcs-booking-form" onSubmit={handleSubmit} noValidate>
              <label className="vcs-field">
                <span>{t('Full Name')}</span>
                <input autoComplete="name" value={details.name} onChange={(event) => updateField('name', event.target.value)} onBlur={() => setErrors((current) => ({ ...current, name: fieldError('name', details.name) || undefined }))} aria-invalid={Boolean(errors.name)} />
                {renderError('name')}
              </label>
              <label className="vcs-field">
                <span>{t('Phone Number')}</span>
                <input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={details.phone} onChange={(event) => updateField('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} onBlur={() => setErrors((current) => ({ ...current, phone: fieldError('phone', details.phone) || undefined }))} aria-invalid={Boolean(errors.phone)} />
                {renderError('phone')}
              </label>
              <label className="vcs-field">
                <span>{t('Your Email Address')}</span>
                <input type="email" autoComplete="email" placeholder={t("We'll send booking confirmation here")} value={details.email} onChange={(event) => updateField('email', event.target.value)} onBlur={() => setErrors((current) => ({ ...current, email: fieldError('email', details.email) || undefined }))} aria-invalid={Boolean(errors.email)} />
                {renderError('email')}
              </label>
              <label className="vcs-field">
                <span>{t('Collection / Category')}</span>
                <select value={details.collection} onChange={(event) => updateField('collection', event.target.value)} onBlur={() => setErrors((current) => ({ ...current, collection: fieldError('collection', details.collection) || undefined }))} aria-invalid={Boolean(errors.collection)}>
                  <option value="">{t('Select a collection')}</option>
                  {categories.map((category) => <option key={category} value={category}>{t(category)}</option>)}
                </select>
                {renderError('collection')}
              </label>
              <label className="vcs-field">
                <span>{t('Preferred Time Slot')}</span>
                <select value={details.timeSlot} onChange={(event) => updateField('timeSlot', event.target.value)} onBlur={() => setErrors((current) => ({ ...current, timeSlot: fieldError('timeSlot', details.timeSlot) || undefined }))} aria-invalid={Boolean(errors.timeSlot)}>
                  <option value="">{t('Select a time')}</option>
                  {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
                {renderError('timeSlot')}
              </label>
              <label className="vcs-field">
                <span>{t('Language')}</span>
                <select value={details.language} onChange={(event) => updateField('language', event.target.value)} onBlur={() => setErrors((current) => ({ ...current, language: fieldError('language', details.language) || undefined }))} aria-invalid={Boolean(errors.language)}>
                  <option value="">{t('Select a language')}</option>
                  {languages.map((language) => <option key={language} value={language}>{t(language)}</option>)}
                </select>
                {renderError('language')}
              </label>
              <button className="vcs-submit" type="submit" disabled={loading}>{loading ? t('PREPARING YOUR REQUEST...') : t('CONFIRM VIDEO CALL')}</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export function VideoCallShopping() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section id="video-call-shopping" className="video-call-shopping" aria-labelledby="video-call-shopping-title">
      <div className="video-call-shopping-grid">
        <div className="video-showcase-visual" aria-label="Virtual showroom preview on laptop and phone">
          <div className="video-laptop">
            <div className="video-laptop-bezel">
              <span className="video-laptop-camera" aria-hidden="true" />
              <div className="video-laptop-screen">
                <img src={encodeURI('/banners/vd call1.jpg')} alt="Sri Nila Silks stylist presenting a saree during a video shopping appointment" />
                <span className="video-screen-caption">SRI NILA SILKS | SILK EDIT</span>
              </div>
            </div>
            <div className="video-laptop-base" aria-hidden="true"><span /></div>
          </div>
          <div className="video-phone">
            <div className="video-phone-screen">
              <span className="video-phone-notch" aria-hidden="true"><i /></span>
              <img src={encodeURI('/banners/vd call2.jpg')} alt="Sri Nila Silks stylist presenting an embroidered saree during a video shopping appointment" />
            </div>
          </div>
        </div>
        <div className="video-call-shopping-inner">
          <p className="video-call-shopping-eyebrow">{t('Discover Your Style in Sri Nila Silks Virtual Showroom Experience')}</p>
          <h2 id="video-call-shopping-title">{t('Explore Our Video Call Shopping Experience')}</h2>
          <button type="button" className="video-call-book-button" onClick={() => setIsOpen(true)}><Video size={18} strokeWidth={1.8} aria-hidden="true" />{t('BOOK A VIDEO CALL')}</button>
        </div>
      </div>
      {isOpen && <VideoCallBookingModal onClose={() => setIsOpen(false)} />}
    </section>
  );
}
