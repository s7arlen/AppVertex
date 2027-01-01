import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';
import '../styles/pages/process.css';

const PROCESS_PHASES = [
  {
    num: '01',
    label: 'Phase 01',
    title: 'Discovery, Scope & PRD',
    subtitle: 'Aligning on goals, architecture, and fixed deliverables before code.',
    points: [
      {
        title: 'Workflow Audit',
        desc: 'Map bottlenecks, user flows, and core goals.'
      },
      {
        title: 'System Architecture',
        desc: 'Define schemas, APIs, and security boundaries.'
      },
      {
        title: 'Fixed PRD & Sprints',
        desc: 'Lock feature scope, milestones, and timelines.'
      }
    ],
    deliverables: [
      'Approved PRD & Scope',
      'Database Schemas',
      'Fixed Sprint Timeline',
      'Integration Audit'
    ]
  },
  {
    num: '02',
    label: 'Phase 02',
    title: 'Build & Beta',
    subtitle: 'Production engineering with weekly live visibility from sprint one.',
    points: [
      {
        title: 'Modular Engineering',
        desc: 'Scalable TypeScript UI, APIs, and database layers.'
      },
      {
        title: 'Live Staging Sandbox',
        desc: 'Private preview URL updated weekly for real-time QA.'
      },
      {
        title: 'Weekly Async Demos',
        desc: 'Short video walkthroughs and fast milestone feedback.'
      }
    ],
    deliverables: [
      'Private Staging URL',
      'Full Git Repository Access',
      'Weekly Demo Walkthroughs',
      'Working Auth & Database CRUD'
    ]
  },
  {
    num: '03',
    label: 'Phase 03',
    title: 'Review, Revise & Launch',
    subtitle: 'Cross-device QA, zero-downtime deployment, and full IP handover.',
    points: [
      {
        title: 'Cross-Device QA',
        desc: 'End-to-end testing across mobile, tablet, and desktop.'
      },
      {
        title: 'Speed & Security',
        desc: '95+ Core Web Vitals, SSL, and hardened secrets.'
      },
      {
        title: 'Zero-Downtime Go-Live',
        desc: 'Clean DNS cutover and 100% repository ownership.'
      }
    ],
    deliverables: [
      'Live Production Launch',
      '100% Code & IP Ownership',
      'Admin Handover Guide',
      '30-Day Bug Warranty'
    ]
  },
  {
    num: '04',
    label: 'Phase 04',
    title: 'Maintain & Evolve',
    subtitle: 'Proactive uptime monitoring, fast SLA, and iterative growth sprints.',
    points: [
      {
        title: 'Proactive System Care',
        desc: '24/7 uptime monitoring, backups, and security patches.'
      },
      {
        title: 'Rapid Incident SLA',
        desc: 'Under 1-hour response for mission-critical issues.'
      },
      {
        title: 'Iterative Sprints',
        desc: 'Flexible roadmaps for new features and integrations.'
      }
    ],
    deliverables: [
      'Annual Maintenance (AMC)',
      'Monthly Health & Uptime Reports',
      'Priority Engineering Hotline',
      'Quarterly Feature Roadmaps'
    ]
  }
];

