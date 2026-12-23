'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/context/LanguageContext';
import { COMPANY } from '@/lib/company';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';

export default function PregradeCustomerTermsModal({
  open,
  zh,
  onClose,
}: {
  open: boolean;
  zh: boolean;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const copy = customerCopy(zh);
  const page = t.termsPage;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="pg-terms pg-root" role="dialog" aria-modal="true" aria-label={page.title}>
      <button type="button" className="pg-terms-scrim" aria-label={copy.close} onClick={onClose} />
      <div className="pg-terms-panel">
        <div className="pg-terms-head">
          <h2>{page.title}</h2>
          <button ref={closeRef} type="button" className="pg-terms-close" onClick={onClose}>
            {copy.close}
          </button>
        </div>
        <div className="pg-terms-body">
          <p>{page.intro}</p>
          {page.sections.map((section) => (
            <section key={section.num}>
              <h3>
                {section.num} {section.heading}
              </h3>
              {section.num === '01' ? (
                <p>
                  {COMPANY.legalName}
                  <br />
                  {page.brLabel} {COMPANY.brNumber}
                  <br />
                  {page.hongKong}
                </p>
              ) : null}
              {section.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
