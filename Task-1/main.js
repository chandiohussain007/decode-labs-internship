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
    // Trigger once on load in case the page loads scrolled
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
            
            // Accessible states
            const isExpanded = navLinksList.classList.contains('active');
            navMenuToggle.setAttribute('aria-expanded', isExpanded);
        });

        // Close menu when clicking on any link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navLinksList.classList.remove('active');
                navMenuToggle.classList.remove('open');
                navMenuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ==========================================================================
       Scroll Reveal Animation (Intersection Observer)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-reveal');
                // Once it is revealed, we don't need to observe it anymore
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before element enters viewport
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Also apply reveal class to traits cards, section headers, and specimen elements for consistent premium animations
    const sectionsToAnimate = document.querySelectorAll('.card-trait, .section-header, .specimen-column, .contact-card');
    sectionsToAnimate.forEach(section => {
        section.classList.add('reveal');
        revealObserver.observe(section);
    });

    /* ==========================================================================
       Portfolio Grid Filter
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from other buttons
            filterButtons.forEach(button => button.classList.remove('active'));
            // Add active class to clicked button
            e.currentTarget.classList.add('active');
            
            const filterValue = e.currentTarget.getAttribute('data-filter');
            
            portfolioItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                // Add simple fade animation states for filter transition
                item.style.transition = 'opacity 0.3s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                
                if (filterValue === 'all' || itemCategory === filterValue) {
                    item.style.display = 'block';
                    // Trigger tiny reflow to allow transition to run
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300); // match fade transition
                }
            });
        });
    });

    /* ==========================================================================
       Contact Form Submission
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    
    if (contactForm && formSuccess) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get data to mimic backend submission
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            // Console log simulation (good for fullstack alignment later!)
            console.log('Sending message:', { name, email, message });
            
            // Simple transition loading state
            const submitBtn = document.getElementById('btn-submit-contact');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                // Fade out form
                contactForm.style.transition = 'opacity 0.4s ease';
                contactForm.style.opacity = '0';
                
                setTimeout(() => {
                    contactForm.style.display = 'none';
                    formSuccess.style.display = 'block';
                    formSuccess.style.opacity = '0';
                    formSuccess.style.transition = 'opacity 0.4s ease';
                    
                    // Fade in success message
                    setTimeout(() => {
                        formSuccess.style.opacity = '1';
                    }, 50);
                }, 400);
            }, 1200); // Mimic network request latency
        });
    }

});
