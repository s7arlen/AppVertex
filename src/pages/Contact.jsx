import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { useStudioData } from '../context/StudioDataContext';
import CustomSelect from '../components/CustomSelect';
import '../styles/pages/contact.css';

const CONTACT_SERVICE_OPTIONS = [
  { value: '', label: 'Select service...' },
  { value: 'web-dev', label: 'Fullstack Web Application' },
  { value: 'web-design', label: 'Web Design & Design System' },
  { value: 'portal', label: 'Institutional / School Portal' },
  { value: 'saas', label: 'SaaS Product Engineering' },
  { value: 'ecommerce', label: 'Luxury E-Commerce' },
  { value: 'maintenance', label: 'Cloud Maintenance & SLA' },
];

const CONTACT_BUDGET_OPTIONS = [
  { value: 'flexible', label: 'Flexible / Exploring' },
  { value: '25k-50k', label: '₹25,000 – ₹50,000' },
  { value: '50k-100k', label: '₹50,000 – ₹1,00,000' },
  { value: '100k+', label: '₹1,00,000+' },
];

const serviceMap = {
  'Solutions Consulting': 'web-design',
  'Website Development': 'web-dev',
  'Website Design & Development': 'web-dev',
  'MVP Development': 'saas',
  'Custom Web Applications': 'web-dev',
  'UI UX Design': 'web-design',
  'UI/UX Design': 'web-design',
  'Ecommerce Solutions': 'ecommerce',
  'Ecommerce Development': 'ecommerce',
  'E-commerce Development': 'ecommerce',
  'Institutional & School Portals': 'portal',
  'School Management Portals': 'portal',
  'Custom Software Solutions': 'saas',
  'Process Building': 'maintenance',
  'PRD (Product Requirement Document)': 'saas',
  'High-Conversion Landing Pages': 'web-design',
  'Growth Consulting': 'web-design',
  'Brand Identity': 'web-design',
  'Branding & Digital Identity': 'web-design',
  'GBP & Local SEO': 'maintenance',
  'SEO Digital Growth': 'maintenance',
  'SEO & Digital Growth': 'maintenance',
  'Website Maintenance': 'maintenance',
  'Website Maintenance & Support': 'maintenance',
  'Domain & Hosting Architecture': 'maintenance'
};

const CONVERSATION_STEPS = [
  {
    num: '01',
    tag: 'DIAGNOSE',
    title: 'What is getting in the way',
    desc: 'We start with the specific friction points you are seeing, which team members or customers are affected, and what an ideal fix looks like.',
  },
  {
    num: '02',
    tag: 'EXAMINE',
    title: 'How things work now',
    desc: 'Then we look at the questions customers ask, what happens after an enquiry arrives, the day-to-day work, and the tools you already use.',
  },
  {
    num: '03',
    tag: 'NEXT STEPS',
    title: 'What becomes clear',
    desc: 'By the end of the conversation, you will have a clear idea of what to fix first, with zero obligation to hire us or start a project.',
  },
];

