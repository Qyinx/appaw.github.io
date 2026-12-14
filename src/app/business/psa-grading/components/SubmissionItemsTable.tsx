'use client';

import { Check, NavArrowDown, Search } from 'iconoir-react';
import React, { useEffect, useMemo, useState } from 'react';
import { gradingImageUrlForBrowser } from '@/lib/grading/image-url';
import type { GradingSubmissionItem } from '@/lib/grading/types';
import WorkspaceLightbox, {
  type WorkspaceLightboxImage,
} from '@/components/ui/WorkspaceLightbox';

type TableCopy = {
  title: string;
  description: string;
  certNumber: string;
  grade: string;
  pending: string;
  image?: string;
  viewImage?: string;
  closePreview?: string;
  frontLabel?: string;
  backLabel?: string;
  openCertLookup?: string;
  certLabel?: string;
  emptyTitle?: string;
  emptyBody?: string;
  filterEmptyTitle?: string;
  filterEmptyBody?: string;
  clearSearch?: string;
  noImage?: string;
  statusGraded?: string;
  statusPending?: string;
  toolbarSearch?: string;
  toolbarSearchAria?: string;
  toolbarStatus?: string;
  toolbarStatusAll?: string;
  toolbarStatusPending?: string;
  toolbarStatusGraded?: string;
  toolbarSort?: string;
  toolbarSortName?: string;
  toolbarSortGrade?: string;
  toolbarSortCert?: string;
  toolbarCount?: string;
};

type Props = {
  items: GradingSubmissionItem[];
  copy: TableCopy;
  showTitle?: boolean;
  /** When false, hide intake grade until PSA confirms (gradesReady). */
  gradesReady?: boolean;
};

type PreviewState = {
  alt: string;
  images: WorkspaceLightboxImage[];
};

type ItemStatus = 'graded' | 'pending';
type SortKey = 'name' | 'grade' | 'cert';
type StatusFilter = 'all' | ItemStatus;

/** Graded photos: seq 1 is the front, seq 0 is the back. A lone photo is shown as the front. */
function frontImageUrl(item: GradingSubmissionItem): string | null {
  return (
    item.images?.find((img) => img.seq === 1)?.url ??
    item.images?.find((img) => img.seq === 0)?.url ??
    item.images?.[0]?.url ??
    null
  );
}

function labelForSeq(
  seq: number,
  copy: TableCopy,
  index: number,
  total: number,
): string {
  if (total === 1) return copy.frontLabel ?? 'Front';
  if (seq === 1) return copy.frontLabel ?? 'Front';
  if (seq === 0 || seq === 2) return copy.backLabel ?? 'Back';
  if (total === 2) {
    return index === 0
      ? (copy.frontLabel ?? 'Front')
      : (copy.backLabel ?? 'Back');
  }
  return `${copy.image ?? 'Image'} ${index + 1}`;
}

function itemLightboxImages(
  item: GradingSubmissionItem,
  copy: TableCopy,
): WorkspaceLightboxImage[] {
  const sorted = [...(item.images ?? [])].sort((a, b) => {
    const rank = (seq: number) => (seq === 1 ? 0 : seq === 0 || seq === 2 ? 1 : seq + 10);
    return rank(a.seq) - rank(b.seq) || a.seq - b.seq;
  });
  return sorted.map((img, index) => {
    const label = labelForSeq(img.seq, copy, index, sorted.length);
    return {
      src: gradingImageUrlForBrowser(img.url),
      alt: `${item.description} — ${label}`,
      label,
    };
  });
}

function psaCertUrl(certNumber: string): string {
  const cert = certNumber.replace(/\s/g, '');
  return `https://www.psacard.com/cert/${encodeURIComponent(cert)}/psa`;
}

function itemStatus(item: GradingSubmissionItem, gradesReady: boolean): ItemStatus {
  const displayGrade = gradesReady ? item.grade : null;
  if (displayGrade != null && displayGrade !== '') return 'graded';
  return 'pending';
}

function CardFramePlaceholder({ noImageLabel }: { noImageLabel: string }) {
  return (
    <span className="grading-track-thumb__frame" aria-hidden="true">
      <span className="grading-track-thumb__frame-outer" />
      <span className="grading-track-thumb__frame-inner" />
      <span className="grading-track-thumb__frame-mark" />
      <span className="grading-track-thumb__no-image">{noImageLabel}</span>
    </span>
  );
}

