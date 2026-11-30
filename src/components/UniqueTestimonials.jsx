import { assetUrl } from '../utils/assetHelper';
import React, { useState } from 'react';
import { useStudioData, DEFAULT_TESTIMONIALS } from '../context/StudioDataContext';
import '../styles/components/unique-testimonials.css';

function getDeletedTestimonialIds() {
  try {
    const raw = localStorage.getItem('appvertex_deleted_testimonials');
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (e) {
    return new Set();
  }
}

function buildMarqueeRows(dynamicTestimonials) {
  const deletedIds = getDeletedTestimonialIds();
  const seenIds = new Set();
  const seenNames = new Set();
  const pool = [];

  const pushUnique = (item) => {
    if (!item || !item.name || !item.text) return;
    const idKey = item.id ? String(item.id).toLowerCase() : '';
    const nameKey = String(item.name).trim().toLowerCase();
    if ((idKey && seenIds.has(idKey)) || seenNames.has(nameKey)) return;
    if (idKey) seenIds.add(idKey);
    seenNames.add(nameKey);
    pool.push(item);
  };

  if (Array.isArray(dynamicTestimonials)) {
    dynamicTestimonials.forEach(pushUnique);
  }
  DEFAULT_TESTIMONIALS.forEach((item) => {
    if (!deletedIds.has(item.id)) {
      pushUnique(item);
    }
  });

  const activePool = pool.length > 0 ? pool : DEFAULT_TESTIMONIALS;

  // Repeat each group enough times so half the track fills ultra-wide displays before -50% wrap
  const repeatGroup = (items, minCards = 9) => {
    if (items.length === 0) return [];
    const filled = [...items];
    while (filled.length < minCards) {
      filled.push(...items);
    }
    return filled;
  };

  if (activePool.length < 4) {
    const reversedPool = activePool.length > 1 ? [...activePool].reverse() : activePool;
    return {
      row1: repeatGroup(activePool),
      row2: repeatGroup(reversedPool)
    };
  }

  const midpoint = Math.ceil(activePool.length / 2);
  return {
    row1: repeatGroup(activePool.slice(0, midpoint)),
    row2: repeatGroup(activePool.slice(midpoint))
  };
}

function TestimonialCard({ item }) {
  const [imgFailed, setImgFailed] = useState(false);
  const stars = Math.min(5, Math.max(1, Number(item.rating) || 5));
  const initials =
    item.initials ||
    (item.name || 'Client')
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  const avatarSrc = item.image ? assetUrl(item.image) : '';

  return (
    <article className="anidea-testimonial-card">
      <svg
        className="anidea-card-watermark"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M60 12L104 37.5V88.5L60 114L16 88.5V37.5L60 12Z"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M60 12V63M60 63L104 37.5M60 63L16 37.5"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </svg>

      <div className="anidea-card-body">
        <div className="anidea-card-top">
          <svg
            className="anidea-quote-icon"
            viewBox="0 0 32 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.8 0H5.6L0 11.4V24h12.8V11.2H6.4L12.8 0Zm19.2 0h-7.2L19.2 11.4V24H32V11.2h-6.4L32 0Z" />
          </svg>
          <div className="anidea-card-stars" aria-label={`${stars} out of 5 stars`}>
            {Array.from({ length: stars }).map((_, sIdx) => (
              <i key={sIdx} className="fa-solid fa-star" aria-hidden="true"></i>
            ))}
          </div>
        </div>

        <p className="anidea-card-quote">&ldquo;{item.text}&rdquo;</p>
      </div>

      <div className="anidea-card-footer">
        {avatarSrc && !imgFailed ? (
          <img
            src={avatarSrc}
            alt={item.name}
            className="anidea-card-avatar"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="anidea-card-avatar anidea-card-avatar--initials" aria-hidden="true">
            {initials}
          </div>
        )}
        <div className="anidea-card-author">
          <h3 className="anidea-card-name">{item.name}</h3>
          <span className="anidea-card-role">{item.role}</span>
        </div>
      </div>
    </article>
  );
}

export default function UniqueTestimonials({
  id = 'testimonials',
  sectionClassName = '',
  eyebrow = 'SUCCESS STORIES',
  title = (
    <>
      Client Testimonials<br />
      <span className="accent-text">That Speak Volumes.</span>
    </>
  ),
  subtitle = 'Dive into the tapestry of experiences shared by those who built their platforms with us — where satisfaction finds its voice.',
  centered = false,
  revealHeader = true,
  children = null
}) {
  const { testimonials } = useStudioData();
  const { row1, row2 } = buildMarqueeRows(testimonials);

  return (
    <section
      id={id}
      className={`unique-testimonials-section ${sectionClassName}`.trim()}
    >
      <div className="anidea-testimonials-glow" aria-hidden="true"></div>

      <div className="container">
        <div
          className={`unique-testimonials-header ${revealHeader ? 'reveal-on-scroll' : ''} ${
            centered ? 'unique-testimonials-header--centered' : ''
          }`.trim()}
        >
          <p className="section-eyebrow">
            {!centered && <span className="dash"></span>} {eyebrow}
          </p>
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="anidea-marquee-viewport">
        {/* Row 1: Continuous Right-to-Left */}
        <div className="anidea-marquee-row anidea-marquee-row--left">
          <div className="anidea-marquee-track">
            <div className="anidea-marquee-group">
              {row1.map((item, idx) => (
                <TestimonialCard
                  key={`row1-a-${item.id || idx}-${idx}`}
                  item={item}
                />
              ))}
            </div>
            <div className="anidea-marquee-group" aria-hidden="true">
              {row1.map((item, idx) => (
                <TestimonialCard
                  key={`row1-b-${item.id || idx}-${idx}`}
                  item={item}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Continuous Opposing Left-to-Right */}
        {row2.length > 0 && (
          <div className="anidea-marquee-row anidea-marquee-row--right">
            <div className="anidea-marquee-track">
              <div className="anidea-marquee-group">
                {row2.map((item, idx) => (
                  <TestimonialCard
                    key={`row2-a-${item.id || idx}-${idx}`}
                    item={item}
                  />
                ))}
              </div>
              <div className="anidea-marquee-group" aria-hidden="true">
                {row2.map((item, idx) => (
                  <TestimonialCard
                    key={`row2-b-${item.id || idx}-${idx}`}
                    item={item}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {children}
    </section>
  );
}