export default function Contact() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { submitInquiry, settings } = useStudioData();
  const studioEmail = settings?.email || 'info@appvertex.in';
  const studioWhatsApp = settings?.whatsapp || '+91 93229 71253';
  const cleanWa = studioWhatsApp.replace(/[^0-9]/g, '') || '919322971253';
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'proposal'
  const [requestedService, setRequestedService] = useState('');
  const [openFaq, setOpenFaq] = useState(0); // first FAQ open by default
  const [activeCol, setActiveCol] = useState(0);
  const [isColPaused, setIsColPaused] = useState(false);
  const [blueprintRevealed, setBlueprintRevealed] = useState(false);
  const blueprintRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: '',
    budget: 'flexible',
    details: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Pre-select service from URL parameter or hash
  useEffect(() => {
    const s = searchParams.get('service');
    if (s) {
      setActiveTab('proposal');
      setRequestedService(s);
      const normalizedKey = s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const matchedService =
        serviceMap[s] ||
        Object.entries(serviceMap).find(
          ([k]) => k.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === normalizedKey
        )?.[1];
      if (matchedService) {
        setFormData(prev => ({ ...prev, service: matchedService }));
      }
    } else if (location.hash === '#proposalPanel' || location.hash === '#proposal') {
      setActiveTab('proposal');
    } else if (location.hash === '#calendarPanel' || location.hash === '#booking-calendar') {
      setActiveTab('calendar');
    }
  }, [searchParams, location.hash]);

  // Reveal "What We'll Look At" columns via React state so re-renders never wipe .is-revealed
  useEffect(() => {
    const el = blueprintRef.current;
    if (!el) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window) ||
      el.getBoundingClientRect().top < window.innerHeight * 0.95
    ) {
      setBlueprintRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBlueprintRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isColPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      setActiveCol(prev => (prev + 1) % CONVERSATION_STEPS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isColPaused]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'service') {
      setRequestedService('');
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.service) {
      setFormSubmitted(true);
      document.getElementById('contactService')?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitStatus(null);

    const selectedServiceLabel =
      CONTACT_SERVICE_OPTIONS.find((opt) => opt.value === formData.service)?.label || formData.service;

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      company: formData.company,
      service: requestedService || selectedServiceLabel || '',
      budget: formData.budget || '',
      details: requestedService
        ? `Requested service: ${requestedService}\n\n${formData.details.trim()}`
        : formData.details.trim()
    };

    try {
      await submitInquiry(payload);
      setSubmitStatus('success');
      setFormSubmitted(false);
      setRequestedService('');
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        service: '',
        budget: 'flexible',
        details: ''
      });
      setTimeout(() => setSubmitStatus(null), 6000);
    } catch (err) {
      console.warn('Project proposal delivery notice:', err);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus(null), 6000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <main id="mainContent">
        
            {/* ═══════════════════════════════════════════════════
                 SECTION 0: HERO (START WITH THE PROBLEM)
                 ═══════════════════════════════════════════════════ */}
            <section className="contact-section" style={{ paddingTop: 'calc(72px + 2rem)', paddingBottom: '3.5rem' }}>
                <div className="contact-section-inner">
                    <div className="hero-contact-grid">
                        {/* Left Column: Display Copy & CTAs */}
                        <div className="hero-contact-left">
                            <div>
                                <h1 className="hero-contact-h1">
                                    <span className="hero-h1-line1">Talk through</span>
                                    <span className="hero-h1-gradient">what isn't working</span>
                                    <span className="hero-h1-line3">before deciding what to build.</span>
                                </h1>
                                <p className="hero-contact-lead">
                                    Tell us what is not working, and we'll work out what would help.
                                </p>
                            </div>
        
                            <div>
                                <div className="hero-actions-row">
                                    <a href="#booking-calendar" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '0.95rem' }}>
                                        Book a Call <span className="arr">→</span>
                                    </a>
                                    <a href={`mailto:${studioEmail}`} className="btn btn-secondary" style={{ padding: '12px 26px', fontSize: '0.95rem' }}>
                                        Email Us Directly
                                    </a>
                                </div>
                            </div>
                        </div>
        
                        {/* Right Column: Studio Commitments Card */}
                        <div>
                            <div className="commitments-card">
                                {/* Technical Watermark Background */}
                                <svg className="commitments-watermark" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <polygon points="50 3, 90 25, 90 75, 50 97, 10 75, 10 25"/>
                                    <line x1="50" y1="3" x2="50" y2="97"/>
                                    <line x1="10" y1="25" x2="90" y2="75"/>
                                    <line x1="90" y1="25" x2="10" y2="75"/>
                                </svg>
        
                                <div className="commitments-header">
                                    <span className="commitments-eyebrow">STUDIO COMMITMENTS</span>
                                    <h2 className="commitments-title">What you can expect:</h2>
                                </div>
        
                                <div className="commitments-list">
                                    <div className="commitment-item">
                                        <span className="commitment-num">01</span>
                                        <div>
                                            <h4>Honest Recommendations</h4>
                                            <p>If your existing tools already do the job, we tell you directly instead of proposing custom software.</p>
                                        </div>
                                    </div>
                                    <div className="commitment-item">
                                        <span className="commitment-num">02</span>
                                        <div>
                                            <h4>Practical assessment</h4>
                                            <p>We identify where customer enquiries stall, where delivery slows down, and where workarounds occur.</p>
                                        </div>
                                    </div>
                                    <div className="commitment-item">
                                        <span className="commitment-num">03</span>
                                        <div>
                                            <h4>A Practical Next Step</h4>
                                            <p>You leave the call with a practical next step: whether to update your website, adjust an internal routine, or build software.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        
            {/* ═══════════════════════════════════════════════════
                 SECTION 1: BOOKING & INTAKE (SCHEDULE YOUR DISCOVERY CALL)
                 ═══════════════════════════════════════════════════ */}
            <section id="booking-calendar" className="contact-section">
                <div className="contact-section-inner" style={{ maxWidth: '1040px' }}>
                    <div className="contact-section-header">
                        <span className="contact-eyebrow">Choose a Time</span>
                        <h2 className="contact-title">Schedule Your Discovery Call.</h2>
                        <p className="contact-subtitle">
                            Talk through what is not working before deciding what to build. A short outline of what is happening in the business is enough.
                        </p>
                    </div>
        
                    {/* Intake Option Switcher Tabs */}
                    <div className="intake-tabs-bar" role="tablist" aria-label="Contact intake mode">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'calendar'}
                            aria-controls="calendarPanel"
                            className={`intake-tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                            id="tabCalendarBtn"
                            onClick={() => setActiveTab('calendar')}
                        >
                            <i className="fa-solid fa-calendar-check" aria-hidden="true"></i> 30-Min Discovery Call
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'proposal'}
                            aria-controls="proposalPanel"
                            className={`intake-tab-btn ${activeTab === 'proposal' ? 'active' : ''}`}
                            id="tabProposalBtn"
                            onClick={() => setActiveTab('proposal')}
                        >
                            <i className="fa-solid fa-paper-plane" aria-hidden="true"></i> Direct Project Proposal
                        </button>
                    </div>
        
                    {/* Panel A: Founder Diagnostic Session (Option 4 - Human Studio Style) */}
                    <div
                        className={`intake-panel ${activeTab === 'calendar' ? 'active' : ''}`}
                        id="calendarPanel"
                        role="tabpanel"
                        aria-labelledby="tabCalendarBtn"
                        hidden={activeTab !== 'calendar'}
                    >
                        <div className="founder-diag-card">
                            {/* Top Founder Header */}
                            <div className="founder-diag-header">
                                <div className="founder-avatar-stack" aria-hidden="true">
                                    <span className="founder-avatar av-1" title="Leston Coelho">LC</span>
                                    <span className="founder-avatar av-2" title="Lenstar Monteiro">LM</span>
                                </div>
                                <div className="founder-diag-meta">
                                    <h3 className="founder-diag-names">Leston Coelho &amp; Lenstar Monteiro</h3>
                                    <span className="founder-diag-role">Founders &amp; Technical Directors • AppVertex</span>
                                </div>
                            </div>
        
                            {/* Core Call Title & Honest Studio Statement */}
                            <div className="founder-diag-body">
                                <h4 className="founder-diag-title">
                                    <span className="diag-title-desktop">30-Minute Architecture &amp; Diagnostics Session</span>
                                    <span className="diag-title-mobile">Architecture Diagnostic Session</span>
                                </h4>
                                <div className="founder-diag-quote">
                                    <span className="diag-quote-desktop">&ldquo;Before writing any code or proposing a budget, we sit down with you to understand where the system or workflow is actually breaking down. If custom software isn&rsquo;t the most profitable fix for your business, we will tell you upfront.&rdquo;</span>
                                    <span className="diag-quote-mobile">A direct 1-on-1 working session with Leston &amp; Lenstar to review your current system, diagnose bottlenecks, and map out a concrete build roadmap &mdash; zero sales pitch.</span>
                                </div>
                            </div>
        
                            {/* Bottom Action Bar */}
                            <div className="founder-diag-footer">
                                <div className="founder-diag-specs">
                                    <span><i className="fa-regular fa-clock"></i> 30 mins</span>
                                    <span className="diag-dot">&bull;</span>
                                    <span><i className="fa-solid fa-video"></i> Google Meet</span>
                                    <span className="diag-dot">&bull;</span>
                                    <span><i className="fa-solid fa-shield-halved"></i> 0% Sales Pressure</span>
                                </div>
        
                                <a href="https://calendar.app.google/91mkbLLM83uv7oC47" 
                                   target="_blank" rel="noopener noreferrer" className="founder-diag-cta">
                                    <span>Select a Time on Google Calendar</span>
                                    <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Panel B: Interactive Project Estimator & Proposal Form (Cloud Synced) */}
                    <div
                        className={`intake-panel ${activeTab === 'proposal' ? 'active' : ''}`}
                        id="proposalPanel"
                        role="tabpanel"
                        aria-labelledby="tabProposalBtn"
                        hidden={activeTab !== 'proposal'}
                    >
                        <div className="intake-form-wrapper">
                            <div style={{ marginBottom: '1.75rem' }}>
                                <span className="contact-eyebrow">PROJECT ESTIMATOR &amp; INTAKE</span>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>Tell Us About Your Project</h3>
                                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: '0' }}>We review every project proposal within 24 hours and reply with transparent scope breakdown and feasibility notes.</p>
                            </div>

                            <form id="contactPageForm" onSubmit={handleSubmit}>
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactName">Your Name</label>
                                        <input type="text" id="contactName" name="name" className="form-control" placeholder="John Doe" value={formData.name} onChange={handleInputChange} autoComplete="name" required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactEmail">Work Email</label>
                                        <input type="email" id="contactEmail" name="email" className="form-control" placeholder="john@company.com" value={formData.email} onChange={handleInputChange} autoComplete="email" spellCheck={false} required />
                                    </div>
                                </div>

                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactPhone">Phone / WhatsApp</label>
                                        <input type="tel" id="contactPhone" name="phone" className="form-control" placeholder="+91 93229 71253" value={formData.phone} onChange={handleInputChange} autoComplete="tel" />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactCompany">Company / Organization</label>
                                        <input type="text" id="contactCompany" name="company" className="form-control" placeholder="Acme Studio" value={formData.company} onChange={handleInputChange} autoComplete="organization" />
                                    </div>
                                </div>
        
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactService">Primary Requirement</label>
                                        <CustomSelect
                                            id="contactService"
                                            name="service"
                                            value={formData.service}
                                            onChange={handleInputChange}
                                            options={CONTACT_SERVICE_OPTIONS}
                                            placeholder="Select service..."
                                            required
                                            hasError={formSubmitted && !formData.service}
                                            errorMessage="Please select a primary requirement."
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contactBudget">Estimated Budget Range</label>
                                        <CustomSelect
                                            id="contactBudget"
                                            name="budget"
                                            value={formData.budget}
                                            onChange={handleInputChange}
                                            options={CONTACT_BUDGET_OPTIONS}
                                            placeholder="Select budget range..."
                                        />
                                    </div>
                                </div>
        
                                <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                                    <label className="form-label" htmlFor="contactDetails">Project Overview &amp; Current Bottlenecks</label>
                                    <textarea
                                        id="contactDetails"
                                        name="details"
                                        value={formData.details}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        rows="4"
                                        placeholder="Briefly describe what is not working in your current workflow, your timeline, or key objectives..."
                                        required
                                    ></textarea>
                                </div>

                                {submitStatus === 'success' && (
                                    <div role="status" aria-live="polite" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10B981', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                                        <span>Thank you! Your project proposal has been received. We will analyze your requirements and reach out within 24 hours.</span>
                                    </div>
                                )}
                                {submitStatus === 'error' && (
                                    <div role="status" aria-live="polite" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                                        <span>Unable to send proposal right now. Please message us directly at {studioEmail} or on WhatsApp.</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="btn btn-primary"
                                    style={{ width: '100%', height: '50px', justifyContent: 'center', fontSize: '0.95rem' }}
                                >
                                    {submitting ? (
                                        'SUBMITTING...'
                                    ) : submitStatus === 'success' ? (
                                        'PROPOSAL SENT ✓'
                                    ) : (
                                        <>SUBMIT PROPOSAL <span className="arr">→</span></>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        
            {/* ═══════════════════════════════════════════════════
                 SECTION 3: CONVERSATION BLUEPRINT (WHAT WE'LL LOOK AT)
                 ═══════════════════════════════════════════════════ */}
            <section className="contact-section anidea-conversation-section">
                <div className="contact-section-inner">
                    <div className="anidea-section-header">
                        <span className="anidea-eyebrow">The Conversation</span>
                        <h2 className="anidea-title">What We'll Look At</h2>
                        <p className="anidea-subtitle">
                            A structured conversation to understand where routine work has become difficult.
                        </p>
                    </div>
        
                    <div
                        ref={blueprintRef}
                        className={`anidea-blueprint-frame ${blueprintRevealed ? 'is-revealed' : ''}`}
                    >
                        <div className="anidea-grid" onMouseLeave={() => setIsColPaused(false)}>
                            {CONVERSATION_STEPS.map((step, idx) => (
                                <div
                                    key={step.num}
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={activeCol === idx}
                                    className={`anidea-col ${activeCol === idx ? 'is-active' : ''}`}
                                    onClick={() => setActiveCol(idx)}
                                    onFocus={() => {
                                        setIsColPaused(true);
                                        setActiveCol(idx);
                                    }}
                                    onBlur={() => setIsColPaused(false)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setActiveCol(idx);
                                        }
                                    }}
                                    onMouseEnter={() => {
                                        setIsColPaused(true);
                                        setActiveCol(idx);
                                    }}
                                >
                                    <div className="anidea-step-lead">
                                        <span className="anidea-step-num">{step.num}</span>
                                        <span className="anidea-step-tag">{step.tag}</span>
                                    </div>
                                    <h3 className="anidea-col-title">{step.title}</h3>
                                    <p className="anidea-col-desc">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        
            {/* ═══════════════════════════════════════════════════
                 SECTION 5: INTERACTIVE FAQ
                 ═══════════════════════════════════════════════════ */}
            <section className="contact-section" style={{ paddingTop: '1rem', paddingBottom: '4rem' }}>
                <div className="contact-section-inner">
                    <div className="contact-section-header">
                        <span className="contact-eyebrow">Common Questions</span>
                        <h2 className="contact-title">Questions before you begin</h2>
                        <p className="contact-subtitle">
                            Common questions about finding the right starting point, existing tools, and our discovery process.
                        </p>
                    </div>
        
                    <div className="faq-wrapper">
                        {/* FAQ 1 */}
                        <div className={`faq-item ${openFaq === 0 ? 'active' : ''}`}>
                            <button type="button" className="faq-btn" aria-expanded={openFaq === 0} onClick={() => setOpenFaq(openFaq === 0 ? null : 0)}>
                                <span>Do I need to know which service I need before getting in touch?</span>
                                <div className="faq-icon-bubble">
                                    <i className="fa-solid fa-plus"></i>
                                </div>
                            </button>
                            <div className="faq-answer-body">
                                <p className="faq-answer-text">
                                    Tell us what is not working in your business, and we will help you identify the most practical starting point.
                                </p>
                            </div>
                        </div>
        
                        {/* FAQ 2 */}
                        <div className={`faq-item ${openFaq === 1 ? 'active' : ''}`}>
                            <button type="button" className="faq-btn" aria-expanded={openFaq === 1} onClick={() => setOpenFaq(openFaq === 1 ? null : 1)}>
                                <span>Can you work with the tools we already use?</span>
                                <div className="faq-icon-bubble">
                                    <i className="fa-solid fa-plus"></i>
                                </div>
                            </button>
                            <div className="faq-answer-body">
                                <p className="faq-answer-text">
                                    Yes. We do not replace tools that already do the job. If your existing spreadsheets or software support the workflow with an integration or smaller adjustment, we keep them in place.
                                </p>
                            </div>
                        </div>
        
                        {/* FAQ 3 */}
                        <div className={`faq-item ${openFaq === 2 ? 'active' : ''}`}>
                            <button type="button" className="faq-btn" aria-expanded={openFaq === 2} onClick={() => setOpenFaq(openFaq === 2 ? null : 2)}>
                                <span>What if I'm not sure where the problem starts?</span>
                                <div className="faq-icon-bubble">
                                    <i className="fa-solid fa-plus"></i>
                                </div>
                            </button>
                            <div className="faq-answer-body">
                                <p className="faq-answer-text">
                                    That is completely normal. Share what you have noticed, such as customer confusion, slow handoffs, or dropped follow-ups. We will use the call to understand what needs attention first.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        
            {/* ═══════════════════════════════════════════════════
                 SECTION 6: MINIMALIST DIRECT STUDIO CONTACT CHANNELS
                 ═══════════════════════════════════════════════════ */}
            <section className="contact-section studio-contact-section" style={{ borderTop: '1px solid var(--border-light, #E8E4E7)', paddingBottom: '5rem' }}>
                <div className="contact-section-inner">
                    <div className="contact-section-header">
                        <span className="contact-eyebrow">Direct Channels</span>
                        <h2 className="contact-title">Reach Out Directly.</h2>
                        <p className="contact-subtitle">
                            No ticketing queues or junior gatekeepers. Every message goes directly to our lead engineers and founders.
                        </p>
                    </div>
        
                    <div className="studio-direct-deck">
                        {/* Channel 1: Email */}
                        <div className="studio-direct-card">
                            <div className="direct-card-head">
                                <span className="direct-card-label">DIRECT EMAIL</span>
                                <i className="fa-regular fa-envelope direct-card-icon"></i>
                            </div>
                            <a href={`mailto:${studioEmail}`} className="direct-card-main-link">{studioEmail}</a>
                            <p className="direct-card-note">Monitored daily. We reply within 24 hours on business days with engineering scope feedback.</p>
                        </div>
        
                        {/* Channel 2: WhatsApp & Quick Chat */}
                        <div className="studio-direct-card">
                            <div className="direct-card-head">
                                <span className="direct-card-label">WHATSAPP / QUICK CHAT</span>
                                <i className="fa-brands fa-whatsapp direct-card-icon"></i>
                            </div>
                            <a href={`https://wa.me/${cleanWa}?text=Hi%20AppVertex%21%20I%27d%20like%20to%20discuss%20a%20project.`} 
                               target="_blank" rel="noopener noreferrer" className="direct-card-main-link">{studioWhatsApp}</a>
                            <p className="direct-card-note">Direct line for quick scoping questions, urgent technical reviews, and immediate availability.</p>
                        </div>
        
                        {/* Channel 3: Global Delivery & Remote-First */}
                        <div className="studio-direct-card">
                            <div className="direct-card-head">
                                <span className="direct-card-label">GLOBAL DELIVERY</span>
                                <i className="fa-solid fa-globe direct-card-icon"></i>
                            </div>
                            <div className="direct-card-main-text">Worldwide &bull; Remote-First</div>
                            <p className="direct-card-note">Digital-first studio serving clients across India, US, Europe &amp; worldwide with flexible timezone overlap and async collaboration.</p>
                        </div>
                    </div>
                </div>
            </section>
        
      </main>
    </div>
  );
}
