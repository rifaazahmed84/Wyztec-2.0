import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { enabledEnvironment, pageView, readConsent, setConsent } from '../analytics';
import './AnalyticsConsent.css';

export default function AnalyticsConsent() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => readConsent() === null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    pageView(pathname);
  }, [pathname]);
  if (!mounted || !enabledEnvironment()) return null;
  function choose(value: 'granted' | 'denied') {
    setConsent(value);
    setOpen(false);
  }
  return (
    <>
      <button className="analytics-preferences" onClick={() => setOpen(!open)} aria-expanded={open}>
        Analytics preferences
      </button>
      {open && (
        <section className="analytics-consent" aria-label="Analytics cookie preferences">
          <strong>Optional analytics cookies</strong>
          <p>
            With your permission, we use Google Analytics to understand page visits and improve this
            website. Google receives usage and device information and stores analytics cookies. We
            do not send your enquiry details or search terms. Your choice is saved for six months;
            you can change it anytime using Analytics preferences in the footer.
          </p>
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            Google Privacy Policy
          </a>
          <div className="analytics-actions">
            <button className="button" onClick={() => choose('denied')}>
              Decline analytics
            </button>
            <button className="button" onClick={() => choose('granted')}>
              Allow analytics
            </button>
          </div>
        </section>
      )}
    </>
  );
}
