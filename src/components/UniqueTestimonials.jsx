import { assetUrl } from '../utils/assetHelper';
import React, { useEffect, useRef, useState } from 'react';
import { useStudioData, DEFAULT_TESTIMONIALS } from '../context/StudioDataContext';
import '../styles/components/unique-testimonials.css';

const MOBILE_BREAKPOINT_QUERY = '(max-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const MOBILE_RESUME_DELAY_MS = 1200;
const MOBILE_SPEED_PX_PER_SEC = 34;
const MOBILE_REDUCED_SPEED_PX_PER_SEC = 14;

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
            width={42}
            height={42}
            className="anidea-card-avatar"
            loading="lazy"
            decoding="async"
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

function getGroupHalfWidth(rowEl) {
  const firstGroup = rowEl?.querySelector('.anidea-marquee-group');
  if (!firstGroup) return 0;
  return firstGroup.getBoundingClientRect().width;
}

function attachMobileMarqueeRow(rowEl, direction, stateRef) {
  if (!rowEl) return null;

  let halfWidth = getGroupHalfWidth(rowEl);
  let maxScrollLeft = Math.max(0, rowEl.scrollWidth - rowEl.clientWidth);
  let safeUpper = halfWidth > 0 ? Math.min(halfWidth * 1.25, Math.max(0, maxScrollLeft - 16)) : 0;
  let safeLower = halfWidth > 0 ? Math.max(0, safeUpper - halfWidth) : 0;

  // Start near the middle of the safe range so users can immediately swipe either direction
  let accum =
    halfWidth > 0
      ? direction > 0
        ? safeLower + halfWidth * 0.25
        : safeUpper - halfWidth * 0.25
      : 0;

  if (halfWidth > 0) {
    rowEl.scrollLeft = accum;
  }

  let lastAppliedScrollLeft = rowEl.scrollLeft;
  let isTouching = false;
  let isPaused = false;
  let resumeTimer = null;

  const recalcBounds = () => {
    halfWidth = getGroupHalfWidth(rowEl);
    maxScrollLeft = Math.max(0, rowEl.scrollWidth - rowEl.clientWidth);
    if (halfWidth <= 0 || maxScrollLeft <= halfWidth) {
      safeUpper = maxScrollLeft;
      safeLower = 0;
      return;
    }
    safeUpper = Math.min(halfWidth * 1.25, Math.max(0, maxScrollLeft - 16));
    safeLower = Math.max(0, safeUpper - halfWidth);
  };

  const clearResumeTimer = () => {
    if (resumeTimer !== null) {
      window.clearTimeout(resumeTimer);
      resumeTimer = null;
    }
  };

  const normalizeAccumToSafeRange = () => {
    if (halfWidth <= 0 || maxScrollLeft < halfWidth) return;
    while (accum >= safeUpper && accum - halfWidth >= 0) {
      accum -= halfWidth;
    }
    while (accum <= safeLower && accum + halfWidth <= maxScrollLeft) {
      accum += halfWidth;
    }
  };

  const scheduleResume = () => {
    clearResumeTimer();
    resumeTimer = window.setTimeout(() => {
      resumeTimer = null;
      if (isTouching) return;
      recalcBounds();
      accum = rowEl.scrollLeft;
      normalizeAccumToSafeRange();
      if (Math.abs(rowEl.scrollLeft - accum) > 1) {
        rowEl.scrollLeft = accum;
      }
      lastAppliedScrollLeft = rowEl.scrollLeft;
      isPaused = false;
    }, MOBILE_RESUME_DELAY_MS);
  };

  const onTouchStart = () => {
    isTouching = true;
    isPaused = true;
    clearResumeTimer();
  };

  const onTouchEnd = () => {
    isTouching = false;
    accum = rowEl.scrollLeft;
    lastAppliedScrollLeft = rowEl.scrollLeft;
    scheduleResume();
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return;
    onTouchStart();
  };

  const onPointerUp = (e) => {
    if (e.pointerType === 'mouse') return;
    onTouchEnd();
  };

  const onWheel = () => {
    isPaused = true;
    accum = rowEl.scrollLeft;
    lastAppliedScrollLeft = rowEl.scrollLeft;
    scheduleResume();
  };

  const onScroll = () => {
    const current = rowEl.scrollLeft;
    // Ignore async scroll events caused by our own rAF scrollLeft updates
    if (!isTouching && !isPaused && Math.abs(current - lastAppliedScrollLeft) <= 3) {
      return;
    }
    accum = current;
    lastAppliedScrollLeft = current;
    isPaused = true;
    if (!isTouching) {
      scheduleResume();
    }
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          recalcBounds();
        })
      : null;

  if (resizeObserver) {
    resizeObserver.observe(rowEl);
    const firstGroup = rowEl.querySelector('.anidea-marquee-group');
    if (firstGroup) resizeObserver.observe(firstGroup);
  }

  rowEl.addEventListener('touchstart', onTouchStart, { passive: true });
  rowEl.addEventListener('touchend', onTouchEnd, { passive: true });
  rowEl.addEventListener('touchcancel', onTouchEnd, { passive: true });
  rowEl.addEventListener('pointerdown', onPointerDown, { passive: true });
  rowEl.addEventListener('pointerup', onPointerUp, { passive: true });
  rowEl.addEventListener('pointercancel', onPointerUp, { passive: true });
  rowEl.addEventListener('wheel', onWheel, { passive: true });
  rowEl.addEventListener('scroll', onScroll, { passive: true });

  const step = (dtSeconds) => {
    if (isPaused || isTouching || halfWidth <= 0 || maxScrollLeft <= 0) return;
    if (!stateRef.current.isVisible || stateRef.current.isHidden) return;

    const speed = stateRef.current.reducedMotion
      ? MOBILE_REDUCED_SPEED_PX_PER_SEC
      : MOBILE_SPEED_PX_PER_SEC;

    accum += direction * speed * dtSeconds;
    normalizeAccumToSafeRange();

    rowEl.scrollLeft = accum;
    lastAppliedScrollLeft = rowEl.scrollLeft;
  };

  return {
    step,
    cleanup: () => {
      clearResumeTimer();
      if (resizeObserver) resizeObserver.disconnect();
      rowEl.removeEventListener('touchstart', onTouchStart);
      rowEl.removeEventListener('touchend', onTouchEnd);
      rowEl.removeEventListener('touchcancel', onTouchEnd);
      rowEl.removeEventListener('pointerdown', onPointerDown);
      rowEl.removeEventListener('pointerup', onPointerUp);
      rowEl.removeEventListener('pointercancel', onPointerUp);
      rowEl.removeEventListener('wheel', onWheel);
      rowEl.removeEventListener('scroll', onScroll);
      rowEl.scrollLeft = 0;
    }
  };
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
  const sectionRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const visibilityStateRef = useRef({
    isVisible: true,
    isHidden: typeof document !== 'undefined' ? document.hidden : false,
    reducedMotion: false
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    const reducedQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    visibilityStateRef.current.reducedMotion = reducedQuery.matches;

    let rafId = null;
    let lastTimestamp = 0;
    let controllers = [];

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const teardownMobile = () => {
      stopLoop();
      controllers.forEach((ctrl) => ctrl.cleanup());
      controllers = [];
    };

    const tick = (timestamp) => {
      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const dtSeconds = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;

      controllers.forEach((ctrl) => ctrl.step(dtSeconds));
      rafId = window.requestAnimationFrame(tick);
    };

    const startMobile = () => {
      teardownMobile();
      if (!mobileQuery.matches) return;

      const c1 = attachMobileMarqueeRow(row1Ref.current, 1, visibilityStateRef);
      const c2 = row2Ref.current
        ? attachMobileMarqueeRow(row2Ref.current, -1, visibilityStateRef)
        : null;
      controllers = [c1, c2].filter(Boolean);

      if (controllers.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMobileChange = () => {
      if (mobileQuery.matches) {
        startMobile();
      } else {
        teardownMobile();
      }
    };

    const onReducedMotionChange = () => {
      visibilityStateRef.current.reducedMotion = reducedQuery.matches;
    };

    const onVisibilityChange = () => {
      visibilityStateRef.current.isHidden = document.hidden;
      lastTimestamp = 0;
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined' && sectionRef.current
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              visibilityStateRef.current.isVisible = entry ? entry.isIntersecting : true;
              lastTimestamp = 0;
            },
            { rootMargin: '120px 0px' }
          )
        : null;

    if (intersectionObserver && sectionRef.current) {
      intersectionObserver.observe(sectionRef.current);
    }

    if (mobileQuery.matches) {
      startMobile();
    }

    mobileQuery.addEventListener('change', onMobileChange);
    reducedQuery.addEventListener('change', onReducedMotionChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      teardownMobile();
      if (intersectionObserver) intersectionObserver.disconnect();
      mobileQuery.removeEventListener('change', onMobileChange);
      reducedQuery.removeEventListener('change', onReducedMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [row1.length, row2.length]);

  return (
    <section
      ref={sectionRef}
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
        <div ref={row1Ref} className="anidea-marquee-row anidea-marquee-row--left">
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
          <div ref={row2Ref} className="anidea-marquee-row anidea-marquee-row--right">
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
