import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../styles/components/concave-carousel.css';

function normalizeAngleDiff(index, center, total, loop) {
  if (!loop || total <= 2) {
    return index - center;
  }
  let diff = (index - center) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

/**
 * ConcaveCarousel — A 3D curved gallery wall that wraps concavely around the viewer.
 * Renders arbitrary card slides via renderItem(item, { isActive, index, onNavigateGuard }).
 */
export default function ConcaveCarousel({
  items = [],
  startIndex = 0,
  curvature = 0.65,
  gap = 14,
  radius = 24,
  dim = 0.35,
  autoplay = 'off',
  interval = 4500,
  ariaLabel = 'Services concave carousel',
  onIndexChange,
  onSelect,
  renderItem
}) {
  const stageRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(360);
  const [activeIndex, setActiveIndex] = useState(() =>
    items.length ? Math.min(Math.max(0, startIndex), items.length - 1) : 0
  );
  const [virtualIndex, setVirtualIndex] = useState(() =>
    items.length ? Math.min(Math.max(0, startIndex), items.length - 1) : 0
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const count = items.length;
  const canLoop = count >= 4;

  const animRef = useRef({
    current: activeIndex,
    target: activeIndex,
    rafId: 0
  });
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startVirtual: 0,
    lockedAxis: null,
    moved: false
  });
  const suppressClickRef = useRef(false);
  const hasInteractedRef = useRef(false);

  // Track stage width for responsive 3D card sizing
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidth(w);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth, { passive: true });
      return () => window.removeEventListener('resize', updateWidth);
    }
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Track prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Reset cleanly when items list changes (e.g. category filter changes)
  useEffect(() => {
    const clamped = count ? Math.min(Math.max(0, startIndex), count - 1) : 0;
    animRef.current.current = clamped;
    animRef.current.target = clamped;
    setActiveIndex(clamped);
    setVirtualIndex(clamped);
    hasInteractedRef.current = false;
    setStatusMessage('');
  }, [count, startIndex]);

  const stepDeg = useMemo(() => {
    const clamped = Math.min(1, Math.max(0, curvature));
    return 14 + clamped * 16; // ~24.4deg at 0.65
  }, [curvature]);

  const panelDims = useMemo(() => {
    const width = Math.round(Math.min(286, Math.max(216, stageWidth * 0.7)));
    const height = Math.round(Math.min(390, Math.max(336, width * 1.44)));
    const stepRad = (stepDeg * Math.PI) / 180;
    const sinHalf = Math.sin(stepRad / 2);
    const arcRadius = sinHalf > 0.01 ? (width + gap) / (2 * sinHalf) : 950;
    const perspective = Math.max(820, Math.round(height * 2.5));
    return { width, height, stepDeg, stepRad, arcRadius, perspective };
  }, [stageWidth, stepDeg, gap]);

  const startAnimationLoop = useCallback(() => {
    if (animRef.current.rafId) return;

    const tick = () => {
      const state = animRef.current;
      if (reducedMotion) {
        state.current = state.target;
        setVirtualIndex(state.current);
        state.rafId = 0;
        return;
      }

      const diff = state.target - state.current;
      if (Math.abs(diff) < 0.0015) {
        state.current = state.target;
        setVirtualIndex(state.current);
        state.rafId = 0;
        return;
      }

      state.current += diff * 0.18;
      setVirtualIndex(state.current);
      state.rafId = requestAnimationFrame(tick);
    };

    animRef.current.rafId = requestAnimationFrame(tick);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (animRef.current.rafId) {
        cancelAnimationFrame(animRef.current.rafId);
      }
    };
  }, []);

  const commitIndex = useCallback(
    (rawIndex, announce = true) => {
      if (!count) return;
      let normalized = rawIndex;
      if (canLoop) {
        normalized = ((Math.round(rawIndex) % count) + count) % count;
      } else {
        normalized = Math.min(count - 1, Math.max(0, Math.round(rawIndex)));
      }

      let target = animRef.current.target;
      if (canLoop) {
        const currentMod = ((Math.round(target) % count) + count) % count;
        let delta = normalized - currentMod;
        if (delta > count / 2) delta -= count;
        if (delta < -count / 2) delta += count;
        target = Math.round(target) + delta;
      } else {
        target = normalized;
      }

      animRef.current.target = target;
      startAnimationLoop();

      setActiveIndex(normalized);
      if (onIndexChange) onIndexChange(normalized);
      if (announce) {
        hasInteractedRef.current = true;
        const activeItem = items[normalized];
        setStatusMessage(
          activeItem?.title
            ? `${activeItem.title}, card ${normalized + 1} of ${count}`
            : `Card ${normalized + 1} of ${count}`
        );
      }
    },
    [count, canLoop, items, onIndexChange, startAnimationLoop]
  );

  const stepBy = useCallback(
    (delta) => {
      if (!count) return;
      commitIndex(activeIndex + delta, true);
    },
    [activeIndex, commitIndex, count]
  );

  // Optional step autoplay when enabled and not reduced motion
  useEffect(() => {
    if (autoplay !== 'step' || reducedMotion || isPaused || isDragging || count <= 1) {
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) {
        commitIndex(activeIndex + 1, false);
      }
    }, interval);
    return () => clearInterval(timer);
  }, [autoplay, reducedMotion, isPaused, isDragging, count, interval, activeIndex, commitIndex]);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    suppressClickRef.current = false;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startVirtual: animRef.current.current,
      lockedAxis: null,
      moved: false
    };
    setIsPaused(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.lockedAxis = 'y';
        drag.active = false;
        return;
      }
      drag.lockedAxis = 'x';
      drag.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    if (drag.lockedAxis === 'x') {
      const sensitivity = panelDims.width * 0.88;
      let nextVirtual = drag.startVirtual - dx / sensitivity;
      if (!canLoop) {
        nextVirtual = Math.min(count - 1 + 0.25, Math.max(-0.25, nextVirtual));
      }
      animRef.current.current = nextVirtual;
      animRef.current.target = nextVirtual;
      setVirtualIndex(nextVirtual);
    }
  };

  const finishDrag = (e) => {
    const drag = dragRef.current;
    if (!drag.active) {
      setIsPaused(false);
      return;
    }
    if (drag.pointerId !== e.pointerId) return;

    drag.active = false;
    setIsDragging(false);
    setIsPaused(false);

    if (drag.moved) {
      const snapped = Math.round(animRef.current.current);
      const bounded = canLoop
        ? ((snapped % count) + count) % count
        : Math.min(count - 1, Math.max(0, snapped));
      animRef.current.target = canLoop ? snapped : bounded;
      startAnimationLoop();
      setActiveIndex(bounded);
      if (onIndexChange) onIndexChange(bounded);
      hasInteractedRef.current = true;
      const item = items[bounded];
      setStatusMessage(
        item?.title ? `${item.title}, card ${bounded + 1} of ${count}` : `Card ${bounded + 1} of ${count}`
      );
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const handlePanelClick = (e, item, idx) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (idx !== activeIndex) {
      e.preventDefault();
      commitIndex(idx, true);
      return;
    }
    if (onSelect && !renderItem) {
      onSelect(item, idx);
    }
  };

  const handleKeyDown = (e) => {
    if (e.target.closest('a, button, input, select, textarea') && e.target !== e.currentTarget) {
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter' && items[activeIndex] && onSelect) {
      e.preventDefault();
      onSelect(items[activeIndex], activeIndex);
    }
  };

  if (!count) return null;

  const centerNormalized = canLoop
    ? ((virtualIndex % count) + count) % count
    : virtualIndex;

  return (
    <section
      className="concave-carousel"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div
        ref={stageRef}
        className={`concave-stage ${isDragging ? 'is-dragging' : ''}`}
        style={{
          height: `${panelDims.height + 36}px`,
          perspective: `${panelDims.perspective}px`
        }}
        tabIndex={0}
        role="group"
        aria-label="Service cards gallery"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
      >
        <div className="concave-wall" style={{ height: `${panelDims.height}px` }}>
          {items.map((item, idx) => {
            const offset = normalizeAngleDiff(idx, centerNormalized, count, canLoop);
            const absOffset = Math.abs(offset);
            const thetaRad = offset * panelDims.stepRad;
            const thetaDeg = offset * panelDims.stepDeg;
            const maxVisibleDeg = 68;
            const isVisible = Math.abs(thetaDeg) <= maxVisibleDeg;

            const tx = panelDims.arcRadius * Math.sin(thetaRad);
            // Positive Z curves side cards toward the viewer to form the concave wall
            const tz = panelDims.arcRadius * (1 - Math.cos(thetaRad));
            const rotY = -thetaDeg;
            const fadeProgress = Math.min(1, absOffset / 2.2);
            const opacity = isVisible ? Math.max(0.15, 1 - fadeProgress * (0.4 + dim)) : 0;
            const isActive = idx === activeIndex;

            return (
              <div
                key={item.id || idx}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${count}: ${item.title}`}
                aria-hidden={!isVisible}
                className={`concave-panel ${isActive ? 'is-active' : ''}`}
                style={{
                  width: `${panelDims.width}px`,
                  height: `${panelDims.height}px`,
                  borderRadius: `${radius}px`,
                  opacity,
                  zIndex: Math.round(100 - absOffset * 10),
                  pointerEvents: isVisible ? 'auto' : 'none',
                  transform: `translate3d(-50%, -50%, 0) translate3d(${tx.toFixed(2)}px, 0px, ${tz.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg)`
                }}
                onClickCapture={(e) => handlePanelClick(e, item, idx)}
              >
                {renderItem ? (
                  renderItem(item, { isActive, index: idx })
                ) : (
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    draggable={false}
                    className="concave-panel-img"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Visually hidden polite live region for screen readers */}
      <p className="concave-sr-only" role="status" aria-live="polite">
        {hasInteractedRef.current ? statusMessage : ''}
      </p>

      {/* Slide markers with >= 24px accessible tap area */}
      <div className="concave-controls-bar">
        <nav className="concave-markers" aria-label="Choose a service">
          {items.map((item, idx) => (
            <button
              key={item.id || idx}
              type="button"
              className="concave-marker-btn"
              aria-label={`Go to ${item.title} (${idx + 1} of ${count})`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              onClick={() => commitIndex(idx, true)}
            >
              <span className="concave-marker-dot" aria-hidden="true" />
            </button>
          ))}
        </nav>
        <span className="concave-counter" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>
      </div>
    </section>
  );
}
