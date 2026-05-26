/**
 * Task-4: Frontend & Backend Integration
 * Craft & Ground — Full-Stack JavaScript
 *
 * Connects HTML frontend to Express + SQLite REST API via fetch().
 * Endpoints consumed:
 *   GET    /api/projects       → Render portfolio grid
 *   POST   /api/projects       → Admin: Add new project
 *   DELETE /api/projects/:id   → Admin: Remove project card
 *   POST   /api/contact        → Contact form submission
 *   GET    /api/contact        → Admin: Messages inbox
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       State
       ========================================================================== */
    let loadedProjects = [];

    /* ==========================================================================
       Utility: Scroll Reveal (IntersectionObserver)
       ========================================================================== */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-reveal');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    const observeReveal = (el) => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    };

    document.querySelectorAll('.card-trait, .section-header, .contact-card, .admin-card, .philosophy-text, .philosophy-cards')
        .forEach(observeReveal);

    /* ==========================================================================
       Sticky Navigation
       ========================================================================== */
    const navbar = document.getElementById('main-nav');
    const handleScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    /* ==========================================================================
       Mobile Navigation Toggle
       ========================================================================== */
    const navMenuToggle = document.getElementById('nav-menu-toggle');
    const navLinksList  = document.getElementById('nav-links-list');

    if (navMenuToggle && navLinksList) {
        navMenuToggle.addEventListener('click', () => {
            const open = navLinksList.classList.toggle('active');
            navMenuToggle.classList.toggle('open', open);
            navMenuToggle.setAttribute('aria-expanded', open);
        });
        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', () => {
                navLinksList.classList.remove('active');
                navMenuToggle.classList.remove('open');
                navMenuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ==========================================================================
       API Health Check → Status Badge
       ========================================================================== */
    const statusDot  = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    const setApiStatus = (state) => {
        statusDot.className = `status-dot ${state}`;
        statusText.textContent = state === 'online' ? 'API Online'
                               : state === 'offline' ? 'API Offline'
                               : 'Connecting...';
    };

    const checkApiHealth = async () => {
        try {
            const res = await fetch('/api/projects', { method: 'GET' });
            setApiStatus(res.ok ? 'online' : 'offline');
        } catch {
            setApiStatus('offline');
        }
    };
    checkApiHealth();

    /* ==========================================================================
       GET /api/projects → Portfolio Grid
       ========================================================================== */
    const portfolioGrid      = document.getElementById('portfolio-grid-items');
    const fetchErrorBanner   = document.getElementById('fetch-error-banner');
    const fetchErrorMsg      = document.getElementById('fetch-error-msg');
    const statProjectsCount  = document.getElementById('stat-projects-count');

    const showPortfolioLoading = () => {
        portfolioGrid.innerHTML = `
            <div class="loading-state" id="portfolio-loading">
                <div class="spinner"></div>
                <span>Fetching from SQLite database...</span>
            </div>`;
        fetchErrorBanner.style.display = 'none';
    };

    const showPortfolioError = (msg) => {
        portfolioGrid.innerHTML = '';
        fetchErrorMsg.textContent = msg || 'Could not connect to the backend API.';
        fetchErrorBanner.style.display = 'flex';
        setApiStatus('offline');
    };

    const renderProjects = (projects) => {
        portfolioGrid.innerHTML = '';

        if (projects.length === 0) {
            portfolioGrid.innerHTML = `
                <div class="loading-state">
                    <i class="fa-solid fa-folder-open" style="font-size:2rem; color:var(--color-blue);"></i>
                    <span>No projects in the database yet. Add one via the Admin Panel!</span>
                </div>`;
            statProjectsCount.textContent = '0';
            return;
        }

        statProjectsCount.textContent = projects.length;

        projects.forEach(project => {
            const card = document.createElement('div');
            card.className = 'portfolio-item';
            card.setAttribute('data-category', project.category);
            card.setAttribute('data-id', project.id);
            card.innerHTML = `
                <div class="portfolio-image-wrapper">
                    <div class="portfolio-temp-image ${project.imgClass}">
                        <span class="image-label">${project.numLabel}</span>
                    </div>
                </div>
                <div class="portfolio-info">
                    <div class="portfolio-info-top">
                        <span class="item-category">${project.categoryLabel}</span>
                        <span class="item-id-badge">ID #${project.id}</span>
                    </div>
                    <h4 class="item-title">${project.title}</h4>
                    <p class="item-desc">${project.description}</p>
                </div>
                <div class="portfolio-actions">
                    <button class="btn-danger btn-delete-project" data-id="${project.id}" aria-label="Delete project ${project.id}">
                        <i class="fa-solid fa-trash-can"></i> Delete
                    </button>
                </div>`;

            portfolioGrid.appendChild(card);
            observeReveal(card);
        });

        attachDeleteListeners();
        setupPortfolioFiltering();
    };

    const fetchProjects = async () => {
        showPortfolioLoading();
        try {
            const res = await fetch('/api/projects');
            if (!res.ok) throw new Error(`Server error ${res.status}`);
            loadedProjects = await res.json();
            renderProjects(loadedProjects);
            setApiStatus('online');
            fetchErrorBanner.style.display = 'none';
        } catch (err) {
            console.error('[fetchProjects]', err.message);
            showPortfolioError(err.message);
        }
    };

    fetchProjects();

    // Retry button
    document.getElementById('btn-retry-fetch')?.addEventListener('click', fetchProjects);

    /* ==========================================================================
       Portfolio Filter (category)
       ========================================================================== */
    const setupPortfolioFiltering = () => {
        const filterBtns  = document.querySelectorAll('.filter-btn');
        const items       = document.querySelectorAll('.portfolio-item');

        filterBtns.forEach(btn => {
            // Clone to remove old listeners
            const fresh = btn.cloneNode(true);
            btn.parentNode.replaceChild(fresh, btn);

            fresh.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');

                const filter = e.currentTarget.getAttribute('data-filter');
                items.forEach(item => {
                    const match = filter === 'all' || item.getAttribute('data-category') === filter;
                    item.style.transition = 'opacity 0.3s ease, transform 0.35s ease';
                    if (match) {
                        item.style.display = 'block';
                        setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 30);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.96)';
                        setTimeout(() => { item.style.display = 'none'; }, 320);
                    }
                });
            });
        });
    };

    /* ==========================================================================
       DELETE /api/projects/:id → Remove card
       ========================================================================== */
    const attachDeleteListeners = () => {
        document.querySelectorAll('.btn-delete-project').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id   = e.currentTarget.getAttribute('data-id');
                const card = portfolioGrid.querySelector(`.portfolio-item[data-id="${id}"]`);

                btn.disabled = true;
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Deleting...';

                try {
                    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
                    if (!res.ok) {
                        const body = await res.json();
                        throw new Error(body.error || `Failed to delete project ${id}`);
                    }

                    // Animate card out then re-fetch
                    if (card) {
                        card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.92)';
                        setTimeout(() => {
                            card.remove();
                            // Update count
                            const remaining = document.querySelectorAll('.portfolio-item').length;
                            statProjectsCount.textContent = remaining;
                            if (remaining === 0) {
                                portfolioGrid.innerHTML = `
                                    <div class="loading-state">
                                        <i class="fa-solid fa-folder-open" style="font-size:2rem;color:var(--color-blue);"></i>
                                        <span>No projects yet. Add one via the Admin Panel!</span>
                                    </div>`;
                            }
                        }, 360);
                    }
                } catch (err) {
                    console.error('[deleteProject]', err.message);
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Delete';
                    alert(`Error: ${err.message}`);
                }
            });
        });
    };

    /* ==========================================================================
       POST /api/projects → Admin Add Project Form
       ========================================================================== */
    const addProjectForm     = document.getElementById('add-project-form');
    const addProjectResponse = document.getElementById('add-project-response');
    const btnAddProject      = document.getElementById('btn-add-project');

    const showAdminResponse = (msg, type) => {
        addProjectResponse.textContent = msg;
        addProjectResponse.className = `admin-response show ${type}`;
        setTimeout(() => { addProjectResponse.className = 'admin-response'; }, 4000);
    };

    if (addProjectForm) {
        addProjectForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const title       = document.getElementById('proj-title').value.trim();
            const category    = document.getElementById('proj-category').value;
            const description = document.getElementById('proj-description').value.trim();
            const imgClass    = document.getElementById('proj-imgclass').value;

            if (!title || !category || !description) {
                showAdminResponse('Please fill in all required fields.', 'error');
                return;
            }

            btnAddProject.disabled = true;
            btnAddProject.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

            try {
                const res = await fetch('/api/projects', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title, category, description, imgClass })
                });

                const data = await res.json();

                if (!res.ok) throw new Error(data.error || 'Server rejected the request.');

                showAdminResponse(`✓ Project #${data.id} added successfully!`, 'success');
                addProjectForm.reset();
                // Refresh the portfolio grid to show the new entry
                await fetchProjects();

            } catch (err) {
                console.error('[addProject]', err.message);
                showAdminResponse(err.message, 'error');
            } finally {
                btnAddProject.disabled = false;
                btnAddProject.innerHTML = '<i class="fa-solid fa-plus"></i> Add to Database';
            }
        });
    }

    /* ==========================================================================
       GET /api/contact → Messages Inbox
       ========================================================================== */
    const messagesList        = document.getElementById('messages-list');
    const messageCountBadge   = document.getElementById('message-count-badge');

    const formatDate = (iso) => {
        try {
            return new Date(iso).toLocaleString('en-GB', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch { return iso; }
    };

    const fetchMessages = async () => {
        messagesList.innerHTML = `
            <div class="loading-state-sm" id="messages-loading">
                <div class="spinner spinner-sm"></div>
                <span>Loading messages...</span>
            </div>`;

        try {
            const res = await fetch('/api/contact');
            if (!res.ok) throw new Error(`Server error ${res.status}`);
            const messages = await res.json();

            messageCountBadge.textContent = `${messages.length} message${messages.length !== 1 ? 's' : ''}`;

            if (messages.length === 0) {
                messagesList.innerHTML = `
                    <div class="no-messages">
                        <i class="fa-solid fa-inbox"></i>
                        No messages yet. Contact form submissions appear here.
                    </div>`;
                return;
            }

            messagesList.innerHTML = messages.map(msg => `
                <div class="message-item">
                    <div class="message-meta">
                        <div>
                            <span class="message-sender">${escapeHtml(msg.name)}</span>
                            <span class="message-email"> — ${escapeHtml(msg.email)}</span>
                        </div>
                        <span class="message-time">${formatDate(msg.submittedAt)}</span>
                    </div>
                    <p class="message-body">${escapeHtml(msg.message)}</p>
                </div>
            `).join('');

        } catch (err) {
            console.error('[fetchMessages]', err.message);
            messagesList.innerHTML = `
                <div class="no-messages">
                    <i class="fa-solid fa-triangle-exclamation" style="color:var(--color-error);"></i>
                    Failed to load messages: ${err.message}
                </div>`;
        }
    };

    fetchMessages();
    document.getElementById('btn-refresh-messages')?.addEventListener('click', fetchMessages);

    /* ==========================================================================
       POST /api/contact → Contact Form
       ========================================================================== */
    const contactForm     = document.getElementById('contact-form');
    const formSuccess     = document.getElementById('form-success');
    const formError       = document.getElementById('form-error');
    const formErrorText   = document.getElementById('form-error-text');
    const btnRetry        = document.getElementById('btn-retry-contact');
    const btnSendAnother  = document.getElementById('btn-send-another');

    const fadeOut = (el, cb) => {
        el.style.transition = 'opacity 0.35s ease';
        el.style.opacity = '0';
        setTimeout(() => { el.style.display = 'none'; if (cb) cb(); }, 370);
    };

    const fadeIn = (el) => {
        el.style.display = 'block';
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.35s ease';
        setTimeout(() => { el.style.opacity = '1'; }, 30);
    };

    const resetContactForm = () => {
        fadeOut(formError, () => {
            contactForm.style.display = 'block';
            contactForm.style.opacity = '0';
            setTimeout(() => { contactForm.style.opacity = '1'; }, 30);
        });
    };

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name    = document.getElementById('name').value.trim();
            const email   = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            const submitBtn = document.getElementById('btn-submit-contact');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving to SQLite...';

            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });

                const result = await res.json();

                if (!res.ok) throw new Error(result.error || 'Backend validation failed.');

                // Show success
                fadeOut(contactForm, () => fadeIn(formSuccess));
                contactForm.reset();

                // Refresh messages inbox to include the new submission
                setTimeout(fetchMessages, 600);

            } catch (err) {
                console.warn('[contactForm]', err.message);
                formErrorText.textContent = err.message;
                fadeOut(contactForm, () => fadeIn(formError));
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
            }
        });

        btnRetry?.addEventListener('click', resetContactForm);

        btnSendAnother?.addEventListener('click', () => {
            fadeOut(formSuccess, () => fadeIn(contactForm));
        });
    }

    /* ==========================================================================
       Utility: Escape HTML (prevent XSS from DB content)
       ========================================================================== */
    const escapeHtml = (str) => {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(String(str)));
        return div.innerHTML;
    };

});
