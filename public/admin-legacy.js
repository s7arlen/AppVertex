
        // AppVertex Admin Console - Standalone Local Studio Admin
let isLocalMode = true;

        function escapeJsStr(val) {
            return String(val ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/</g, '\\x3c').replace(/>/g, '\\x3e');
        }

        function sanitizeCsv(val) {
            let s = String(val ?? '');
            if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
            return `"${s.replace(/"/g, '""')}"`;
        }

        let testimonials = [];
        let projects = [];
        let inquiries = [];
        let applications = [];
        let studioSettings = {
            footerYear: "2026",
            status: "Open for Select Q4 / 2026 Engagements",
            email: "info@appvertex.in",
            whatsapp: "+91 93229 71253"
        };
        let currentTestimonialImage = null;
        let currentProjectImage = null;
        let activeProjectCategory = 'all';
        let activeInquiryFilter = 'all';
        let activeApplicationFilter = 'all';

        // ─── UTILITY & NORMALIZATION HELPERS ───
        function escapeHTML(str) {
            return String(str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
        }

        const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
        const ADMIN_BASE_URL = new URL('.', import.meta.url).pathname;

        function resolveAsset(path) {
            if (!path || typeof path !== 'string') return '';
            const clean = path.trim();
            if (/^(https?:\/\/|data:|blob:)/i.test(clean)) return clean;
            if (ADMIN_BASE_URL !== '/' && clean.startsWith(ADMIN_BASE_URL)) return clean;
            const trimmed = clean.startsWith('/') ? clean.slice(1) : clean;
            return `${ADMIN_BASE_URL}${trimmed}`;
        }

        function safeImageSrc(url) {
            if (!url || typeof url !== 'string') return '';
            const clean = url.trim();
            if (/[\s"'<>`]/.test(clean) || /^(javascript|vbscript):/i.test(clean)) return '';
            if (/^https?:\/\/[^\s"'<>]+$/i.test(clean)) return clean;
            if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(clean)) return clean;
            if (/^blob:/i.test(clean)) return clean;
            if (/^\/(?!\/)[^\s"'<>]+\.(png|jpg|jpeg|webp|svg|gif)$/i.test(clean)) return clean;
            if (/^(hero-|logo\.|\.\/)[^\s"'<>]+\.(png|jpg|jpeg|webp|svg|gif)$/i.test(clean)) {
                return clean.startsWith('./') ? clean.slice(1) : `/${clean}`;
            }
            return '';
        }

        function safeHref(url, fallback = '#') {
            if (!url || typeof url !== 'string') return fallback;
            const clean = url.trim();
            if (/[\s"'<>`]/.test(clean)) return fallback;
            if (/^(https?:\/\/|mailto:)/i.test(clean)) return clean;
            if (/^(\/(?!\/)|#)/.test(clean)) return clean;
            return fallback;
        }

        function normCat(cat) {
            const c = String(cat || '').toLowerCase().trim();
            if (c.includes('school') || c.includes('institution') || c.includes('edu')) return 'school';
            if (c.includes('ecom') || c.includes('boutique') || c.includes('store')) return 'ecommerce';
            if (c.includes('brand') || c.includes('identity')) return 'brand';
            return 'startup';
        }

        const DEFAULT_PROJECTS = [
            {
                id: "loretto-portal",
                name: "Loretto Central School Platform",
                title: "Loretto Central School Platform",
                category: "school",
                categoryLabel: "Education & Institutional",
                year: 2026,
                image: "/hero-rosewood-showcase.png",
                previewImage: "/hero-rosewood-showcase.png",
                emoji: "🎓",
                color: "linear-gradient(135deg,#1e1b4b,#4338ca)",
                description: "Rebuilt the institution's digital portal to eliminate exam server crashes, automate parent circular dissemination, and streamline high-volume online admission intake.",
                technologies: ["React.js", "Firebase", "Node.js"],
                link: "https://lorettocentralschool.edu.in",
                liveUrl: "https://lorettocentralschool.edu.in",
                urlDisplay: "lorettocentral.in"
            },
            {
                id: "launchpad-saas",
                name: "Higher Education Autonomous Portal",
                title: "Higher Education Autonomous Portal",
                category: "school",
                categoryLabel: "Higher Ed • Architecture Prototype",
                year: 2025,
                image: "/hero-floating-phones-transparent.png",
                previewImage: "/hero-floating-phones-transparent.png",
                emoji: "🚀",
                color: "linear-gradient(135deg,#0f172a,#0284c7)",
                description: "Engineered high-concurrency examination result infrastructure and automated merit admissions portal for autonomous higher education institutions.",
                technologies: ["React", "Node.js", "PostgreSQL"],
                link: "/contact#calendarPanel",
                liveUrl: "",
                urlDisplay: "autonomous-edu.in"
            },
            {
                id: "pulseflow-saas",
                name: "PulseFlow Observability Engine",
                title: "PulseFlow Observability Engine",
                category: "startup",
                categoryLabel: "Cloud SaaS • Studio Lab",
                year: 2025,
                image: "/hero-devices.png",
                previewImage: "/hero-devices.png",
                emoji: "⚡",
                color: "linear-gradient(135deg,#064e3b,#059669)",
                description: "High-throughput real-time telemetry console processing 12M+ time-series data points with sub-second WebSocket visual dashboards.",
                technologies: ["React", "Go", "ClickHouse", "WebSockets"],
                link: "/contact#proposalPanel",
                liveUrl: "",
                urlDisplay: "pulseflow.dev"
            },
            {
                id: "vimasneha-trust",
                name: "Vimasneha Trust Platform",
                title: "Vimasneha Trust Platform",
                category: "brand",
                categoryLabel: "Non-Profit & Community",
                year: 2024,
                image: "/hero-devices.png",
                previewImage: "/hero-devices.png",
                emoji: "🤝",
                color: "linear-gradient(135deg,#7c2d12,#ea580c)",
                description: "Clean, accessible community platform for Vimasneha Trust showcasing their social initiatives, transparent audit trails, and enabling community outreach.",
                technologies: ["HTML/CSS", "JavaScript", "Firebase"],
                link: "/contact#proposalPanel",
                liveUrl: "https://vimasneha.org",
                urlDisplay: "vimasneha.org"
            },
            {
                id: "rosewood-stage",
                name: "Rosewood Stage Studio",
                title: "Rosewood Stage Studio",
                category: "ecommerce",
                categoryLabel: "Brand & E-Commerce",
                year: 2024,
                image: "/hero-rosewood-stage.png",
                previewImage: "/hero-rosewood-stage.png",
                emoji: "🎨",
                color: "linear-gradient(135deg,#14532d,#22c55e)",
                description: "High-conversion luxury showcase and fluid e-commerce experience engineered with sub-second page transitions and direct WhatsApp shopping.",
                technologies: ["React", "Shopify API", "WebGL"],
                link: "https://s7arlen.github.io/AppVertex/",
                liveUrl: "https://s7arlen.github.io/AppVertex/",
                urlDisplay: "rosewood.studio"
            }
        ];

        const DEFAULT_TESTIMONIALS = [
            {
                id: "alex-turner",
                name: "Alex Turner",
                role: "Founder & CEO, InnovateHub",
                rating: 5,
                text: "From architecture to production deployment, AppVertex shipped our complete platform in record time. Median load speed dropped under 800ms, and our conversion rate jumped 38% in the first month.",
                initials: "AT",
                image: "/testimonials/testimonial_alex.jpg"
            },
            {
                id: "scarlett-rivers",
                name: "Scarlett Rivers",
                role: "Product Lead, Synerify",
                rating: 5,
                text: "Partnering with AppVertex was a turning point. As a non-technical founder, having direct access to their senior founding engineers instead of account managers meant every architectural decision was crystal clear, rock-solid, and delivered in record time.",
                initials: "SR",
                image: "/testimonials/testimonial_scarlett_highres.jpg"
            },
            {
                id: "ethan-knight",
                name: "Ethan Knight",
                role: "Co-Founder @Inceptify",
                rating: 5,
                text: "AppVertex engineered our high-speed operational systems effortlessly — clean code, instantaneous reactivity, and total ownership from day one.",
                initials: "EK",
                image: "/testimonials/testimonial_ethan.jpg"
            },
            {
                id: "loretto-principal",
                name: "Sr. Mary Thomas",
                role: "Principal, Loretto Central School (CBSE)",
                rating: 5,
                text: "AppVertex built exactly what we needed. The institutional portal handles admissions, fee records, circulars, and parent communication without any fuss. Our staff picked it up immediately.",
                initials: "SM",
                image: "/services/srv-school-portal.jpg"
            },
            {
                id: "launchpad-lead",
                name: "LaunchPad Tech Lead",
                role: "Founder & CTO, Developer Analytics SaaS",
                rating: 5,
                text: "Working directly with Leston and Lenstar eliminated all the frustration we usually have with agencies. They challenged our scope where it was unnecessary and delivered an ultra-fast web app in 3 weeks flat.",
                initials: "LP"
            },
            {
                id: "nf-fashion",
                name: "NF Fashion Director",
                role: "Creative Lead, Luxury Boutique",
                rating: 5,
                text: "Our boutique e-commerce conversion rates doubled after the redesign. The speed on mobile devices is unbelievable, and the one-tap WhatsApp checkout was exactly what our customers needed.",
                initials: "NF"
            }
        ];

        const DEFAULT_INQUIRIES = [
            {
                id: "inq-1",
                name: "Rahul Sharma",
                email: "rahul@apexfintech.io",
                phone: "+91 98450 12345",
                company: "Apex FinTech",
                service: "SaaS Product Engineering",
                budget: "₹1,00,000+",
                message: "Looking to build a customer self-serve dashboard with real-time analytics. Targeting Q4 launch.",
                date: "Today, 10:30 AM",
                status: "unread"
            },
            {
                id: "inq-2",
                name: "Sister Maria D'Souza",
                email: "principal@stpaulsedu.org",
                phone: "+91 94480 88219",
                company: "St. Paul's High School",
                service: "Institutional / School Portal",
                budget: "₹50,000 – ₹1,00,000",
                message: "Need a modern admissions portal with online fee collection and circular notices.",
                date: "Yesterday",
                status: "responded"
            }
        ];

        const DEFAULT_APPLICATIONS = [
            {
                id: "app-1718001",
                name: "Rohan Varma",
                email: "rohan.v@gmail.com",
                phone: "+91 98450 11223",
                track: "Track 01: Modern Frontend Architecture",
                background: "3rd year CS undergrad. Built React prototypes with Vite, eager to master real-world performance budgets, design tokens, and state management.",
                date: "2 hours ago",
                createdAt: "2026-10-22T10:00:00.000Z",
                status: "new"
            },
            {
                id: "app-1718002",
                name: "Sneha Patil",
                email: "sneha.designs@outlook.com",
                phone: "+91 97312 88490",
                track: "Track 03: UI/UX & Design Systems",
                background: "Junior UI designer with Figma experience. Looking to understand how high-converting design systems translate into code and responsive layouts.",
                date: "Yesterday",
                createdAt: "2026-10-21T15:30:00.000Z",
                status: "interviewed"
            }
        ];

        // ─── AUTHENTICATION HANDLERS ───
        function handleForgotPassword() {
            showToast("Admin access is available via your studio email or Quick Studio Access.", "info");
        }

        function togglePasswordVisibility() {
            const input = document.getElementById('loginPassword');
            const icon = document.getElementById('passwordToggleIcon');
            const btn = document.getElementById('passwordToggleBtn') || icon?.closest('button');
            if (!input || !icon) return;
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
                if (btn) {
                    btn.setAttribute('aria-pressed', 'true');
                    btn.setAttribute('aria-label', 'Hide password');
                }
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
                if (btn) {
                    btn.setAttribute('aria-pressed', 'false');
                    btn.setAttribute('aria-label', 'Show password');
                }
            }
        }

        async function handleAuthSubmit(e) {
            if (e) e.preventDefault();
            await handleLogin();
        }

        async function handleLogin() {
            const email = (document.getElementById('loginEmail')?.value || '').trim();
            const pass = document.getElementById('loginPassword')?.value || '';
            const btn = document.getElementById('loginBtn');
            const btnText = document.getElementById('loginBtnText');
            const btnIcon = document.getElementById('loginBtnIcon');
            const err = document.getElementById('loginError');
            const errMsg = document.getElementById('loginErrorMsg');

            if (!email || !pass) {
                if (err && errMsg) {
                    err.classList.add('show');
                    errMsg.textContent = "Please enter both email and password.";
                }
                return;
            }

            if (btn) btn.disabled = true;
            if (btnText) btnText.textContent = "Signing In...";
            if (btnIcon) btnIcon.className = "fas fa-spinner fa-spin";
            if (err) err.classList.remove('show');

            try {
                localStorage.setItem('appvertex_admin_session', 'active');
                localStorage.setItem('appvertex_admin_email', email);
                handleLocalMode(true);
                const adminEmailEl = document.getElementById('adminEmail');
                if (adminEmailEl) adminEmailEl.textContent = email;
                const avatarEl = document.getElementById('adminAvatar');
                if (avatarEl) avatarEl.textContent = (email[0] || 'A').toUpperCase();
                showToast(`Logged in as Studio Admin (${email})`, "success");
            } catch (e) {
                if (err && errMsg) {
                    err.classList.add('show');
                    errMsg.textContent = e.message || "Login error occurred.";
                }
            } finally {
                if (btn) btn.disabled = false;
                if (btnText) btnText.textContent = "Sign In";
                if (btnIcon) btnIcon.className = "fas fa-arrow-right";
            }
        }

        function handleLocalMode(silent = false) {
            isLocalMode = true;
            localStorage.setItem('appvertex_admin_session', 'active');
            const enteredEmail = document.getElementById('loginEmail')?.value?.trim();
            const savedEmail = enteredEmail || localStorage.getItem('appvertex_admin_email') || "appvertexx@gmail.com";
            localStorage.setItem('appvertex_admin_email', savedEmail);

            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('adminPanel').classList.add('visible');
            document.getElementById('adminEmail').textContent = savedEmail;
            document.getElementById('adminRole').textContent = "Studio Admin";
            document.getElementById('adminAvatar').textContent = (savedEmail[0] || 'A').toUpperCase();
            const modeEl = document.getElementById('modeStatusText');
            if (modeEl) modeEl.textContent = "Studio Admin Active";

            loadFromLocalStorage();
            saveToLocalStorage();
            updateAdminThemeUI(document.documentElement.getAttribute('data-theme') || 'light');
            refreshAllUI();
            if (!silent) showToast("Admin console active. Public site sync enabled!", "info");
        }

        function handleLogout() {
            localStorage.removeItem('appvertex_admin_session');
            document.getElementById('loginScreen').style.display = 'flex';
            document.getElementById('adminPanel').classList.remove('visible');
            showToast("Logged out of Admin Console", "info");
        }

        // ─── STORAGE SYNC HELPERS & CROSS-TAB BROADCAST ───
        const syncChannel = ('BroadcastChannel' in window) ? new BroadcastChannel('appvertex_sync') : null;
        if (syncChannel) {
            syncChannel.onmessage = (event) => {
                const msg = event.data;
                if (!msg) return;
                if (msg.type === 'NEW_INQUIRY' && msg.data) {
                    const exists = inquiries.some(i => i.id === msg.data.id);
                    if (!exists) {
                        inquiries.unshift(msg.data);
                        playChime();
                        const isCall = msg.data.type === 'SCHEDULED_DISCOVERY_CALL' || (msg.data.service && msg.data.service.includes('Discovery'));
                        if (isCall) {
                            showToast(`🗓️ New Discovery Call booked by ${msg.data.name}!`, "success");
                        } else {
                            showToast(`📩 New Proposal received from ${msg.data.name}!`, "info");
                        }
                        updateStats();
                        renderInquiries();
                        renderRecentInquiries();
                        renderAppointments();
                        renderRecentAppointments();
                    }
                } else if (msg.type === 'NEW_APPLICATION' && msg.data) {
                    const exists = applications.some(a => a.id === msg.data.id);
                    if (!exists) {
                        applications.unshift(msg.data);
                        playChime();
                        showToast(`🎓 New Upskill Application from ${msg.data.name}!`, "info");
                        updateStats();
                        renderApplications();
                        renderRecentApplications();
                    }
                }
            };
        }

        function saveToLocalStorage() {
            try {
                localStorage.setItem('appvertex_testimonials', JSON.stringify(testimonials));
                localStorage.setItem('appvertex_projects', JSON.stringify(projects));
                localStorage.setItem('appvertex_inquiries', JSON.stringify(inquiries));
                localStorage.setItem('appvertex_applications', JSON.stringify(applications));
                localStorage.setItem('appvertex_footer', JSON.stringify({ year: studioSettings.footerYear }));
                localStorage.setItem('appvertex_settings', JSON.stringify(studioSettings));

                // Instant broadcast to live website tabs (index.html, work.html)
                if (syncChannel) {
                    syncChannel.postMessage({
                        type: 'FULL_SYNC',
                        projects: projects,
                        testimonials: testimonials,
                        settings: studioSettings,
                        footerYear: studioSettings.footerYear,
                        timestamp: Date.now()
                    });
                }
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('appvertex_local_sync', { detail: { settings: studioSettings } }));
                }
            } catch(err) {
                console.warn("Storage quota notice:", err);
                if (err.name === 'QuotaExceededError' || err.code === 22) {
                    showToast("Browser local storage quota reached. Please remove unneeded images or records.", "error");
                }
            }
        }

        function loadFromLocalStorage() {
            try {
                const locT = localStorage.getItem('appvertex_testimonials');
                const locP = localStorage.getItem('appvertex_projects');
                const locI = localStorage.getItem('appvertex_inquiries');
                const locA = localStorage.getItem('appvertex_applications');
                const locF = localStorage.getItem('appvertex_footer');
                const locS = localStorage.getItem('appvertex_settings');
                
                try {
                    const parsedP = locP ? JSON.parse(locP) : null;
                    if (Array.isArray(parsedP) && parsedP.length > 0) {
                        const fallbackPool = ['/hero-rosewood-showcase.png', '/hero-floating-phones-transparent.png', '/hero-devices.png', '/hero-rosewood-stage.png'];
                        projects = parsedP.map((p, i) => {
                            const img = safeImageSrc(p.image || p.previewImage) || fallbackPool[i % fallbackPool.length];
                            const resolvedLink = p.link || p.liveUrl || '#contact';
                            const resolvedLive = p.liveUrl !== undefined
                                ? p.liveUrl
                                : (/^https?:\/\//i.test(resolvedLink) ? resolvedLink : '');
                            return {
                                ...p,
                                name: p.name || p.title || 'Project',
                                title: p.title || p.name || 'Project',
                                image: img,
                                previewImage: img,
                                link: resolvedLink,
                                liveUrl: resolvedLive
                            };
                        });
                    } else {
                        projects = [...DEFAULT_PROJECTS];
                    }
                } catch(e) { projects = [...DEFAULT_PROJECTS]; }

                try {
                    const parsedT = locT ? JSON.parse(locT) : null;
                    testimonials = (Array.isArray(parsedT) && parsedT.length > 0) ? parsedT : [...DEFAULT_TESTIMONIALS];
                } catch(e) { testimonials = [...DEFAULT_TESTIMONIALS]; }

                try {
                    const parsedI = locI ? JSON.parse(locI) : null;
                    inquiries = (Array.isArray(parsedI) && parsedI.length > 0) ? parsedI : [...DEFAULT_INQUIRIES];
                } catch(e) { inquiries = [...DEFAULT_INQUIRIES]; }

                try {
                    const parsedA = locA ? JSON.parse(locA) : null;
                    applications = (Array.isArray(parsedA) && parsedA.length > 0) ? parsedA : [...DEFAULT_APPLICATIONS];
                } catch(e) { applications = [...DEFAULT_APPLICATIONS]; }

                if (locS) {
                    try { studioSettings = { ...studioSettings, ...JSON.parse(locS) }; } catch(e){}
                } else if (locF) {
                    try { studioSettings.footerYear = JSON.parse(locF).year || "2026"; } catch(e){}
                }
            } catch(e) {
                console.warn("Storage parse error:", e);
            }
        }

        // Listen for updates across tabs
        window.addEventListener('storage', (e) => {
            if (e.key === 'appvertex-theme' && (e.newValue === 'dark' || e.newValue === 'light')) {
                document.documentElement.setAttribute('data-theme', e.newValue);
                const csMeta = document.querySelector('meta[name="color-scheme"]');
                if (csMeta) csMeta.setAttribute('content', e.newValue);
                updateAdminThemeUI(e.newValue);
            }
            if (e.key === 'appvertex_inquiries' && e.newValue) {
                try {
                    inquiries = JSON.parse(e.newValue);
                    renderInquiries();
                    renderRecentInquiries();
                    renderAppointments();
                    renderRecentAppointments();
                    updateStats();
                    showToast("New client inquiry received!", "info");
                } catch(err){}
            }
            if (e.key === 'appvertex_applications' && e.newValue) {
                try {
                    applications = JSON.parse(e.newValue);
                    renderApplications();
                    renderRecentApplications();
                    updateStats();
                    showToast("New Upskill application received!", "info");
                } catch(err){}
            }
            if (e.key === 'appvertex_projects' && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    if (Array.isArray(parsed)) {
                        projects = parsed;
                        renderProjects();
                        renderRecentProjects();
                        updateStats();
                    }
                } catch(err){}
            }
            if (e.key === 'appvertex_testimonials' && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    if (Array.isArray(parsed)) {
                        testimonials = parsed;
                        renderTestimonials();
                        updateStats();
                    }
                } catch(err){}
            }
        });

        async function seedDefaultData(showNotification = true) {
            if (showNotification) showToast("Seeding website content...", "info");
            projects = [...DEFAULT_PROJECTS];
            testimonials = [...DEFAULT_TESTIMONIALS];
            inquiries = [...DEFAULT_INQUIRIES];
            applications = [...DEFAULT_APPLICATIONS];
            studioSettings.footerYear = "2026";
            saveToLocalStorage();
            refreshAllUI();
            if (showNotification) showToast("Default portfolio & intake content restored!");
        }

        function refreshAllUI() {
            updateStats();
            renderProjects();
            renderTestimonials();
            renderInquiries();
            renderApplications();
            renderAppointments();
            renderRecentProjects();
            renderRecentInquiries();
            renderRecentApplications();
            renderRecentAppointments();
            document.getElementById('footerYear').value = studioSettings.footerYear;
            document.getElementById('studioStatus').value = studioSettings.status;
            document.getElementById('studioEmail').value = studioSettings.email;
            document.getElementById('studioWhatsApp').value = studioSettings.whatsapp;
        }

        function renderRecentInquiries() {
            const container = document.getElementById('dashboardRecentInquiries');
            if (!container) return;
            const recent = inquiries.slice(0, 3);
            if (recent.length === 0) {
                container.innerHTML = `<p style="color:var(--text-muted); font-size:0.88rem; padding:1rem; text-align:center; background:var(--bg-canvas); border-radius:var(--radius-sm);">No inquiries yet. Incoming client inquiries from website forms will appear here.</p>`;
                return;
            }
            container.innerHTML = recent.map(inq => {
                const isNew = inq.status === 'unread' || inq.status === 'new';
                const waUrl = inq.phone ? `https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(inq.name)}%2C%20thank%20you%20for%20contacting%20AppVertex%21` : '#';
                const mailUrl = `mailto:${encodeURIComponent(inq.email)}?subject=Re:%20AppVertex%20Project%20Inquiry`;
                return `
                    <div style="display:flex; align-items:center; justify-content:space-between; padding:0.85rem 1.1rem; background:var(--bg-canvas); border-radius:var(--radius-sm); border:1px solid var(--border); ${isNew ? 'border-left:3px solid var(--primary);' : ''}">
                        <div>
                            <div style="display:flex; align-items:center; gap:0.5rem;">
                                <strong>${escapeHTML(inq.name)}</strong>
                                ${isNew ? '<span class="nav-badge" style="background:#EF4444; color:#fff; font-size:0.65rem; padding:0.15rem 0.45rem;">NEW</span>' : ''}
                                <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(inq.date || 'Recent')}</span>
                            </div>
                            <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">
                                ${escapeHTML(inq.service || 'Proposal')} · ${escapeHTML(inq.email)}
                            </div>
                        </div>
                        <div style="display:flex; gap:0.4rem;">
                            <a href="${escapeHTML(mailUrl)}" class="btn-icon" title="Email Lead"><i class="fas fa-envelope" aria-hidden="true"></i></a>
                            ${inq.phone ? `<a href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="color:#10B981;" title="WhatsApp Lead"><i class="fab fa-whatsapp" aria-hidden="true"></i></a>` : ''}
                            <button type="button" class="btn-icon" data-admin-action="showSection" data-id="inquiries" title="View in Inbox" aria-label="View inquiry in inbox"><i class="fas fa-arrow-right" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderRecentApplications() {
            const container = document.getElementById('dashboardRecentApplications');
            if (!container) return;
            const recent = applications.slice(0, 3);
            if (recent.length === 0) {
                container.innerHTML = `<p style="color:var(--text-muted); font-size:0.88rem; padding:1rem; text-align:center; background:var(--bg-canvas); border-radius:var(--radius-sm);">No applicants yet. Incoming mentorship applications from the Upskill page will appear here.</p>`;
                return;
            }
            container.innerHTML = recent.map(app => {
                const isNew = app.status === 'new';
                const waUrl = app.phone ? `https://wa.me/${app.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(app.name)}%2C%20regarding%20your%20AppVertex%20Upskill%20application...` : '#';
                const mailUrl = `mailto:${encodeURIComponent(app.email)}?subject=Re:%20AppVertex%20Upskill%20Mentorship%20Application`;
                return `
                    <div style="display:flex; align-items:center; justify-content:space-between; padding:0.85rem 1.1rem; background:var(--bg-canvas); border-radius:var(--radius-sm); border:1px solid var(--border); ${isNew ? 'border-left:3px solid var(--primary);' : ''}">
                        <div>
                            <div style="display:flex; align-items:center; gap:0.5rem;">
                                <strong>${escapeHTML(app.name)}</strong>
                                ${isNew ? '<span class="nav-badge" style="background:#EF4444; color:#fff; font-size:0.65rem; padding:0.15rem 0.45rem;">NEW APPLICANT</span>' : `<span class="nav-badge" style="background:rgba(239,135,13,0.12); color:var(--primary); font-size:0.65rem; padding:0.15rem 0.45rem;">${escapeHTML(app.status.toUpperCase())}</span>`}
                                <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(app.date || 'Recent')}</span>
                            </div>
                            <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">
                                <i class="fas fa-graduation-cap" style="color:var(--primary); font-size:0.75rem;"></i> ${escapeHTML(app.track || 'Track')} · ${escapeHTML(app.email)}
                            </div>
                        </div>
                        <div style="display:flex; gap:0.4rem;">
                            <a href="${escapeHTML(mailUrl)}" class="btn-icon" title="Email Candidate"><i class="fas fa-envelope" aria-hidden="true"></i></a>
                            ${app.phone ? `<a href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="color:#10B981;" title="WhatsApp Candidate"><i class="fab fa-whatsapp" aria-hidden="true"></i></a>` : ''}
                            <button type="button" class="btn-icon" data-admin-action="showSection" data-id="applications" title="View in Intake" aria-label="View candidate in intake"><i class="fas fa-arrow-right" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function exportInquiriesCSV() {
            if (inquiries.length === 0) return showToast("No inquiries available to export", "info");
            const headers = ["ID", "Name", "Email", "Phone", "Company", "Service", "Budget", "Status", "Date", "Message"];
            const rows = inquiries.map(i => [
                sanitizeCsv(i.id),
                sanitizeCsv(i.name),
                sanitizeCsv(i.email),
                sanitizeCsv(i.phone),
                sanitizeCsv(i.company),
                sanitizeCsv(i.service),
                sanitizeCsv(i.budget),
                sanitizeCsv(i.status),
                sanitizeCsv(i.date),
                sanitizeCsv(i.message)
            ]);
            const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `appvertex-leads-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            showToast(`Exported ${inquiries.length} leads to CSV!`);
        }

        function exportApplicationsCSV() {
            if (applications.length === 0) return showToast("No applications available to export", "info");
            const headers = ["ID", "Name", "Email", "Phone", "Track", "Status", "Applied Date", "Background"];
            const rows = applications.map(a => [
                sanitizeCsv(a.id),
                sanitizeCsv(a.name),
                sanitizeCsv(a.email),
                sanitizeCsv(a.phone),
                sanitizeCsv(a.track),
                sanitizeCsv(a.status),
                sanitizeCsv(a.date || a.createdAt),
                sanitizeCsv(a.background)
            ]);
            const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `appvertex-upskill-candidates-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            showToast(`Exported ${applications.length} applicants to CSV!`);
        }

        function updateStats() {
            document.getElementById('statTestimonials').textContent = testimonials.length;
            document.getElementById('statProjects').textContent = projects.length;
            document.getElementById('statInquiries').textContent = inquiries.length;
            const statApp = document.getElementById('statApplications');
            if (statApp) statApp.textContent = applications.length;
            
            const calls = getAppointments();
            const statAppt = document.getElementById('statAppointments');
            if (statAppt) statAppt.textContent = calls.length;
            const badgeAppt = document.getElementById('badgeAppointmentsCount');
            if (badgeAppt) {
                const upcomingCalls = calls.filter(c => (c.status || 'upcoming').toLowerCase() === 'upcoming').length;
                badgeAppt.textContent = upcomingCalls;
                if (upcomingCalls > 0) {
                    badgeAppt.style.background = 'var(--primary)';
                    badgeAppt.style.color = '#fff';
                } else {
                    badgeAppt.style.background = 'var(--primary-soft)';
                    badgeAppt.style.color = 'var(--primary)';
                }
            }
            
            document.getElementById('statYear').textContent = studioSettings.footerYear;
            
            document.getElementById('badgeProjectsCount').textContent = projects.length;
            document.getElementById('badgeTestimonialsCount').textContent = testimonials.length;
            
            const unreadCount = inquiries.filter(i => i.status === 'unread' || i.status === 'new').length;
            const inqBadge = document.getElementById('badgeInquiriesCount');
            if (inqBadge) {
                inqBadge.textContent = unreadCount;
                if (unreadCount > 0) {
                    inqBadge.style.background = 'var(--primary)';
                    inqBadge.style.color = '#fff';
                } else {
                    inqBadge.style.background = 'var(--primary-soft)';
                    inqBadge.style.color = 'var(--primary)';
                }
            }

            const newAppsCount = applications.filter(a => a.status === 'new').length;
            const appBadge = document.getElementById('badgeApplicationsCount');
            if (appBadge) {
                appBadge.textContent = newAppsCount;
                if (newAppsCount > 0) {
                    appBadge.style.background = 'var(--primary)';
                    appBadge.style.color = '#fff';
                } else {
                    appBadge.style.background = 'var(--primary-soft)';
                    appBadge.style.color = 'var(--primary)';
                }
            }
        }

        // ─── NAVIGATION ───
        function showSection(id) {
            document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            const target = document.getElementById(id);
            if (target) target.classList.add('active');

            // Set active nav item
            const navLinks = document.querySelectorAll('.sidebar .nav-item');
            navLinks.forEach(link => {
                const clickAttr = link.getAttribute('data-onclick') || link.getAttribute('onclick') || '';
                if (clickAttr.includes(`'${id}'`)) link.classList.add('active');
            });

            // Re-render target section to guarantee fresh contents
            if (id === 'projects') renderProjects();
            else if (id === 'testimonials') renderTestimonials();
            else if (id === 'inquiries') renderInquiries();
            else if (id === 'appointments') renderAppointments();
            else if (id === 'applications') renderApplications();
            else if (id === 'dashboard') {
                updateStats();
                renderRecentProjects();
                renderRecentAppointments();
                renderRecentInquiries();
                renderRecentApplications();
            }

            // Close mobile sidebar on selection only on mobile viewports
            if (window.innerWidth <= 1024) {
                toggleSidebar(false);
            }

            window.scrollTo({ top: 0, behavior: 'auto' });
        }

        function toggleSidebar(open = null) {
            const sidebar = document.getElementById('sidebar');
            const backdrop = document.getElementById('sidebarBackdrop');
            if (!sidebar) return;

            if (open === true) {
                sidebar.classList.add('open');
                backdrop.classList.add('active');
            } else if (open === false) {
                sidebar.classList.remove('open');
                backdrop.classList.remove('active');
            } else {
                sidebar.classList.toggle('open');
                backdrop.classList.toggle('active');
            }
        }



        // ─── RENDER PROJECTS ───
        function setProjectCategoryFilter(cat, btn) {
            activeProjectCategory = cat;
            document.querySelectorAll('#projectCategoryFilterRow .filter-pill-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            renderProjects();
        }

        function renderProjects() {
            const list = document.getElementById('projectsList');
            if (!list) return;

            const q = (document.getElementById('projectSearchInput')?.value || '').toLowerCase().trim();
            let filtered = (Array.isArray(projects) ? projects : []).filter(p => {
                if (!p) return false;
                const pCat = normCat(p.category);
                const matchCat = (activeProjectCategory === 'all') || (pCat === activeProjectCategory);
                const techList = Array.isArray(p.technologies) 
                    ? p.technologies 
                    : (p.technologies ? String(p.technologies).split(',') : []);
                const matchQuery = !q || 
                    String(p.name || '').toLowerCase().includes(q) ||
                    String(p.description || '').toLowerCase().includes(q) ||
                    techList.some(t => String(t || '').toLowerCase().includes(q));
                return matchCat && matchQuery;
            });

            if (filtered.length === 0) {
                list.innerHTML = `<div class="card" style="text-align:center; padding:3rem; color:var(--text-muted);"><i class="fas fa-search" style="font-size:2rem; margin-bottom:0.75rem; opacity:0.4;"></i><p>No projects match your current filters. Click "+ Add Project" or clear search.</p></div>`;
                return;
            }

            list.innerHTML = filtered.map(p => {
                const rawTech = Array.isArray(p.technologies) 
                    ? p.technologies 
                    : (p.technologies ? String(p.technologies).split(',') : []);
                const techChips = rawTech
                    .map(t => String(t || '').trim())
                    .filter(t => t.length > 0)
                    .slice(0, 3)
                    .map(t => `<span class="tech-pill">${escapeHTML(t)}</span>`)
                    .join('');
                const imgSrc = resolveAsset(safeImageSrc(p.image));
                const safeProjectLink = safeHref(p.link, '');

                return `
                    <div class="list-item">
                        ${imgSrc 
                            ? `<img src="${escapeHTML(imgSrc)}" class="item-image" alt="${escapeHTML(p.name || 'Project')}">`
                            : `<div class="item-image" style="background:var(--bg-canvas); display:flex; align-items:center; justify-content:center; font-size:1.8rem;">${escapeHTML(p.emoji || '🚀')}</div>`
                        }
                        <div class="item-content">
                            <div class="item-content-header">
                                <span class="item-title">${escapeHTML(p.name || 'Untitled Project')}</span>
                                <span class="category-tag-pill">${escapeHTML(p.categoryLabel || normCat(p.category).toUpperCase())}</span>
                                <span class="year-tag-pill">${escapeHTML(p.year || 2026)}</span>
                            </div>
                            <p class="item-desc">${escapeHTML(p.description || 'No description provided.')}</p>
                            <div class="item-tech-tags">${techChips}</div>
                        </div>
                        <div class="item-actions">
                            ${safeProjectLink && safeProjectLink !== '#contact' ? `<a href="${escapeHTML(safeProjectLink)}" target="_blank" rel="noopener noreferrer" class="btn-icon" title="Open Live Site" aria-label="Open live site for ${escapeHTML(p.name || 'Project')}"><i class="fas fa-external-link-alt" aria-hidden="true"></i></a>` : ''}
                            <button type="button" class="btn-icon" aria-label="Edit project ${escapeHTML(p.name || '')}" data-admin-action="editProjectById" data-id="${escapeHTML(p.id)}" title="Edit"><i class="fas fa-edit" aria-hidden="true"></i></button>
                            <button type="button" class="btn-icon btn-danger" aria-label="Delete project ${escapeHTML(p.name || '')}" data-admin-action="deleteProject" data-id="${escapeHTML(p.id)}" title="Delete"><i class="fas fa-trash" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderRecentProjects() {
            const container = document.getElementById('dashboardRecentProjects');
            if (!container) return;
            const topProjects = (Array.isArray(projects) ? projects : []).slice(0, 3);
            if (topProjects.length === 0) {
                container.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem;">No projects yet. Click "+ New Project" to get started.</p>`;
                return;
            }
            container.innerHTML = topProjects.map(p => `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:0.85rem 1rem; background:var(--bg-canvas); border-radius:var(--radius-sm); border:1px solid var(--border);">
                    <div style="display:flex; align-items:center; gap:0.75rem;">
                        <span style="font-size:1.3rem;">${escapeHTML(p.emoji || '🚀')}</span>
                        <div>
                            <strong>${escapeHTML(p.name || 'Untitled Project')}</strong>
                            <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(p.categoryLabel || normCat(p.category).toUpperCase())} · ${escapeHTML(p.year || 2026)}</div>
                        </div>
                    </div>
                    <button type="button" class="btn-icon" aria-label="Edit project ${escapeHTML(p.name || '')}" data-admin-action="editProjectById" data-id="${escapeHTML(p.id)}" title="Edit"><i class="fas fa-edit" aria-hidden="true"></i></button>
                </div>
            `).join('');
        }

        // ─── RENDER TESTIMONIALS ───
        function renderTestimonials() {
            const list = document.getElementById('testimonialsList');
            if (!list) return;

            const q = (document.getElementById('testimonialSearchInput')?.value || '').toLowerCase().trim();
            let filtered = (Array.isArray(testimonials) ? testimonials : []).filter(t => {
                if (!t) return false;
                return !q || 
                    String(t.name || '').toLowerCase().includes(q) ||
                    String(t.role || '').toLowerCase().includes(q) ||
                    String(t.text || '').toLowerCase().includes(q);
            });

            if (filtered.length === 0) {
                list.innerHTML = `<div class="card" style="text-align:center; padding:3rem; color:var(--text-muted);"><p>No testimonials found.</p></div>`;
                return;
            }

            list.innerHTML = filtered.map(t => {
                const imgSrc = resolveAsset(safeImageSrc(t.image));
                const stars = '★'.repeat(Math.max(1, Math.min(5, Number(t.rating) || 5)));
                return `
                    <div class="list-item">
                        ${imgSrc 
                            ? `<img src="${escapeHTML(imgSrc)}" class="item-image avatar" alt="${escapeHTML(t.name || 'Client')}">`
                            : `<div class="item-image avatar" style="background:var(--primary); display:flex; align-items:center; justify-content:center; color:white; font-weight:700; font-size:1.1rem;">${escapeHTML(t.initials || 'AV')}</div>`
                        }
                        <div class="item-content">
                            <div class="item-content-header">
                                <span class="item-title">${escapeHTML(t.name || 'Anonymous')}</span>
                                <span style="color:#F59E0B; font-size:0.9rem;">${stars}</span>
                                <span class="year-tag-pill">${escapeHTML(t.role || 'Client')}</span>
                            </div>
                            <p class="item-desc" style="font-style:italic;">"${escapeHTML(t.text || '')}"</p>
                        </div>
                        <div class="item-actions">
                            <button type="button" class="btn-icon" aria-label="Edit testimonial ${escapeHTML(t.name || '')}" data-admin-action="editTestimonialById" data-id="${escapeHTML(t.id)}" title="Edit"><i class="fas fa-edit" aria-hidden="true"></i></button>
                            <button type="button" class="btn-icon btn-danger" aria-label="Delete testimonial ${escapeHTML(t.name || '')}" data-admin-action="deleteTestimonial" data-id="${escapeHTML(t.id)}" title="Delete"><i class="fas fa-trash" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // ─── RENDER INQUIRIES ───
        function setInquiryFilter(f, btn) {
            activeInquiryFilter = f;
            document.querySelectorAll('#inquiryFilterRow .filter-pill-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            renderInquiries();
        }

        function getInquiryStatusBadge(status) {
            switch(status) {
                case 'new':
                case 'unread':
                    return '<span class="nav-badge" style="background:#EF4444; color:#fff;">NEW LEAD</span>';
                case 'in_discussion':
                case 'responded':
                    return '<span class="nav-badge" style="background:#F59E0B; color:#fff;">IN DISCUSSION</span>';
                case 'proposal_sent':
                    return '<span class="nav-badge" style="background:#0284c7; color:#fff;">PROPOSAL SENT</span>';
                case 'won':
                    return '<span class="nav-badge" style="background:#10B981; color:#fff;">PROJECT WON</span>';
                case 'archived':
                    return '<span class="nav-badge" style="background:var(--border); color:var(--text-muted);">ARCHIVED</span>';
                default:
                    return `<span class="nav-badge">${escapeHTML((status||'new').toUpperCase())}</span>`;
            }
        }

        
        // ═══════════════════════════════════════════════════
        // DISCOVERY CALLS & APPOINTMENT CONTROLLER
        // ═══════════════════════════════════════════════════
        let activeAppointmentFilter = 'all';

        function getAppointments() {
            return (Array.isArray(inquiries) ? inquiries : []).filter(i => {
                if (!i) return false;
                return i.type === 'SCHEDULED_DISCOVERY_CALL' || 
                       (i.service && i.service.includes('Discovery Session')) ||
                       Boolean(i.scheduledDate);
            });
        }

        function renderAppointments() {
            const list = document.getElementById('appointmentsList');
            if (!list) return;

            const q = (document.getElementById('appointmentSearchInput')?.value || '').toLowerCase().trim();
            const allCalls = getAppointments();

            let filtered = allCalls.filter(call => {
                let status = (call.status || 'upcoming').toLowerCase();
                if (status === 'new' || status === 'unread') status = 'upcoming';

                const matchStatus = (activeAppointmentFilter === 'all') || (status === activeAppointmentFilter);
                const matchQuery = !q ||
                    String(call.name || '').toLowerCase().includes(q) ||
                    String(call.email || '').toLowerCase().includes(q) ||
                    String(call.company || '').toLowerCase().includes(q) ||
                    String(call.topic || call.service || '').toLowerCase().includes(q) ||
                    String(call.scheduledDate || '').toLowerCase().includes(q);

                return matchStatus && matchQuery;
            });

            if (filtered.length === 0) {
                list.innerHTML = `
                    <div class="card" style="text-align:center; padding:3.5rem 2rem; color:var(--text-muted);">
                        <i class="fas fa-calendar-check" style="font-size:2.4rem; color:var(--primary); margin-bottom:1rem; opacity:0.6;"></i>
                        <h4 style="color:var(--text-main); margin-bottom:0.35rem;">No Discovery Sessions Found</h4>
                        <p style="font-size:0.9rem; max-width:440px; margin:0 auto 1.25rem auto;">No client sessions match your filter. Bookings from the website contact page will appear here automatically in real time.</p>
                        <button type="button" class="btn btn-primary" data-admin-action="openAppointmentModal"><i class="fas fa-plus" aria-hidden="true"></i> Schedule Manual Session</button>
                    </div>
                `;
                return;
            }

            list.innerHTML = filtered.map(call => {
                let status = (call.status || 'upcoming').toLowerCase();
                if (status === 'new' || status === 'unread') status = 'upcoming';

                const meetUrl = safeHref(call.meetUrl, 'https://meet.google.com');
                const cleanPhone = (call.phone || '').replace(/[^0-9]/g, '');
                const waReminderMsg = encodeURIComponent(
                    `Hi ${call.name}! This is AppVertex confirming our upcoming 30-min discovery session on ${call.scheduledDate} at ${call.scheduledTime} (IST).\n\nGoogle Meet link: ${meetUrl}`
                );
                const waUrl = cleanPhone ? `https://wa.me/${cleanPhone}?text=${waReminderMsg}` : '#';
                const mailUrl = `mailto:${encodeURIComponent(call.email)}?subject=${encodeURIComponent('AppVertex Discovery Session Confirmation')}&body=${encodeURIComponent(`Hi ${call.name},\n\nLooking forward to our discovery call on ${call.scheduledDate} at ${call.scheduledTime} IST.\n\nGoogle Meet Room: ${meetUrl}\n\nBest regards,\nLeston & Lenstar\nAppVertex Studio`)}`;

                const statusBadges = {
                    upcoming: '<span class="nav-badge" style="background:#10B981; color:#fff; font-weight:700;"><i class="fas fa-circle" style="font-size:0.5rem; margin-right:0.35rem;"></i> Upcoming</span>',
                    completed: '<span class="nav-badge" style="background:rgba(16,185,129,0.15); color:#10B981; font-weight:700;"><i class="fas fa-check" style="font-size:0.65rem; margin-right:0.35rem;"></i> Completed</span>',
                    rescheduled: '<span class="nav-badge" style="background:rgba(245,158,11,0.18); color:#F59E0B; font-weight:700;"><i class="fas fa-clock" style="font-size:0.65rem; margin-right:0.35rem;"></i> Rescheduled</span>',
                    cancelled: '<span class="nav-badge" style="background:rgba(239,68,68,0.15); color:#EF4444; font-weight:700;"><i class="fas fa-times" style="font-size:0.65rem; margin-right:0.35rem;"></i> Cancelled</span>'
                };

                return `
                    <div class="appointment-card ${status}">
                        <div class="appointment-header-row">
                            <div class="appointment-attendee-info">
                                <div class="appointment-attendee-name">
                                    ${escapeHTML(call.name)} 
                                    ${call.company ? `<span class="appointment-attendee-company">(${escapeHTML(call.company)})</span>` : ''}
                                </div>
                                <div class="appointment-meta-row" style="margin-top:0.35rem;">
                                    <span><i class="fas fa-envelope"></i> ${escapeHTML(call.email)}</span>
                                    ${call.phone ? `<span><i class="fas fa-phone"></i> ${escapeHTML(call.phone)}</span>` : ''}
                                    <span><i class="fas fa-user-shield"></i> Hosts: Leston &amp; Lenstar</span>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:0.65rem; flex-wrap:wrap;">
                                <div class="appointment-datetime-pill">
                                    <i class="fas fa-calendar-day"></i>
                                    <span>${escapeHTML(call.scheduledDate || 'Date TBD')} @ ${escapeHTML(call.scheduledTime || 'Time TBD')}</span>
                                </div>
                                ${statusBadges[status] || statusBadges.upcoming}
                            </div>
                        </div>

                        <div style="display:flex; align-items:center; gap:0.65rem; flex-wrap:wrap;">
                            <span class="appointment-topic-tag"><i class="fas fa-tag" style="color:var(--primary);"></i> ${escapeHTML(call.topic || call.service || 'Architecture Review')}</span>
                            ${call.budget ? `<span class="year-tag-pill">${escapeHTML(call.budget)}</span>` : ''}
                        </div>

                        ${call.message ? `
                            <div class="appointment-notes-quote">
                                "${escapeHTML(call.message)}"
                            </div>
                        ` : ''}

                        <div class="appointment-actions-bar">
                            <div class="appointment-actions-left">
                                <a href="${escapeHTML(meetUrl)}" target="_blank" rel="noopener noreferrer" class="btn-meet-launcher" title="Launch Video Session">
                                    <i class="fas fa-video" aria-hidden="true"></i>
                                    <span>Join Google Meet</span>
                                </a>
                                ${call.phone ? `
                                    <a href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="color:#10B981; padding:0.45rem 0.85rem; font-size:0.78rem;">
                                        <i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp Reminder
                                    </a>
                                ` : ''}
                                <a href="${escapeHTML(mailUrl)}" class="btn btn-secondary" style="padding:0.45rem 0.85rem; font-size:0.78rem;">
                                    <i class="fas fa-envelope" aria-hidden="true"></i> Email Attendee
                                </a>
                            </div>

                            <div style="display:flex; align-items:center; gap:0.5rem;">
                                <select class="status-select" aria-label="Change session status for ${escapeHTML(call.name)}" data-admin-change="setAppointmentStatus" data-id="${escapeHTML(call.id)}" title="Change Session Status">
                                    <option value="upcoming" ${status==='upcoming'?'selected':''}>🟢 Upcoming</option>
                                    <option value="completed" ${status==='completed'?'selected':''}>✅ Completed</option>
                                    <option value="rescheduled" ${status==='rescheduled'?'selected':''}>🟡 Rescheduled</option>
                                    <option value="cancelled" ${status==='cancelled'?'selected':''}>⚪ Cancelled</option>
                                </select>
                                <button type="button" class="btn-icon" aria-label="Edit appointment ${escapeHTML(call.name)}" style="width:32px; height:32px; background:var(--surface-hover); color:var(--text-main);" data-admin-action="editAppointmentById" data-id="${escapeHTML(call.id)}" title="Edit Appointment">
                                    <i class="fas fa-edit" aria-hidden="true"></i>
                                </button>
                                <button type="button" class="btn-icon btn-danger" aria-label="Delete appointment ${escapeHTML(call.name)}" style="width:32px; height:32px;" data-admin-action="deleteAppointment" data-id="${escapeHTML(call.id)}" title="Delete Appointment">
                                    <i class="fas fa-trash" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderRecentAppointments() {
            const container = document.getElementById('dashboardRecentAppointments');
            if (!container) return;

            const allCalls = getAppointments();
            const upcoming = allCalls.filter(c => {
                const s = (c.status || 'upcoming').toLowerCase();
                return s === 'upcoming' || s === 'new' || s === 'unread';
            }).slice(0, 3);

            if (upcoming.length === 0) {
                container.innerHTML = `
                    <div style="text-align:center; padding:1.75rem 1rem; color:var(--text-muted); font-size:0.88rem;">
                        <i class="fas fa-calendar-check" style="font-size:1.6rem; color:var(--primary); margin-bottom:0.5rem; display:block; opacity:0.5;"></i>
                        No discovery sessions pending this week. New bookings from the public site will appear here automatically.
                    </div>
                `;
                return;
            }

            container.innerHTML = upcoming.map(c => `
                <div class="list-item" style="padding:0.95rem 1.15rem; margin-bottom:0.65rem; border-radius:10px; border:1px solid var(--border); background:var(--surface-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
                    <div>
                        <div style="font-weight:800; font-size:0.95rem; color:var(--text-main);">
                            ${escapeHTML(c.name)} ${c.company ? `<span style="font-weight:400; color:var(--text-muted);">(${escapeHTML(c.company)})</span>` : ''}
                        </div>
                        <div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.2rem; display:flex; gap:0.75rem; align-items:center;">
                            <span style="color:var(--primary); font-weight:700;"><i class="fas fa-calendar-alt"></i> ${escapeHTML(c.scheduledDate || 'Date TBD')} @ ${escapeHTML(c.scheduledTime || 'Time TBD')}</span>
                            <span><i class="fas fa-tag"></i> ${escapeHTML(c.topic || 'Strategy Session')}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                        <a href="${escapeHTML(safeHref(c.meetUrl, 'https://meet.google.com'))}" target="_blank" rel="noopener noreferrer" class="btn-meet-launcher" style="padding:0.4rem 0.85rem; font-size:0.76rem;">
                            <i class="fas fa-video" aria-hidden="true"></i> Join Meet
                        </a>
                        <button type="button" class="btn btn-secondary" style="padding:0.4rem 0.75rem; font-size:0.76rem;" data-admin-action="showSection" data-id="appointments">Details →</button>
                    </div>
                </div>
            `).join('');
        }

        function setAppointmentFilter(filter, btn) {
            activeAppointmentFilter = filter;
            document.querySelectorAll('#appointmentFilterRow .filter-pill-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            renderAppointments();
        }

        async function setAppointmentStatus(id, newStatus) {
            const inq = inquiries.find(i => i.id === id);
            if (inq) {
                inq.status = newStatus;
                saveToLocalStorage();
                renderAppointments();
                renderRecentAppointments();
                renderInquiries();
                renderRecentInquiries();
                updateStats();
                showToast(`Session status marked as ${newStatus.toUpperCase()}`);
            }
        }

        async function deleteAppointment(id) {
            if (confirm("Delete this discovery session from your schedule?")) {
                inquiries = inquiries.filter(i => i.id !== id);
                saveToLocalStorage();
                renderAppointments();
                renderRecentAppointments();
                renderInquiries();
                renderRecentInquiries();
                updateStats();
                showToast("Discovery session removed", "info");
            }
        }

        let lastModalTrigger = null;

        function openModal(id) {
            const el = document.getElementById(id);
            if (!el) return;
            lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            el.classList.add('active');
            const adminPanel = document.getElementById('adminPanel');
            if (adminPanel) adminPanel.inert = true;
            const firstFocus = el.querySelector('input:not([type="hidden"]), select, textarea, button');
            if (firstFocus) setTimeout(() => firstFocus.focus(), 0);
        }

        function openAppointmentModal() {
            document.getElementById('appointmentId').value = '';
            document.getElementById('apptClientName').value = '';
            document.getElementById('apptClientEmail').value = '';
            document.getElementById('apptClientPhone').value = '';
            document.getElementById('apptClientCompany').value = '';
            document.getElementById('apptNotes').value = '';
            document.getElementById('appointmentModalTitle').textContent = "Schedule Discovery Session";
            
            // Default date: tomorrow (local YYYY-MM-DD)
            const d = new Date();
            d.setDate(d.getDate() + 1);
            const localIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            document.getElementById('apptDate').value = localIso;
            
            const roomCode = 'apv-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5);
            document.getElementById('apptMeetUrl').value = `https://meet.google.com/${roomCode}`;
            
            openModal('appointmentModal');
        }

        function editAppointmentById(id) {
            const call = inquiries.find(i => i.id === id);
            if (!call) return;
            document.getElementById('appointmentId').value = call.id || '';
            document.getElementById('apptClientName').value = call.name || '';
            document.getElementById('apptClientEmail').value = call.email || '';
            document.getElementById('apptClientPhone').value = call.phone || '';
            document.getElementById('apptClientCompany').value = call.company || '';
            document.getElementById('apptNotes').value = call.message || '';
            if (document.getElementById('apptDate')) {
                let isoDate = call.rawDate || '';
                if (!isoDate && call.scheduledDate) {
                    const parsed = new Date(call.scheduledDate);
                    if (!Number.isNaN(parsed.getTime())) {
                        isoDate = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
                    }
                }
                document.getElementById('apptDate').value = isoDate;
            }
            if (call.scheduledTime && document.getElementById('apptTimeSlot')) {
                document.getElementById('apptTimeSlot').value = call.scheduledTime;
            }
            if (call.topic && document.getElementById('apptTopic')) {
                document.getElementById('apptTopic').value = call.topic;
            }
            if (call.status && document.getElementById('apptStatus')) {
                document.getElementById('apptStatus').value = call.status;
            }
            if (call.meetUrl && document.getElementById('apptMeetUrl')) {
                document.getElementById('apptMeetUrl').value = call.meetUrl;
            }
            document.getElementById('appointmentModalTitle').textContent = "Edit Discovery Session";
            openModal('appointmentModal');
        }

        async function saveAppointment() {
            const editId = document.getElementById('appointmentId').value;
            const name = document.getElementById('apptClientName').value.trim();
            const email = document.getElementById('apptClientEmail').value.trim();
            const phone = document.getElementById('apptClientPhone').value.trim();
            const company = document.getElementById('apptClientCompany').value.trim();
            const dateVal = document.getElementById('apptDate').value;
            const timeSlot = document.getElementById('apptTimeSlot').value;
            const topic = document.getElementById('apptTopic').value;
            const meetUrl = safeHref(document.getElementById('apptMeetUrl').value.trim(), 'https://meet.google.com');
            const notes = document.getElementById('apptNotes').value.trim();
            const status = document.getElementById('apptStatus').value;

            if (!name || !email || !dateVal) {
                showToast("Please fill in Name, Email and Session Date", "error");
                return;
            }

            const [year, month, day] = dateVal.split('-').map(Number);
            const dateObj = new Date(year, month - 1, day);
            const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const formattedDate = `${dayNames[dateObj.getDay()]}, ${monthNames[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;

            let targetAppt = null;
            if (editId) {
                targetAppt = inquiries.find(i => i.id === editId);
            }

            if (targetAppt) {
                targetAppt.name = name;
                targetAppt.email = email;
                targetAppt.phone = phone;
                targetAppt.company = company;
                targetAppt.service = `30-Min Discovery Session (${topic})`;
                targetAppt.topic = topic;
                targetAppt.rawDate = dateVal;
                targetAppt.scheduledDate = formattedDate;
                targetAppt.scheduledTime = timeSlot;
                targetAppt.meetUrl = meetUrl;
                targetAppt.message = notes;
                targetAppt.date = `Call: ${formattedDate} @ ${timeSlot}`;
                targetAppt.status = status;
            } else {
                const newAppt = {
                    id: 'call-' + Date.now(),
                    type: 'SCHEDULED_DISCOVERY_CALL',
                    name: name,
                    email: email,
                    phone: phone,
                    company: company,
                    service: `30-Min Discovery Session (${topic})`,
                    topic: topic,
                    budget: 'Discovery Session (Free)',
                    rawDate: dateVal,
                    scheduledDate: formattedDate,
                    scheduledTime: timeSlot,
                    meetUrl: meetUrl,
                    message: notes,
                    date: `Call: ${formattedDate} @ ${timeSlot}`,
                    status: status
                };
                inquiries.unshift(newAppt);
                targetAppt = newAppt;
            }

            saveToLocalStorage();

            closeModal('appointmentModal');
            renderAppointments();
            renderRecentAppointments();
            renderInquiries();
            renderRecentInquiries();
            updateStats();
            showToast("Discovery call saved successfully!", "success");
        }

        function exportAppointmentsCSV() {
            const calls = getAppointments();
            if (calls.length === 0) {
                showToast("No scheduled calls to export.", "info");
                return;
            }
            const headers = ["ID", "Scheduled Date", "Scheduled Time", "Client Name", "Email", "Phone", "Company", "Topic", "Status", "Meet URL", "Notes"];
            const rows = calls.map(c => [
                sanitizeCsv(c.id),
                sanitizeCsv(c.scheduledDate),
                sanitizeCsv(c.scheduledTime),
                sanitizeCsv(c.name),
                sanitizeCsv(c.email),
                sanitizeCsv(c.phone),
                sanitizeCsv(c.company),
                sanitizeCsv(c.topic || c.service),
                sanitizeCsv(c.status || 'upcoming'),
                sanitizeCsv(c.meetUrl),
                sanitizeCsv(c.message)
            ]);

            const csv = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `appvertex_discovery_calls_${new Date().toISOString().split('T')[0]}.csv`;
            link.click();
            URL.revokeObjectURL(url);
            showToast("Discovery sessions schedule exported as CSV");
        }

        // ═══════════════════════════════════════════════════
        // THEME MANAGEMENT FOR ADMIN CONSOLE
        // ═══════════════════════════════════════════════════
        function toggleAdminTheme() {
            const current = document.documentElement.getAttribute('data-theme') || 'light';
            const next = (current === 'dark') ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            const csMeta = document.querySelector('meta[name="color-scheme"]');
            if (csMeta) csMeta.setAttribute('content', next);
            try {
                localStorage.setItem('appvertex-theme', next);
            } catch(e){}
            updateAdminThemeUI(next);
            showToast(`Theme switched to ${next.toUpperCase()} mode`);
        }

        function updateAdminThemeUI(theme) {
            const isDark = (theme === 'dark');
            const iconClass = isDark ? 'fas fa-sun' : 'fas fa-moon';
            
            const deskIcon = document.getElementById('desktopThemeIcon');
            if (deskIcon) deskIcon.className = iconClass;

            const mobIcon = document.getElementById('mobileThemeIcon');
            if (mobIcon) mobIcon.className = iconClass;

            const sideIcon = document.getElementById('sidebarThemeIcon');
            if (sideIcon) sideIcon.className = iconClass;

            const sideText = document.getElementById('sidebarThemeText');
            if (sideText) sideText.textContent = isDark ? 'Light Mode' : 'Dark Mode';

            ['desktopThemeToggle', 'mobileThemeToggle', 'sidebarThemeToggle'].forEach((id) => {
                const btn = document.getElementById(id);
                if (btn) btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            });
        }

        // ═══════════════════════════════════════════════════
        // SYNTHETIC AUDIO CHIME (WEB AUDIO API)
        // ═══════════════════════════════════════════════════
        function playChime() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
                osc.frequency.exponentialRampToValueAtTime(880.00, ctx.currentTime + 0.12); // A5

                gain.gain.setValueAtTime(0.18, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start();
                osc.stop(ctx.currentTime + 0.36);
            } catch(e){}
        }

        function renderInquiries() {
            const list = document.getElementById('inquiriesList');
            if (!list) return;

            const q = (document.getElementById('inquirySearchInput')?.value || '').toLowerCase().trim();
            let filtered = (Array.isArray(inquiries) ? inquiries : []).filter(i => {
                if (!i) return false;
                let s = i.status || 'new';
                if (s === 'unread') s = 'new';
                if (s === 'responded' && activeInquiryFilter === 'in_discussion') s = 'in_discussion';

                const matchStatus = (activeInquiryFilter === 'all') || (s === activeInquiryFilter) || (activeInquiryFilter === 'new' && (i.status === 'unread' || i.status === 'new'));
                const matchQuery = !q || 
                    String(i.name || '').toLowerCase().includes(q) ||
                    String(i.email || '').toLowerCase().includes(q) ||
                    String(i.company || '').toLowerCase().includes(q) ||
                    String(i.message || '').toLowerCase().includes(q);
                return matchStatus && matchQuery;
            });

            if (filtered.length === 0) {
                list.innerHTML = `<div class="card" style="text-align:center; padding:3rem; color:var(--text-muted);"><i class="fas fa-envelope-open" style="font-size:2rem; margin-bottom:0.75rem; opacity:0.4;"></i><p>Inbox is clean. No client inquiries match your filter.</p></div>`;
                return;
            }

            list.innerHTML = filtered.map(inq => {
                const isNew = inq.status === 'unread' || inq.status === 'new';
                const curStatus = inq.status === 'unread' ? 'new' : (inq.status === 'responded' ? 'in_discussion' : (inq.status || 'new'));
                const waUrl = inq.phone ? `https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(inq.name)}%2C%20thank%20you%20for%20contacting%20AppVertex%21` : '#';
                const mailUrl = `mailto:${encodeURIComponent(inq.email)}?subject=Re:%20AppVertex%20Project%20Inquiry&body=Hi%20${encodeURIComponent(inq.name)},%0A%0AThank%20you%20for%20reaching%20out%20to%20AppVertex!`;

                return `
                    <div class="inquiry-card ${isNew ? 'unread' : ''}">
                        <div class="inquiry-header-row">
                            <div>
                                <div class="inquiry-sender">${escapeHTML(inq.name)} ${inq.company ? `<span style="font-weight:400; color:var(--text-muted);">(${escapeHTML(inq.company)})</span>` : ''}</div>
                                <div class="inquiry-meta">
                                    <span><i class="fas fa-envelope"></i> ${escapeHTML(inq.email)}</span>
                                    ${inq.phone ? `<span><i class="fas fa-phone"></i> ${escapeHTML(inq.phone)}</span>` : ''}
                                    <span><i class="fas fa-clock"></i> ${escapeHTML(inq.date || 'Recent')}</span>
                                </div>
                            </div>
                            <div class="inquiry-badges">
                                <span class="category-tag-pill">${escapeHTML(inq.service || 'General Inquiry')}</span>
                                ${inq.budget ? `<span class="year-tag-pill">${escapeHTML(inq.budget)}</span>` : ''}
                                ${getInquiryStatusBadge(inq.status)}
                            </div>
                        </div>
                        <div class="inquiry-message">${escapeHTML(inq.message || 'No details provided.')}</div>
                        <div class="inquiry-actions-row">
                            <a href="${escapeHTML(mailUrl)}" class="btn btn-secondary" style="padding:0.45rem 0.95rem; font-size:0.75rem;"><i class="fas fa-reply" aria-hidden="true"></i> Reply Email</a>
                            ${inq.phone ? `<a href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:0.45rem 0.95rem; font-size:0.75rem; color:#10B981;"><i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp</a>` : ''}
                            <select class="status-select" aria-label="Change lead status for ${escapeHTML(inq.name)}" data-admin-change="setInquiryStatus" data-id="${escapeHTML(inq.id)}" title="Change lead status">
                                <option value="new" ${curStatus==='new'?'selected':''}>🔴 New Lead</option>
                                <option value="in_discussion" ${curStatus==='in_discussion'?'selected':''}>🟡 In Discussion</option>
                                <option value="proposal_sent" ${curStatus==='proposal_sent'?'selected':''}>🔵 Proposal Sent</option>
                                <option value="won" ${curStatus==='won'?'selected':''}>🟢 Project Won</option>
                                <option value="archived" ${curStatus==='archived'?'selected':''}>⚪ Archived</option>
                            </select>
                            <button type="button" class="btn-icon btn-danger" aria-label="Delete inquiry from ${escapeHTML(inq.name)}" style="width:32px; height:32px;" data-admin-action="deleteInquiry" data-id="${escapeHTML(inq.id)}" title="Delete Inquiry"><i class="fas fa-trash" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        async function setInquiryStatus(id, newStatus) {
            const inq = inquiries.find(i => i.id === id);
            if (inq) {
                inq.status = newStatus;
                saveToLocalStorage();
                renderInquiries();
                renderRecentInquiries();
                updateStats();
                showToast(`Lead status updated to ${newStatus.replace('_', ' ').toUpperCase()}`);
            }
        }

        function toggleInquiryStatus(id) {
            const inq = inquiries.find(i => i.id === id);
            if (inq) {
                const next = (inq.status === 'unread' || inq.status === 'new') ? 'in_discussion' : 'new';
                setInquiryStatus(id, next);
            }
        }

        async function deleteInquiry(id) {
            if (confirm("Delete this inquiry from inbox?")) {
                inquiries = inquiries.filter(i => i.id !== id);
                saveToLocalStorage();
                renderInquiries();
                renderRecentInquiries();
                updateStats();
                showToast("Inquiry removed");
            }
        }

        async function clearAllInquiries() {
            if (confirm("Clear all inquiries in inbox?")) {
                inquiries = [];
                saveToLocalStorage();
                renderInquiries();
                renderRecentInquiries();
                updateStats();
                showToast("Inbox cleared");
            }
        }

        // ─── RENDER UPSKILL APPLICATIONS ───
        function setApplicationFilter(f, btn) {
            activeApplicationFilter = f;
            document.querySelectorAll('#applicationFilterRow .filter-pill-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            renderApplications();
        }

        function getApplicationStatusBadge(status) {
            switch(status) {
                case 'new':
                    return '<span class="nav-badge" style="background:#EF4444; color:#fff;">NEW APPLICANT</span>';
                case 'interviewed':
                    return '<span class="nav-badge" style="background:#F59E0B; color:#fff;">INTERVIEWED</span>';
                case 'enrolled':
                    return '<span class="nav-badge" style="background:#10B981; color:#fff;">ENROLLED IN COHORT</span>';
                case 'archived':
                    return '<span class="nav-badge" style="background:var(--border); color:var(--text-muted);">ARCHIVED</span>';
                default:
                    return `<span class="nav-badge">${escapeHTML((status||'new').toUpperCase())}</span>`;
            }
        }

        function renderApplications() {
            const list = document.getElementById('applicationsList');
            if (!list) return;

            const q = (document.getElementById('applicationSearchInput')?.value || '').toLowerCase().trim();
            let filtered = (Array.isArray(applications) ? applications : []).filter(a => {
                if (!a) return false;
                const matchStatus = (activeApplicationFilter === 'all') || (a.status === activeApplicationFilter);
                const matchQuery = !q || 
                    String(a.name || '').toLowerCase().includes(q) ||
                    String(a.email || '').toLowerCase().includes(q) ||
                    String(a.track || '').toLowerCase().includes(q) ||
                    String(a.background || '').toLowerCase().includes(q);
                return matchStatus && matchQuery;
            });

            if (filtered.length === 0) {
                list.innerHTML = `<div class="card" style="text-align:center; padding:3rem; color:var(--text-muted);"><i class="fas fa-graduation-cap" style="font-size:2rem; margin-bottom:0.75rem; opacity:0.4;"></i><p>No applications match your filter.</p></div>`;
                return;
            }

            list.innerHTML = filtered.map(app => {
                const isNew = app.status === 'new';
                const curStatus = app.status || 'new';
                const waUrl = app.phone ? `https://wa.me/${app.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(app.name)}%2C%20thank%20you%20for%20applying%20to%20the%20AppVertex%20Upskill%20Mentorship%20Program%21%20We%20would%20love%20to%20schedule%20a%20brief%20call.` : '#';
                const mailUrl = `mailto:${encodeURIComponent(app.email)}?subject=AppVertex%20Upskill%20Mentorship%20Application%20-%20Next%20Steps&body=Hi%20${encodeURIComponent(app.name)},%0A%0AThank%20you%20for%20applying%20to%20the%20AppVertex%20Upskill%20program!`;

                return `
                    <div class="applicant-card ${isNew ? 'new' : ''}">
                        <div class="inquiry-header-row">
                            <div>
                                <div class="inquiry-sender">${escapeHTML(app.name)}</div>
                                <div class="inquiry-meta">
                                    <span><i class="fas fa-envelope"></i> ${escapeHTML(app.email)}</span>
                                    ${app.phone ? `<span><i class="fas fa-phone"></i> ${escapeHTML(app.phone)}</span>` : ''}
                                    <span><i class="fas fa-clock"></i> ${escapeHTML(app.date || 'Recent')}</span>
                                </div>
                            </div>
                            <div class="inquiry-badges">
                                <span class="app-track-pill"><i class="fas fa-graduation-cap"></i> ${escapeHTML(app.track || 'Frontend Track')}</span>
                                ${getApplicationStatusBadge(app.status)}
                            </div>
                        </div>
                        ${app.background ? `<div class="inquiry-message" style="border-left:3px solid var(--accent);"><strong style="display:block; font-size:0.75rem; color:var(--text-muted); margin-bottom:0.25rem; text-transform:uppercase; letter-spacing:0.05em;">Applicant Background &amp; Goals</strong>${escapeHTML(app.background)}</div>` : ''}
                        <div class="inquiry-actions-row">
                            <a href="${escapeHTML(mailUrl)}" class="btn btn-secondary" style="padding:0.45rem 0.95rem; font-size:0.75rem;"><i class="fas fa-reply" aria-hidden="true"></i> Email Candidate</a>
                            ${app.phone ? `<a href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:0.45rem 0.95rem; font-size:0.75rem; color:#10B981;"><i class="fab fa-whatsapp" aria-hidden="true"></i> Chat WhatsApp</a>` : ''}
                            <select class="status-select" aria-label="Change application status for ${escapeHTML(app.name)}" data-admin-change="setApplicationStatus" data-id="${escapeHTML(app.id)}" title="Change application status">
                                <option value="new" ${curStatus==='new'?'selected':''}>🔴 New Applicant</option>
                                <option value="interviewed" ${curStatus==='interviewed'?'selected':''}>🟡 Interviewed</option>
                                <option value="enrolled" ${curStatus==='enrolled'?'selected':''}>🟢 Enrolled in Cohort</option>
                                <option value="archived" ${curStatus==='archived'?'selected':''}>⚪ Archived</option>
                            </select>
                            <button type="button" class="btn-icon btn-danger" aria-label="Delete application from ${escapeHTML(app.name)}" style="width:32px; height:32px;" data-admin-action="deleteApplication" data-id="${escapeHTML(app.id)}" title="Delete Candidate"><i class="fas fa-trash" aria-hidden="true"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        async function setApplicationStatus(id, newStatus) {
            const app = applications.find(a => a.id === id);
            if (app) {
                app.status = newStatus;
                saveToLocalStorage();
                renderApplications();
                renderRecentApplications();
                updateStats();
                showToast(`Candidate status updated to ${newStatus.toUpperCase()}`);
            }
        }

        async function deleteApplication(id) {
            if (confirm("Delete this candidate application?")) {
                applications = applications.filter(a => a.id !== id);
                saveToLocalStorage();
                renderApplications();
                renderRecentApplications();
                updateStats();
                showToast("Candidate application removed");
            }
        }

        async function clearArchivedApplications() {
            const archived = applications.filter(a => a.status === 'archived');
            if (archived.length === 0) return showToast("No archived applications to clean", "info");
            if (confirm(`Remove ${archived.length} archived applications?`)) {
                applications = applications.filter(a => a.status !== 'archived');
                saveToLocalStorage();
                renderApplications();
                renderRecentApplications();
                updateStats();
                showToast("Archived applications cleaned");
            }
        }

        // ─── MODAL CONTROLS ───
        function openProjectModal(p = null) {
            currentProjectImage = "";
            document.getElementById('projectId').value = "";
            document.getElementById('projectName').value = "";
            document.getElementById('projectCategory').value = "startup";
            document.getElementById('projectYear').value = "2026";
            document.getElementById('projectDesc').value = "";
            document.getElementById('projectTech').value = "";
            document.getElementById('projectLink').value = "";
            document.getElementById('projectPreview').src = TRANSPARENT_PIXEL;
            document.getElementById('projectPreview').style.display = 'none';
            document.getElementById('projectPlaceholder').style.display = 'block';
            document.getElementById('projectRemoveImageRow').style.display = 'none';
            document.getElementById('projectImageUpload').classList.remove('has-image');
            document.getElementById('projectModalTitle').textContent = p ? "Edit Project" : "Add Project";

            if (p) {
                document.getElementById('projectId').value = p.id || '';
                document.getElementById('projectName').value = p.name || p.title || '';
                if (p.category) document.getElementById('projectCategory').value = normCat(p.category);
                document.getElementById('projectYear').value = p.year || 2026;
                document.getElementById('projectDesc').value = p.description || '';
                document.getElementById('projectTech').value = Array.isArray(p.technologies) ? p.technologies.slice(0, 3).join(', ') : (p.technologies || '');
                document.getElementById('projectLink').value = p.link || p.liveUrl || '';
                const imgVal = safeImageSrc(p.image || p.previewImage);
                if (imgVal) {
                    currentProjectImage = imgVal;
                    document.getElementById('projectPreview').src = resolveAsset(imgVal);
                    document.getElementById('projectPreview').style.display = 'block';
                    document.getElementById('projectPlaceholder').style.display = 'none';
                    document.getElementById('projectRemoveImageRow').style.display = 'block';
                    document.getElementById('projectImageUpload').classList.add('has-image');
                }
            }
            openModal('projectModal');
        }

        function editProjectById(id) {
            const p = projects.find(item => item.id === id);
            if (p) openProjectModal(p);
        }

        function openTestimonialModal(t = null) {
            currentTestimonialImage = "";
            document.getElementById('testimonialId').value = "";
            document.getElementById('testimonialName').value = "";
            document.getElementById('testimonialRole').value = "";
            document.getElementById('testimonialRating').value = "5";
            document.getElementById('testimonialText').value = "";
            document.getElementById('testimonialPreview').src = TRANSPARENT_PIXEL;
            document.getElementById('testimonialPreview').style.display = 'none';
            document.getElementById('testimonialPlaceholder').style.display = 'block';
            document.getElementById('testimonialRemoveImageRow').style.display = 'none';
            document.getElementById('testimonialImageUpload').classList.remove('has-image');
            document.getElementById('testimonialModalTitle').textContent = t ? "Edit Testimonial" : "Add Testimonial";

            if (t) {
                document.getElementById('testimonialId').value = t.id || '';
                document.getElementById('testimonialName').value = t.name || '';
                document.getElementById('testimonialRole').value = t.role || '';
                document.getElementById('testimonialRating').value = String(t.rating || 5);
                document.getElementById('testimonialText').value = t.text || '';
                if (safeImageSrc(t.image)) {
                    currentTestimonialImage = t.image;
                    document.getElementById('testimonialPreview').src = resolveAsset(safeImageSrc(t.image));
                    document.getElementById('testimonialPreview').style.display = 'block';
                    document.getElementById('testimonialPlaceholder').style.display = 'none';
                    document.getElementById('testimonialRemoveImageRow').style.display = 'block';
                    document.getElementById('testimonialImageUpload').classList.add('has-image');
                }
            }
            openModal('testimonialModal');
        }

        function editTestimonialById(id) {
            const t = testimonials.find(item => item.id === id);
            if (t) openTestimonialModal(t);
        }

        function closeModal(id) {
            const el = document.getElementById(id);
            if (el) el.classList.remove('active');
            const anyOpen = document.querySelector('.modal-overlay.active');
            if (!anyOpen) {
                const adminPanel = document.getElementById('adminPanel');
                if (adminPanel) adminPanel.inert = false;
                if (lastModalTrigger && document.contains(lastModalTrigger)) {
                    lastModalTrigger.focus();
                    lastModalTrigger = null;
                }
            }
        }

        function removeImage(type) {
            if (type === 'project') {
                currentProjectImage = "";
                document.getElementById('projectPreview').src = TRANSPARENT_PIXEL;
            document.getElementById('projectPreview').style.display = 'none';
                document.getElementById('projectPlaceholder').style.display = 'block';
                document.getElementById('projectRemoveImageRow').style.display = 'none';
                document.getElementById('projectImageUpload').classList.remove('has-image');
            } else {
                currentTestimonialImage = "";
                document.getElementById('testimonialPreview').src = TRANSPARENT_PIXEL;
            document.getElementById('testimonialPreview').style.display = 'none';
                document.getElementById('testimonialPlaceholder').style.display = 'block';
                document.getElementById('testimonialRemoveImageRow').style.display = 'none';
                document.getElementById('testimonialImageUpload').classList.remove('has-image');
            }
        }

        // ─── IMAGE UPLOAD & CANVAS OPTIMIZATION ───
        function handleImageUpload(input, type) {
            const file = input.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                const imgElement = new Image();
                imgElement.onload = async function() {
                    const MAX_WIDTH = 720;
                    const MAX_HEIGHT = 720;
                    let width = imgElement.width;
                    let height = imgElement.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    const canvas = document.createElement('canvas');
                    canvas.width = Math.round(width);
                    canvas.height = Math.round(height);
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(imgElement, 0, 0, Math.round(width), Math.round(height));

                    const resizedBase64 = canvas.toDataURL('image/jpeg', 0.75);
                    
                    const preview = document.getElementById(type + 'Preview');
                    const placeholder = document.getElementById(type + 'Placeholder');
                    const upload = document.getElementById(type + 'ImageUpload');
                    const removeRow = document.getElementById(type + 'RemoveImageRow');

                    preview.src = resizedBase64;
                    preview.style.display = 'block';
                    placeholder.style.display = 'none';
                    upload.classList.add('has-image');
                    if (removeRow) removeRow.style.display = 'block';

                    if (type === 'testimonial') currentTestimonialImage = resizedBase64;
                    else currentProjectImage = resizedBase64;
                    
                    showToast("Image compressed & ready for save", "info");
                };
                imgElement.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        // ─── SAVE OPERATIONS ───
        async function saveProject() {
            const id = document.getElementById('projectId').value || 'p-' + Date.now();
            const name = document.getElementById('projectName').value.trim();

            if (!name) return showToast("Project name is required", "error");

            const cat = document.getElementById('projectCategory').value;
            let emoji = '🚀';
            let color = 'linear-gradient(135deg,#0f172a,#0284c7)';
            if (cat === 'ecommerce') { emoji = '🛍️'; color = 'linear-gradient(135deg,#7c2d12,#ea580c)'; }
            else if (cat === 'school') { emoji = '🎓'; color = 'linear-gradient(135deg,#1e1b4b,#4338ca)'; }
            else if (cat === 'brand') { emoji = '✨'; color = 'linear-gradient(135deg,var(--primary),var(--primary-dark))'; }

            const catLabels = {
                'school': 'SCHOOL & INSTITUTIONAL',
                'startup': 'SAAS & STARTUP',
                'brand': 'BRAND & IDENTITY',
                'ecommerce': 'BRAND & E-COMMERCE'
            };

            const linkVal = safeHref(document.getElementById('projectLink').value.trim(), '#contact');
            let displayUrl = 'appvertex.in';
            if (linkVal && linkVal.startsWith('http')) {
                try {
                    displayUrl = new URL(linkVal).hostname.replace(/^www\./, '');
                } catch(e) {
                    displayUrl = 'appvertex.in';
                }
            }
            const fallbackPool = ['/hero-rosewood-showcase.png', '/hero-floating-phones-transparent.png', '/hero-devices.png', '/hero-rosewood-stage.png'];
            const finalImg = currentProjectImage || fallbackPool[Math.floor(Math.random() * fallbackPool.length)];

            // Robust tech parsing: supports comma-separated or space/tab-separated
            const techInput = document.getElementById('projectTech').value.trim();
            let parsedTech = [];
            if (techInput.includes(',')) {
                parsedTech = techInput.split(',').map(t => t.trim()).filter(Boolean);
            } else if (/\s{2,}|\t/.test(techInput)) {
                parsedTech = techInput.split(/\s{2,}|\t/).map(t => t.trim()).filter(Boolean);
            } else if (techInput) {
                parsedTech = [techInput];
            }
            if (parsedTech.length === 0) {
                parsedTech = cat === 'school' ? ['React.js', 'Node.js', 'MySQL'] : ['TypeScript', 'Node.js', 'PostgreSQL'];
            }

            const descInput = document.getElementById('projectDesc').value.trim();
            const finalDesc = descInput || (cat === 'school' 
                ? 'Comprehensive institutional multi-hub web infrastructure featuring administrative noticeboards, event archives, responsive student hubs, and synchronized parent portals.'
                : 'High-conversion digital platform engineered for seamless user experience, sub-second latency, and verified production performance.');

            const existingProject = projects.find(p => p.id === id);
            const data = {
                ...(existingProject || {}),
                id,
                name,
                title: name,
                category: cat,
                categoryLabel: catLabels[cat] || cat.toUpperCase(),
                emoji,
                color,
                year: parseInt(document.getElementById('projectYear').value) || 2026,
                description: finalDesc,
                technologies: parsedTech.slice(0, 4),
                link: linkVal,
                liveUrl: /^https?:\/\//i.test(linkVal) ? linkVal : '',
                urlDisplay: displayUrl,
                image: finalImg,
                previewImage: finalImg,
                altText: `${name} preview`,
                updatedAt: Date.now()
            };

            try {
                // Remove from deleted list if present
                try {
                    const del = JSON.parse(localStorage.getItem('appvertex_deleted_projects') || '[]');
                    const filtered = del.filter(dId => dId !== id);
                    localStorage.setItem('appvertex_deleted_projects', JSON.stringify(filtered));
                } catch(e){}

                const idx = projects.findIndex(p => p.id === id);
                if (idx >= 0) projects[idx] = data;
                else projects.unshift(data);

                saveToLocalStorage();
                showToast("Project saved successfully!");
                closeModal('projectModal');
                refreshAllUI();
            } catch (e) {
                console.error("Save error:", e);
                showToast("Error saving: " + e.message, "error");
            }
        }

        async function deleteProject(id) {
            if (confirm("Delete this project from your portfolio?")) {
                try {
                    // Mark as deleted
                    try {
                        const del = JSON.parse(localStorage.getItem('appvertex_deleted_projects') || '[]');
                        if (!del.includes(id)) {
                            del.push(id);
                            localStorage.setItem('appvertex_deleted_projects', JSON.stringify(del));
                        }
                    } catch(e){}

                    projects = projects.filter(p => p.id !== id);
                    saveToLocalStorage();
                    showToast("Project deleted");
                    refreshAllUI();
                } catch (e) {
                    showToast("Error deleting: " + e.message, "error");
                }
            }
        }

        async function saveTestimonial() {
            const id = document.getElementById('testimonialId').value || 't-' + Date.now();
            const name = document.getElementById('testimonialName').value.trim();
            const role = document.getElementById('testimonialRole').value.trim();
            const rating = parseInt(document.getElementById('testimonialRating').value) || 5;
            const text = document.getElementById('testimonialText').value.trim();

            if (!name) return showToast("Name is required", "error");
            if (!text) return showToast("Quote text is required", "error");

            const data = {
                id,
                name,
                role: role || 'Client',
                rating,
                text,
                image: currentTestimonialImage || "",
                initials: name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'AV',
                updatedAt: Date.now()
            };

            try {
                // Remove from deleted testimonials if present
                try {
                    const del = JSON.parse(localStorage.getItem('appvertex_deleted_testimonials') || '[]');
                    const filtered = del.filter(dId => dId !== id);
                    localStorage.setItem('appvertex_deleted_testimonials', JSON.stringify(filtered));
                } catch(e){}

                const idx = testimonials.findIndex(t => t.id === id);
                if (idx >= 0) testimonials[idx] = data;
                else testimonials.unshift(data);

                saveToLocalStorage();
                showToast("Testimonial saved!");
                closeModal('testimonialModal');
                refreshAllUI();
            } catch (e) {
                console.error("Save error:", e);
                showToast("Error saving: " + e.message, "error");
            }
        }

        async function deleteTestimonial(id) {
            if (confirm("Delete this testimonial?")) {
                try {
                    // Mark as deleted
                    try {
                        const del = JSON.parse(localStorage.getItem('appvertex_deleted_testimonials') || '[]');
                        if (!del.includes(id)) {
                            del.push(id);
                            localStorage.setItem('appvertex_deleted_testimonials', JSON.stringify(del));
                        }
                    } catch(e){}

                    testimonials = testimonials.filter(t => t.id !== id);
                    saveToLocalStorage();
                    showToast("Testimonial deleted");
                    refreshAllUI();
                } catch (e) {
                    showToast("Error deleting: " + e.message, "error");
                }
            }
        }

        async function saveStudioSettings(evt) {
            const targetBtn =
                evt?.currentTarget ||
                evt?.target?.closest?.('button') ||
                document.querySelector('[data-onclick="saveStudioSettings()"]');
            const fYr = document.getElementById('footerYear')?.value?.trim() || "2026";
            const sStat = document.getElementById('studioStatus')?.value?.trim() || "";
            const sEmail = document.getElementById('studioEmail')?.value?.trim() || "info@appvertex.in";
            const sWa = document.getElementById('studioWhatsApp')?.value?.trim() || "";

            studioSettings.footerYear = fYr;
            studioSettings.status = sStat;
            studioSettings.email = sEmail;
            studioSettings.whatsapp = sWa;

            saveToLocalStorage();
            updateStats();
            showToast("Studio settings saved! Public website updated.", "success");
            if (targetBtn) {
                if (!targetBtn.dataset.origHtml) {
                    targetBtn.dataset.origHtml = targetBtn.innerHTML;
                }
                if (targetBtn._saveResetTimer) {
                    clearTimeout(targetBtn._saveResetTimer);
                }
                targetBtn.classList.add('is-saved');
                targetBtn.innerHTML = `<i class="fas fa-check"></i> <span>Saved</span>`;
                targetBtn._saveResetTimer = setTimeout(() => {
                    targetBtn.classList.remove('is-saved');
                    targetBtn.innerHTML = targetBtn.dataset.origHtml;
                    targetBtn._saveResetTimer = null;
                }, 2000);
            }
        }

        // ─── MASTER SAVE ALL FOR ADMIN PANEL ───
        async function saveAllChanges() {
            const btn = document.getElementById('btnSaveAll');
            const mobileBtn = document.getElementById('mobileSaveBtn');
            const allBtns = [btn, mobileBtn].filter(Boolean);

            allBtns.forEach(b => {
                b.classList.remove('is-saved');
                b.classList.add('is-saving');
                b.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> <span>Saving...</span>`;
            });

            // 1. Capture settings if currently in DOM
            const fYr = document.getElementById('footerYear')?.value.trim();
            const sStat = document.getElementById('studioStatus')?.value.trim();
            const sEmail = document.getElementById('studioEmail')?.value.trim();
            const sWa = document.getElementById('studioWhatsApp')?.value.trim();

            if (fYr) studioSettings.footerYear = fYr;
            if (sStat) studioSettings.status = sStat;
            if (sEmail) studioSettings.email = sEmail;
            if (sWa) studioSettings.whatsapp = sWa;

            // 2. Persist to Local Storage
            saveToLocalStorage();

            // 3. Update UI
            refreshAllUI();

            // 4. Tactile Button Micro-Animation (or toast when triggered via Ctrl+S)
            if (allBtns.length === 0) {
                showToast("All studio changes saved!", "success");
            } else {
                allBtns.forEach(b => {
                    b.classList.remove('is-saving');
                    b.classList.add('is-saved');
                    b.innerHTML = `<i class="fas fa-check"></i> <span>Saved</span>`;
                });
            }

            setTimeout(() => {
                if (btn) {
                    btn.classList.remove('is-saved');
                    btn.innerHTML = `<i class="fas fa-save"></i> <span id="saveAllBtnText">Save All</span>`;
                }
                if (mobileBtn) {
                    mobileBtn.classList.remove('is-saved');
                    mobileBtn.innerHTML = `<i class="fas fa-save"></i> Save All`;
                }
            }, 2000);
        }

        // Global Keyboard Shortcut: Ctrl+S / Cmd+S triggers Save All
        window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                const adminPanel = document.getElementById('adminPanel');
                if (adminPanel && adminPanel.classList.contains('visible')) {
                    e.preventDefault();
                    saveAllChanges();
                }
            }
        });

        // ─── DATA BACKUP & RESTORE ───
        function downloadJSONBackup() {
            const backupPayload = {
                app: "AppVertex Studio",
                version: "2.2.0",
                exportedAt: new Date().toISOString(),
                settings: studioSettings,
                projects,
                testimonials,
                inquiries,
                applications
            };

            const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `appvertex-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast("Backup JSON file generated!");
        }

        function importJSONBackup(input) {
            const file = input.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    if (Array.isArray(data.projects)) projects = data.projects;
                    if (Array.isArray(data.testimonials)) testimonials = data.testimonials;
                    if (Array.isArray(data.inquiries)) inquiries = data.inquiries;
                    if (Array.isArray(data.applications)) applications = data.applications;
                    if (data.settings) studioSettings = { ...studioSettings, ...data.settings };

                    saveToLocalStorage();
                    refreshAllUI();
                    showToast("Backup restored successfully!");
                } catch (err) {
                    showToast("Invalid JSON backup file: " + err.message, "error");
                }
            };
            reader.readAsText(file);
            input.value = "";
        }

        // ─── TOASTS ───
        function showToast(msg, type = "success") {
            const container = document.getElementById('toastContainer');
            if (!container) return;
            const t = document.createElement('div');
            t.className = `toast ${type}`;
            const icon = type === 'error' ? 'fa-exclamation-circle' : (type === 'info' ? 'fa-info-circle' : 'fa-check-circle');
            t.innerHTML = `<i class="fas ${icon}" style="color:${type==='error'?'var(--danger)':(type==='info'?'var(--info)':'var(--primary)')}"></i> <span>${escapeHTML(msg)}</span>`;
            container.appendChild(t);
            setTimeout(() => {
                t.style.opacity = '0';
                t.style.transform = 'translateX(50px)';
                t.style.transition = 'all 0.3s ease';
                setTimeout(() => t.remove(), 300);
            }, 3200);
        }

        // Expose to window for inline onclick & oninput handlers
        window.handleAuthSubmit = handleAuthSubmit;
        window.handleLogin = handleLogin;
        window.handleForgotPassword = handleForgotPassword;
        window.handleLocalMode = handleLocalMode;
        window.handleLogout = handleLogout;
        window.togglePasswordVisibility = togglePasswordVisibility;
        window.showSection = showSection;
        window.toggleSidebar = toggleSidebar;
        window.seedDefaultData = seedDefaultData;
        window.openTestimonialModal = openTestimonialModal;
        window.editTestimonialById = editTestimonialById;
        window.saveTestimonial = saveTestimonial;
        window.deleteTestimonial = deleteTestimonial;
        window.openProjectModal = openProjectModal;
        window.editProjectById = editProjectById;
        window.saveProject = saveProject;
        window.deleteProject = deleteProject;
        window.handleImageUpload = handleImageUpload;
        window.removeImage = removeImage;
        window.closeModal = closeModal;
        window.saveStudioSettings = saveStudioSettings;
        window.saveAllChanges = saveAllChanges;
        window.downloadJSONBackup = downloadJSONBackup;
        window.importJSONBackup = importJSONBackup;
        window.setProjectCategoryFilter = setProjectCategoryFilter;
        window.setInquiryFilter = setInquiryFilter;
        window.setInquiryStatus = setInquiryStatus;
        window.toggleInquiryStatus = toggleInquiryStatus;
        window.deleteInquiry = deleteInquiry;
        window.clearAllInquiries = clearAllInquiries;
        window.exportInquiriesCSV = exportInquiriesCSV;
        window.setApplicationFilter = setApplicationFilter;
        window.setApplicationStatus = setApplicationStatus;
        window.deleteApplication = deleteApplication;
        window.clearArchivedApplications = clearArchivedApplications;
        window.exportApplicationsCSV = exportApplicationsCSV;

        // Appointments & Modals Exports
        window.openModal = openModal;
        window.openAppointmentModal = openAppointmentModal;
        window.editAppointmentById = editAppointmentById;
        window.saveAppointment = saveAppointment;
        window.deleteAppointment = deleteAppointment;
        window.setAppointmentStatus = setAppointmentStatus;
        window.setAppointmentFilter = setAppointmentFilter;
        window.exportAppointmentsCSV = exportAppointmentsCSV;
        window.renderAppointments = renderAppointments;
        window.renderRecentAppointments = renderRecentAppointments;
        window.toggleAdminTheme = toggleAdminTheme;
        window.updateAdminThemeUI = updateAdminThemeUI;
        window.initAdminConsole = initAdminConsole;

        // Render & State Sync Exports
        window.renderProjects = renderProjects;
        window.renderTestimonials = renderTestimonials;
        window.renderInquiries = renderInquiries;
        window.renderApplications = renderApplications;
        window.renderRecentProjects = renderRecentProjects;
        window.renderRecentInquiries = renderRecentInquiries;
        window.renderRecentApplications = renderRecentApplications;
        window.updateStats = updateStats;
        window.refreshAllUI = refreshAllUI;
        window.showToast = showToast;

        function bindAdminDelegation() {
            if (window.__adminDelegatedBound) return;
            window.__adminDelegatedBound = true;

            document.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-admin-action]');
                if (!btn) return;
                const action = btn.getAttribute('data-admin-action');
                const id = btn.getAttribute('data-id');
                if (action === 'showSection' && id) showSection(id);
                else if (action === 'openAppointmentModal') openAppointmentModal();
                else if (action === 'editProjectById' && id) editProjectById(id);
                else if (action === 'deleteProject' && id) deleteProject(id);
                else if (action === 'editTestimonialById' && id) editTestimonialById(id);
                else if (action === 'deleteTestimonial' && id) deleteTestimonial(id);
                else if (action === 'editAppointmentById' && id) editAppointmentById(id);
                else if (action === 'deleteAppointment' && id) deleteAppointment(id);
                else if (action === 'deleteInquiry' && id) deleteInquiry(id);
                else if (action === 'deleteApplication' && id) deleteApplication(id);
            });

            document.addEventListener('change', (e) => {
                const sel = e.target.closest('[data-admin-change]');
                if (!sel) return;
                const action = sel.getAttribute('data-admin-change');
                const id = sel.getAttribute('data-id');
                if (action === 'setAppointmentStatus' && id) setAppointmentStatus(id, sel.value);
                else if (action === 'setInquiryStatus' && id) setInquiryStatus(id, sel.value);
                else if (action === 'setApplicationStatus' && id) setApplicationStatus(id, sel.value);
            });
        }

        // ─── INITIALIZATION ON BOOT ───
        function initAdminConsole() {
            bindAdminDelegation();
            loadFromLocalStorage();
            updateAdminThemeUI(document.documentElement.getAttribute('data-theme') || 'light');
            try {
                if (window.location.search.includes('local=true') || localStorage.getItem('appvertex_admin_session') === 'active') {
                    handleLocalMode(true);
                } else {
                    refreshAllUI();
                }

                const urlParams = new URLSearchParams(window.location.search);
                const targetSec = urlParams.get('section') || (window.location.hash ? window.location.hash.replace('#', '') : '');
                if (targetSec && typeof window.showSection === 'function') {
                    setTimeout(() => window.showSection(targetSec), 50);
                }
            } catch(e) {
                console.warn("Init admin error:", e);
                refreshAllUI();
            }
        }
        window.initAdminConsole = initAdminConsole;
        initAdminConsole();
    