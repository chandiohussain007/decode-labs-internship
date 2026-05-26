document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       Sticky Navigation Scroll Effect
       ========================================================================== */
    const navbar = document.getElementById('main-nav');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    /* ==========================================================================
       Mobile Navigation Menu
       ========================================================================== */
    const navMenuToggle = document.getElementById('nav-menu-toggle');
    const navLinksList = document.getElementById('nav-links-list');
    const navLinks = document.querySelectorAll('.nav-item');
    
    if (navMenuToggle && navLinksList) {
        navMenuToggle.addEventListener('click', () => {
            navLinksList.classList.toggle('active');
            navMenuToggle.classList.toggle('open');
            
            const isExpanded = navLinksList.classList.contains('active');
            navMenuToggle.setAttribute('aria-expanded', isExpanded);
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navLinksList.classList.remove('active');
                navMenuToggle.classList.remove('open');
                navMenuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ==========================================================================
       Scroll Reveal Animation Setup
       ========================================================================== */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-reveal');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe initial static elements
    const staticToAnimate = document.querySelectorAll('.card-trait, .section-header, .specimen-column, .contact-card');
    staticToAnimate.forEach(section => {
        section.classList.add('reveal');
        revealObserver.observe(section);
    });

    /* ==========================================================================
       Dynamic Portfolio Retrieval & Rendering (SQLite Database API)
       ========================================================================== */
    const portfolioGrid = document.getElementById('portfolio-grid-items');
    const filterButtons = document.querySelectorAll('.filter-btn');
    let loadedProjects = [];

    const fetchProjects = async () => {
        try {
            const response = await fetch('/api/projects');
            if (!response.ok) {
                throw new Error('Failed to retrieve portfolio items');
            }
            loadedProjects = await response.json();
            renderProjects(loadedProjects);
        } catch (error) {
            console.error('Error fetching projects:', error);
            if (portfolioGrid) {
                portfolioGrid.innerHTML = `
                    <div class="loading-state" style="color: #E26D5C;">
                        <i class="fa-solid fa-triangle-exclamation"></i> Could not load projects from SQLite database. Please refresh.
                    </div>
                `;
            }
        }
    };

    const renderProjects = (projects) => {
        if (!portfolioGrid) return;
        
        portfolioGrid.innerHTML = '';
        
        if (projects.length === 0) {
            portfolioGrid.innerHTML = `
                <div class="loading-state">
                    <i class="fa-solid fa-folder-open"></i> No digital craft entries found in database.
                </div>
            `;
            return;
        }

        projects.forEach(project => {
            const projectCard = document.createElement('div');
            projectCard.className = 'portfolio-item reveal';
            projectCard.setAttribute('data-category', project.category);
            
            projectCard.innerHTML = `
                <div class="portfolio-image-wrapper">
                    <div class="portfolio-temp-image ${project.imgClass}">
                        <span class="image-label">${project.numLabel}</span>
                    </div>
                </div>
                <div class="portfolio-info">
                    <span class="item-category">${project.categoryLabel}</span>
                    <h4 class="item-title">${project.title}</h4>
                    <p class="item-desc">${project.description}</p>
                </div>
            `;
            
            portfolioGrid.appendChild(projectCard);
            revealObserver.observe(projectCard);
        });

        setupPortfolioFiltering();
    };

    const setupPortfolioFiltering = () => {
        const portfolioItems = document.querySelectorAll('.portfolio-item');
        
        filterButtons.forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', (e) => {
                const currentFilters = document.querySelectorAll('.filter-btn');
                currentFilters.forEach(button => button.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const filterValue = e.currentTarget.getAttribute('data-filter');
                
                portfolioItems.forEach(item => {
                    const itemCategory = item.getAttribute('data-category');
                    item.style.transition = 'opacity 0.3s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                    
                    if (filterValue === 'all' || itemCategory === filterValue) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    };

    fetchProjects();

    /* ==========================================================================
       Contact Form Submission to Database API
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const formError = document.getElementById('form-error');
    const formErrorText = document.getElementById('form-error-text');
    const btnRetryContact = document.getElementById('btn-retry-contact');
    
    if (contactForm && formSuccess && formError) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();
            
            const submitBtn = document.getElementById('btn-submit-contact');
            submitBtn.textContent = 'Storing in SQLite...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });

                const result = await response.json();

                if (response.ok) {
                    contactForm.style.transition = 'opacity 0.4s ease';
                    contactForm.style.opacity = '0';
                    setTimeout(() => {
                        contactForm.style.display = 'none';
                        formSuccess.style.display = 'block';
                        formSuccess.style.opacity = '0';
                        formSuccess.style.transition = 'opacity 0.4s ease';
                        setTimeout(() => {
                            formSuccess.style.opacity = '1';
                        }, 50);
                    }, 400);
                } else {
                    throw new Error(result.error || 'Database storage rejected payload');
                }

            } catch (error) {
                console.warn('Form storage failure:', error.message);
                formErrorText.textContent = error.message;
                
                contactForm.style.transition = 'opacity 0.4s ease';
                contactForm.style.opacity = '0';
                setTimeout(() => {
                    contactForm.style.display = 'none';
                    formError.style.display = 'block';
                    formError.style.opacity = '0';
                    formError.style.transition = 'opacity 0.4s ease';
                    setTimeout(() => {
                        formError.style.opacity = '1';
                    }, 50);
                }, 400);
            } finally {
                submitBtn.textContent = 'Send Message';
                submitBtn.disabled = false;
            }
        });

        if (btnRetryContact) {
            btnRetryContact.addEventListener('click', () => {
                formError.style.opacity = '0';
                setTimeout(() => {
                    formError.style.display = 'none';
                    contactForm.style.display = 'block';
                    contactForm.style.opacity = '0';
                    setTimeout(() => {
                        contactForm.style.opacity = '1';
                    }, 50);
                }, 400);
            });
        }
    }

});