export default function Process() {
  useScrollReveal();
  const [expandedPhase, setExpandedPhase] = useState('01');

  return (
    <main id="mainContent">
        {/* ═══════════════════════════════════════════════════
             SECTION 0: HERO + SPRINT TELEMETRY CARD
             ═══════════════════════════════════════════════════ */}
        <section className="subpage-hero" aria-label="Process Overview">
            <div className="container subpage-hero-content">
                <h1 className="subpage-title">
                    What working together<br />
                    <span className="gradient-text">looks like.</span>
                </h1>
                <p className="subpage-desc">
                    Every project follows a clear sequence, from understanding the issue to getting the website or application into day-to-day use. Progress and items needing your input stay visible in the client portal.
                </p>
                <div className="subpage-actions">
                    <Link to="/contact" className="btn btn-primary">Book Discovery Call <span className="arr">→</span></Link>
                    <a href="#fourPhases" className="btn btn-secondary">Explore The Method</a>
                </div>
            </div>
        </section>
    
        {/* ═══════════════════════════════════════════════════
             SECTION 1: THE FOUR PHASES
             ═══════════════════════════════════════════════════ */}
        <section className="container" id="fourPhases" style={{ padding: '1.5rem 1.5rem 5rem' }}>
            <div style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 2.5rem' }}>
                <p className="section-eyebrow">THE METHOD</p>
                <h2 className="section-title">The Four Phases</h2>
                <p className="section-lead">Each phase has a defined start, clear review points, and concrete deliverables. You always know where the project stands and what comes next.</p>
            </div>
    
            <div className="phases-stack">
                {PROCESS_PHASES.map((phase) => {
                  const isOpen = expandedPhase === phase.num;
                  const panelId = `phase-panel-${phase.num}`;
                  return (
                    <div key={phase.num} className="phase-row">
                      <div className="phase-rail" aria-hidden="true">
                        <span className="phase-rail-node">{phase.num}</span>
                      </div>

                      <article className={`phase-block ${isOpen ? 'is-open' : ''}`.trim()}>
                        <button
                          type="button"
                          className="phase-mobile-trigger"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setExpandedPhase((prev) => (prev === phase.num ? null : phase.num))
                          }
                        >
                          <span className="phase-mobile-trigger-left">
                            <span className="phase-mobile-num" aria-hidden="true">{phase.num}</span>
                            <span className="phase-mobile-title">{phase.title}</span>
                          </span>
                          <i className="fa-solid fa-chevron-down phase-mobile-chevron" aria-hidden="true"></i>
                        </button>

                        <div id={panelId} className="phase-body-wrap">
                          <div className="phase-main">
                            <header className="phase-header">
                              <div className="phase-eyebrow-row">
                                <span className="phase-badge-num">{phase.label}</span>
                              </div>
                              <h3 className="phase-title">{phase.title}</h3>
                              <p className="phase-sub">{phase.subtitle}</p>
                            </header>

                            <div className="phase-points-list">
                              {phase.points.map((point, idx) => (
                                <div key={point.title} className="phase-point-item">
                                  <span className="phase-point-index" aria-hidden="true">
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <div>
                                    <h4>{point.title}</h4>
                                    <p>{point.desc}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <aside className="phase-deliverables-box" aria-label={`${phase.title} Deliverables`}>
                            <div className="deliverables-header">
                              <span className="deliverables-lbl">Phase Deliverables</span>
                              <span className="deliverables-count" aria-hidden="true">
                                {String(phase.deliverables.length).padStart(2, '0')}
                              </span>
                            </div>
                            <ul className="deliverables-chips">
                              {phase.deliverables.map((item) => (
                                <li key={item} className="deliv-chip-item">
                                  <i className="fa-solid fa-check" aria-hidden="true"></i>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </aside>
                        </div>
                      </article>
                    </div>
                  );
                })}
            </div>

            {/* ═══════════════════════════════════════════════════
                 SECTION 2: CLOSING SPRINT KICKOFF BANNER
                 ═══════════════════════════════════════════════════ */}
            <div className="closing-banner">
                <h2 className="closing-banner-title">Ready to plan your next sprint?</h2>
                <p className="closing-banner-desc">
                    Book a 30-minute discovery session with our founding engineers to walk through technical scope, milestones, and fixed pricing.
                </p>
                <div className="closing-banner-actions">
                    <Link to="/contact" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '0.98rem' }}>
                        BOOK DISCOVERY CALL <span className="arr">→</span>
                    </Link>
                    <Link to="/work" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '0.98rem' }}>
                        VIEW SELECTED WORK
                    </Link>
                </div>
            </div>
        </section>
    </main>
  );
}
