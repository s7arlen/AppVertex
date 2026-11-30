import { assetUrl } from '../utils/assetHelper';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import UniqueTestimonials from '../components/UniqueTestimonials';
import '../styles/pages/work.css';

const CASE_STUDIES = [
  {
    id: 'loretto',
    category: 'institutional',
    tag: 'Education & Institutional',
    title: 'Loretto Central School Platform',
    desc: "Rebuilt the institution's digital portal to eliminate exam server crashes, automate parent circular dissemination, and streamline high-volume online admission intake.",
    image: assetUrl('/hero-rosewood-showcase.png'),
    client: 'Loretto Central School (CBSE)',
    link: 'https://lorettocentralschool.edu.in',
    externalLink: true,
    outcomes: [
      'Zero downtime during peak 1st PUC examination result traffic',
      'Direct digital admissions intake & instant circulars dispatch',
      '0.4s FCP speed with Core Web Vitals 99/100 score'
    ],
    challenges: [
      'Repeated server crashes and timeouts during high-traffic 1st PUC result publishing days',
      'Disorganized physical circulars requiring manual WhatsApp forwarding to 1,800+ parents',
      'Slow paper-based admission queues creating administrative overhead each academic term'
    ],
    architecture: [
      'Edge-cached stateless result architecture handling massive concurrent request bursts',
      'Automated parent announcement pipeline with instant broadcast archive',
      'Responsive, mobile-first self-service student and faculty portal with sub-second speeds'
    ]
  },
  {
    id: 'philomena',
    category: 'institutional',
    tag: 'College & Autonomous',
    title: 'St. Philomena Autonomous College Cloud',
    desc: 'Engineered high-concurrency examination result infrastructure and automated merit admissions portal for autonomous higher education.',
    image: assetUrl('/hero-floating-phones-transparent.png'),
    client: 'St. Philomena Autonomous',
    link: 'https://stphilomenacollege.edu.in',
    externalLink: true,
    outcomes: [
      '100% stable result publication under 40,000+ concurrent requests',
      'Automated merit-rank computation eliminating 3+ weeks manual paperwork',
      'Mobile-first student & faculty portal with sub-second navigation'
    ],
    challenges: [
      'Server downtime during semester grade release causing student panic and support tickets',
      'Over 3 weeks of manual paper computation for college merit admissions',
      'Legacy website inaccessible on smartphones with frequent visual layout breakage'
    ],
    architecture: [
      'High-throughput cloud result distribution engine with automatic compute failovers',
      'Algorithmic merit rank generator sorting candidates across reservation quotas',
      'Accessible, mobile-optimized progressive web portal with instant search'
    ]
  },
  {
    id: 'pulseflow',
    category: 'saas',
    tag: 'Cloud & DevOps SaaS',
    title: 'PulseFlow Observability Engine',
    desc: 'High-throughput real-time telemetry console processing 12M+ time-series data points with sub-second WebSocket visual dashboards.',
    image: assetUrl('/hero-devices.png'),
    client: 'PulseFlow Systems',
    link: '/contact',
    externalLink: false,
    outcomes: [
      'Real-time ingestion of 12M+ time-series metrics per minute',
      'Sub-15ms WebSocket live streaming telemetry dashboards',
      'Zero data loss failover architecture across distributed edge nodes'
    ],
    challenges: [
      'UI lag and browser memory leaks when plotting dense time-series metrics live',
      'WebSocket connection drops during edge node network fluctuations',
      'Steep onboarding curve with clunky legacy dashboard configurations'
    ],
    architecture: [
      'Hardware-accelerated virtualized 60fps graph engine with canvas streaming',
      'Auto-reconnecting duplex WebSocket broker with message deduplication',
      'Zero-config pre-built telemetry templates with role-based access'
    ]
  },
  {
    id: 'nexus',
    category: 'saas',
    tag: 'Enterprise ERP & Logistics',
    title: 'Nexus Multi-Warehouse ERP',
    desc: 'Role-based logistics and inventory intelligence platform tracking 45,000+ SKUs across automated multi-location dispatch routes.',
    image: assetUrl('/hero-machine.png'),
    client: 'Nexus Distribution',
    link: '/contact',
    externalLink: false,
    outcomes: [
      'Automated tracking of 45,000+ SKUs across 8 regional distribution hubs',
      'Dynamic route optimization reducing dispatch delays by 34%',
      'Immutable audit logging with role-based fine-grained security'
    ],
    challenges: [
      'Constant inventory sync discrepancies across 8 disparate regional warehouses',
      'Inefficient dispatch routes causing 34% delivery delays and driver overtime',
      'Lack of granular security controls and audit trails for stock adjustments'
    ],
    architecture: [
      'Atomic inventory ledger with optimistic concurrency locking across facilities',
      'Intelligent dispatch route optimizer calculating vehicle loads and traffic',
      'Cryptographically verified tamper-proof audit trails for every transaction'
    ]
  },
  {
    id: 'maison',
    category: 'ecommerce',
    tag: 'Luxury E-Commerce',
    title: 'Maison Vellum Luxury Boutique',
    desc: 'Editorial headless e-commerce store with zero layout shift, sub-second checkout transitions, and international currency conversions.',
    image: assetUrl('/hero-rosewood-stage.png'),
    client: 'Maison Vellum',
    link: '/contact',
    externalLink: false,
    outcomes: [
      'Headless storefront achieving 0ms layout shift on checkout',
      'Multi-currency localization with automated regional tax calculations',
      '42% lift in mobile session conversion via 1-click cart flows'
    ],
    challenges: [
      'Bloated CMS template causing 4.2s mobile load time and 62% cart dropoff',
      'Severe layout shift (CLS) as high-res lookbook photography popped into view',
      'Manual multi-currency setup failing to calculate cross-border duties'
    ],
    architecture: [
      'Headless React architecture delivering pre-rendered edge catalog pages in <300ms',
      'Strict zero-CLS image layout engine with WebP responsive srcsets',
      'Frictionless 1-tap WhatsApp ordering and Stripe localized payments'
    ]
  },
  {
    id: 'pipeline',
    category: 'saas',
    tag: 'Active Deployments',
    title: 'More Case Studies In Pipeline',
    desc: 'We are documenting upcoming enterprise SaaS architectures, medical portals, and automated logistics platforms scheduled for production deployment.',
    customStyle: { border: '2px dashed var(--border)', background: 'rgba(0,0,0,0.01)' },
    customMedia: (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <i className="fa-solid fa-layer-group" style={{ fontSize: '2.5rem', color: 'var(--burgundy, #EF870D)', opacity: '0.6', marginBottom: '0.75rem' }}></i>
        <span style={{ display: 'block', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)' }}>IN DEPLOYMENT // 2026</span>
      </div>
    ),
    client: 'Confidential Active Builds',
    link: '/contact',
    ctaText: 'Discuss Your Scope',
    externalLink: false,
    outcomes: [
      'Medical specialty practice portal with automated slot scheduling',
      'Enterprise multi-tenant workflow engine with SOC2 compliance',
      'High-security verification vault for authenticated digital documents'
    ],
    challenges: [
      'Strict medical data privacy and regional health record regulations',
      'Complex multi-organization tenant separation without noisy-neighbor slowdowns',
      'Legacy document forgery risks requiring immutable verification'
    ],
    architecture: [
      'Zero-knowledge encryption for records at rest and in transit',
      'Isolated tenant databases with automated scaling and daily automated backups',
      'Digital signature verification engine with instant tamper alerts'
    ]
  }
];

function CaseStudyCard({ study, filter }) {
  const [activeTab, setActiveTab] = useState('outcomes');
  const isMatch = filter === 'all' || study.category === filter;

  return (
    <div
      className={`case-card ${isMatch ? '' : 'is-hidden'}`}
      data-category={study.category}
      style={study.customStyle || {}}
    >
      <div className="case-media" style={study.customMedia ? { display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-raised, #FAF8F5)' } : {}}>
        <span className="case-media-tag">{study.tag}</span>
        {study.externalLink ? (
          <a href={study.link} target="_blank" rel="noopener noreferrer" className="case-action-btn" aria-label={`Open ${study.title}`}>
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <Link to={study.link} className="case-action-btn" aria-label={`Open ${study.title}`}>
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </Link>
        )}
        {study.image ? (
          <img src={study.image} alt={study.title} loading="lazy" />
        ) : (
          study.customMedia
        )}
      </div>

      <div className="case-body">
        <div className="case-content-top">
          <h3 className="case-title">{study.title}</h3>
          <p className="case-desc">{study.desc}</p>
        </div>

        {/* ── INTERACTIVE TABBED CASE DRAWER ── */}
        <div className="case-outcomes">
          <div className="case-drawer-nav" role="tablist" aria-label={`${study.title} details`}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'outcomes'}
              className={`case-drawer-tab-btn tab-outcomes ${activeTab === 'outcomes' ? 'active' : ''}`}
              onClick={() => setActiveTab('outcomes')}
            >
              <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
              <span>Key Outcomes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'challenge'}
              className={`case-drawer-tab-btn tab-challenge ${activeTab === 'challenge' ? 'active' : ''}`}
              onClick={() => setActiveTab('challenge')}
            >
              <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
              <span>The Bottleneck</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'architecture'}
              className={`case-drawer-tab-btn tab-architecture ${activeTab === 'architecture' ? 'active' : ''}`}
              onClick={() => setActiveTab('architecture')}
            >
              <i className="fa-solid fa-code-branch" aria-hidden="true"></i>
              <span>Architecture</span>
            </button>
          </div>

          <div key={activeTab} className="case-drawer-panel" role="tabpanel">
            <ul className="case-outcomes-list">
              {activeTab === 'outcomes' &&
                study.outcomes.map((item, idx) => (
                  <li key={idx} className="drawer-item-outcome">
                    <i className="fa-solid fa-circle-check outcome-icon"></i>
                    <span>{item}</span>
                  </li>
                ))}
              {activeTab === 'challenge' &&
                study.challenges.map((item, idx) => (
                  <li key={idx} className="drawer-item-challenge">
                    <i className="fa-solid fa-circle-exclamation challenge-icon"></i>
                    <span>{item}</span>
                  </li>
                ))}
              {activeTab === 'architecture' &&
                study.architecture.map((item, idx) => (
                  <li key={idx} className="drawer-item-architecture">
                    <i className="fa-solid fa-layer-group arch-icon"></i>
                    <span>{item}</span>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className="case-footer">
          <span className="case-client">Client: {study.client}</span>
          {study.externalLink ? (
            <a href={study.link} target="_blank" rel="noopener noreferrer" className="case-cta-link">
              <span>{study.ctaText || 'Read Case Study'}</span>
              <i className="fa-solid fa-arrow-right"></i>
            </a>
          ) : (
            <Link to={study.link} className="case-cta-link">
              <span>{study.ctaText || 'Read Case Study'}</span>
              <i className="fa-solid fa-arrow-right"></i>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const [filter, setFilter] = useState('all');

  return (
    <div>
      <main id="mainContent">
          {/* ═══════════════════════════════════════════════════
               SECTION 1: SUBPAGE HERO & ARCHITECTURAL PREMISE
               ═══════════════════════════════════════════════════ */}
          <section className="subpage-hero" aria-label="Work Overview">
              <div className="container subpage-hero-content">
                  <span className="subpage-eyebrow" style={{ fontSize: '0.76rem', fontWeight: '800', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--burgundy, #EF870D)', background: 'rgba(239, 135, 13, 0.08)', border: '1px solid rgba(239, 135, 13, 0.2)', padding: '5px 14px', borderRadius: '9999px', display: 'inline-block', marginBottom: '1.25rem' }}>
                      SELECTED WORK
                  </span>
                  <h1 className="subpage-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)', marginBottom: '1.25rem' }}>
                      Real systems &amp; case studies<br />
                      <span className="gradient-text">delivered in production.</span>
                  </h1>
                  <p className="subpage-desc" style={{ maxWidth: '740px', margin: '0 auto 2.5rem', fontSize: 'clamp(1.05rem, 1.35vw, 1.18rem)', lineHeight: '1.7', color: 'var(--text-secondary)' }}>
                      Websites, web applications, and internal tools built for educational institutions, service businesses, and retail operations across India &amp; global remote.
                  </p>
                  <div className="subpage-actions" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <Link to="/contact" className="btn btn-primary">BOOK DISCOVERY CALL <span className="arr">→</span></Link>
                      <a href="#caseStudiesSection" className="btn btn-secondary">VIEW CASE STUDIES</a>
                  </div>
              </div>
          </section>
      
          {/* ═══════════════════════════════════════════════════
               SECTION 2 & 3: FILTER BAR & FEATURED CASE STUDIES STACK
               ═══════════════════════════════════════════════════ */}
          <section className="container" id="caseStudiesSection" style={{ padding: '2.5rem 1.5rem 3.5rem' }}>
              {/* Category Filter Tabs (An Idea Tech Mirrored) */}
              <div className="work-filter-bar" role="group" aria-label="Filter case studies">
                  <button
                      type="button"
                      aria-pressed={filter === 'all'}
                      className={`work-filter-btn ${filter === 'all' ? 'active' : ''}`}
                      onClick={() => setFilter('all')}
                  >
                      All Case Studies
                  </button>
                  <button
                      type="button"
                      aria-pressed={filter === 'institutional'}
                      className={`work-filter-btn ${filter === 'institutional' ? 'active' : ''}`}
                      onClick={() => setFilter('institutional')}
                  >
                      Education &amp; Institutional
                  </button>
                  <button
                      type="button"
                      aria-pressed={filter === 'saas'}
                      className={`work-filter-btn ${filter === 'saas' ? 'active' : ''}`}
                      onClick={() => setFilter('saas')}
                  >
                      SaaS &amp; Web Apps
                  </button>
                  <button
                      type="button"
                      aria-pressed={filter === 'ecommerce'}
                      className={`work-filter-btn ${filter === 'ecommerce' ? 'active' : ''}`}
                      onClick={() => setFilter('ecommerce')}
                  >
                      Brand &amp; E-Commerce
                  </button>
              </div>
      
              {/* Interactive Tabbed Case Drawer Grid */}
              <div className="work-grid" id="caseStudiesGrid">
                {CASE_STUDIES.map((study) => (
                  <CaseStudyCard key={study.id} study={study} filter={filter} />
                ))}
              </div>
          </section>

          {/* ═══════════════════════════════════════════════════
               SECTION 3: VERIFIED CLIENT ENDORSEMENTS (DUAL-TRACK AUTO-MARQUEE)
               ═══════════════════════════════════════════════════ */}
          <UniqueTestimonials
            id="client-testimonials"
            sectionClassName="work-testimonials-section"
            eyebrow="CLIENT ENDORSEMENTS"
            title="What Clients Say About Working With Us"
            subtitle="Direct feedback from school administrators, venture founders, and business owners who rely on our production software daily."
            centered
            revealHeader={false}
          >
            {/* ═══════════════════════════════════════════════════
                 SECTION 7: CLOSING EDITORIAL STRIP
                 ═══════════════════════════════════════════════════ */}
            <div className="container" style={{ padding: '0 1.5rem' }}>
              <div className="closing-banner">
                <h2 className="closing-banner-title">Let&apos;s build your product&apos;s next benchmark.</h2>
                <p className="closing-banner-desc">
                  From zero-downtime portals to ultra-fast web applications, we turn ambitious ideas into reliable production software.
                </p>
                <div className="closing-banner-actions">
                  <Link to="/contact#proposalPanel" className="closing-action-primary">
                    <span>Discuss Your Project</span> <span className="arr">→</span>
                  </Link>
                  <Link to="/contact#calendarPanel" className="closing-action-secondary">
                    <span>Book a Discovery Call</span> <i className="fa-solid fa-arrow-up-right-from-square"></i>
                  </Link>
                </div>
              </div>
            </div>
          </UniqueTestimonials>
      </main>
    </div>
  );
}