function CardThumb({
  url,
  viewLabel,
  noImageLabel,
  interactive,
  onOpen,
}: {
  url: string | null;
  viewLabel: string;
  noImageLabel: string;
  interactive: boolean;
  onOpen: () => void;
}) {
  const [phase, setPhase] = useState<'empty' | 'loading' | 'ready' | 'error'>(
    url ? 'loading' : 'empty',
  );

  useEffect(() => {
    setPhase(url ? 'loading' : 'empty');
  }, [url]);

  const showImage = Boolean(url) && phase !== 'error' && phase !== 'empty';
  const showPlaceholder = !showImage || phase === 'loading';
  const showNoImage = showPlaceholder && phase !== 'loading';

  const content = (
    <>
      {phase === 'loading' && url ? (
        <span className="grading-track-thumb__skeleton" aria-hidden="true" />
      ) : null}
      {showNoImage ? <CardFramePlaceholder noImageLabel={noImageLabel} /> : null}
      {url && phase !== 'error' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={gradingImageUrlForBrowser(url)}
          alt=""
          width={48}
          height={64}
          className={`grading-track-thumb__img${phase === 'ready' ? ' is-ready' : ''}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setPhase('ready')}
          onError={() => setPhase('error')}
        />
      ) : null}
    </>
  );

  if (interactive && url && phase !== 'error') {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="grading-track-thumb"
        aria-label={viewLabel}
        data-phase={phase}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className="grading-track-thumb"
      aria-label={showNoImage ? noImageLabel : undefined}
      role={showNoImage ? 'img' : undefined}
      data-phase={phase || 'empty'}
    >
      {content}
    </div>
  );
}

export default function SubmissionItemsTable({
  items,
  copy,
  showTitle = true,
  gradesReady = true,
}: Props) {
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');

  const showToolbar = items.length > 8;
  const uniformStatus = useMemo(() => {
    if (!items.length) return null;
    const first = itemStatus(items[0], gradesReady);
    return items.every((item) => itemStatus(item, gradesReady) === first) ? first : null;
  }, [items, gradesReady]);

  const viewLabelFor = (name: string) =>
    (copy.viewImage ?? 'View image for {name}').replace('{name}', name);

  const openItem = (item: GradingSubmissionItem) => {
    const images = itemLightboxImages(item, copy);
    if (!images.length) return;
    setPreview({ alt: item.description, images });
  };

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('all');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      const status = itemStatus(item, gradesReady);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      const hay = [item.description, item.certNumber ?? '', item.grade ?? '']
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list].sort((a, b) => {
      if (sortKey === 'grade') {
        const ga = (gradesReady ? a.grade : null) ?? '';
        const gb = (gradesReady ? b.grade : null) ?? '';
        return (
          ga.localeCompare(gb, undefined, { numeric: true }) ||
          a.description.localeCompare(b.description)
        );
      }
      if (sortKey === 'cert') {
        const ca = a.certNumber ?? '';
        const cb = b.certNumber ?? '';
        return (
          ca.localeCompare(cb, undefined, { numeric: true }) ||
          a.description.localeCompare(b.description)
        );
      }
      return a.description.localeCompare(b.description);
    });

    return sorted;
  }, [items, query, statusFilter, sortKey, gradesReady]);

  const noImageLabel = copy.noImage ?? 'No image';
  const certLabel = copy.certLabel ?? 'Cert';

  if (!items.length) {
    return (
      <div className="grading-track-empty" role="status">
        <div className="grading-track-empty__thumb" aria-hidden="true">
          <CardFramePlaceholder noImageLabel={noImageLabel} />
        </div>
        <div className="min-w-0">
          <p className="grading-track-empty__title">{copy.emptyTitle ?? copy.title}</p>
          <p className="grading-track-empty__body">{copy.emptyBody ?? copy.pending}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grading-track-cards">
      {showTitle && (
        <h3 className="text-base font-display font-semibold text-text-primary mb-3">
          {copy.title}
        </h3>
      )}

      {showToolbar && (
        <div className="grading-track-cards__toolbar">
          <label className="grading-track-cards__search">
            <Search className="w-4 h-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <span className="sr-only">
              {copy.toolbarSearchAria ?? copy.toolbarSearch ?? 'Search cards'}
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.toolbarSearch ?? 'Search'}
              className="grading-track-cards__search-input"
              autoComplete="off"
              enterKeyHint="search"
            />
          </label>

          <div className="grading-track-cards__filters">
            <label className="grading-track-cards__control">
              <span className="grading-track-cards__control-label">
                {copy.toolbarStatus ?? 'Status'}
              </span>
              <span className="grading-track-cards__select-wrap">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="grading-track-cards__select"
                >
                  <option value="all">{copy.toolbarStatusAll ?? 'All'}</option>
                  <option value="pending">
                    {copy.toolbarStatusPending ?? copy.statusPending ?? 'Pending'}
                  </option>
                  <option value="graded">
                    {copy.toolbarStatusGraded ?? copy.statusGraded ?? 'Graded'}
                  </option>
                </select>
                <NavArrowDown className="grading-track-cards__select-icon" aria-hidden="true" />
              </span>
            </label>

            <label className="grading-track-cards__control">
              <span className="grading-track-cards__control-label">
                {copy.toolbarSort ?? 'Sort'}
              </span>
              <span className="grading-track-cards__select-wrap">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  className="grading-track-cards__select"
                >
                  <option value="name">{copy.toolbarSortName ?? 'Name'}</option>
                  <option value="grade">{copy.toolbarSortGrade ?? copy.grade}</option>
                  <option value="cert">{copy.toolbarSortCert ?? copy.certNumber}</option>
                </select>
                <NavArrowDown className="grading-track-cards__select-icon" aria-hidden="true" />
              </span>
            </label>
          </div>

          <p className="grading-track-cards__count font-mono tabular-nums">
            {(copy.toolbarCount ?? '{shown} / {total}')
              .replace('{shown}', String(filtered.length))
              .replace('{total}', String(items.length))}
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="grading-track-empty grading-track-empty--filtered" role="status">
          <div className="min-w-0">
            <p className="grading-track-empty__title">
              {copy.filterEmptyTitle ?? 'No matching cards'}
            </p>
            <p className="grading-track-empty__body">
              {copy.filterEmptyBody ?? 'Nothing matches this search or filter.'}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-secondary grading-track-empty__action"
            >
              {copy.clearSearch ?? 'Clear search'}
            </button>
          </div>
        </div>
      ) : (
        <ul className="grading-track-item-list">
          {filtered.map((item) => {
            const url = frontImageUrl(item);
            const displayGrade = gradesReady ? item.grade : null;
            const status = itemStatus(item, gradesReady);
            /* Hide repeated status pills when every card shares the same status. */
            const showStatusChip = uniformStatus == null;
            const statusLabel =
              status === 'graded'
                ? (copy.statusGraded ?? 'Graded')
                : (copy.statusPending ?? copy.pending);
            const canOpen = Boolean(url) && itemLightboxImages(item, copy).length > 0;
            const gradeDisplay = displayGrade ?? copy.pending;

            return (
              <li key={item.id} data-result-row className="grading-track-item-card">
                <CardThumb
                  url={url}
                  viewLabel={viewLabelFor(item.description)}
                  noImageLabel={noImageLabel}
                  interactive={canOpen}
                  onOpen={() => openItem(item)}
                />
                <div className="grading-track-item-card__body min-w-0">
                  <div className="grading-track-item-card__topline">
                    <p className="grading-track-item-card__title">{item.description}</p>
                    <span
                      className={`grading-track-item-card__grade font-mono tabular-nums${
                        displayGrade ? '' : ' is-pending'
                      }`}
                    >
                      {gradeDisplay}
                    </span>
                  </div>
                  <div className="grading-track-item-card__secondline">
                    {item.certNumber ? (
                      <a
                        href={psaCertUrl(item.certNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grading-track-item-card__cert"
                        aria-label={(
                          copy.openCertLookup ?? 'Open PSA cert {cert} in a new tab'
                        ).replace('{cert}', item.certNumber)}
                      >
                        <span className="grading-track-item-card__cert-label">
                          {certLabel}
                        </span>
                        <span className="grading-track-item-card__cert-num font-mono tabular-nums">
                          {item.certNumber}
                        </span>
                      </a>
                    ) : (
                      <span className="grading-track-item-card__cert-empty">
                        <span className="grading-track-item-card__cert-label">{certLabel}</span>
                        <span className="font-mono">—</span>
                      </span>
                    )}
                    {showStatusChip ? (
                      <span
                        className={`grading-track-item-chip grading-track-item-chip--${status}`}
                      >
                        {status === 'graded' ? (
                          <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : null}
                        {statusLabel}
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {preview && (
        <WorkspaceLightbox
          alt={preview.alt}
          images={preview.images}
          onClose={() => setPreview(null)}
          closeLabel={copy.closePreview ?? 'Close preview'}
        />
      )}
    </div>
  );
}
