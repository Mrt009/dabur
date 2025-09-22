class PresentationApp {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 10;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.slideCounter = document.getElementById('slideCounter');
        this.isTransitioning = false;
        
        this.init();
    }
    
    init() {
        this.createProgressIndicator();
        this.showSlide(1);
        this.updateSlideDisplay();
        this.bindEvents();
        this.addAccessibilityFeatures();
        console.log('✅ Dabur Presentation initialized successfully');
    }
    
    createProgressIndicator() {
        const progressBar = document.createElement('div');
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 4px;
            background: linear-gradient(135deg, var(--dabur-emerald), var(--dabur-teal));
            transition: width 0.6s cubic-bezier(0.25, 0.8, 0.25, 1);
            z-index: 1001;
            width: ${(this.currentSlide / this.totalSlides) * 100}%;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        `;
        progressBar.id = 'presentation-progress';
        document.body.appendChild(progressBar);
    }
    
    bindEvents() {
        // Button events with explicit event handling
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Previous button clicked');
                this.previousSlide();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Next button clicked');
                this.nextSlide();
            });
        }
        
        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Touch/swipe events
        this.bindTouchEvents();
        
        // Fullscreen support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F11') {
                e.preventDefault();
                this.toggleFullscreen();
            }
        });
        
        // Prevent default scrolling
        document.addEventListener('keydown', (e) => {
            if (['ArrowLeft', 'ArrowRight', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
    
    handleKeyPress(e) {
        if (this.isTransitioning) return;
        
        switch(e.code) {
            case 'ArrowLeft':
            case 'Backspace':
                console.log('Keyboard: Previous slide');
                this.previousSlide();
                break;
            case 'ArrowRight':
            case 'Space':
            case 'ArrowDown':
                console.log('Keyboard: Next slide');
                this.nextSlide();
                break;
            case 'ArrowUp':
                console.log('Keyboard: Previous slide (up arrow)');
                this.previousSlide();
                break;
            case 'Home':
                this.goToSlide(1);
                break;
            case 'End':
                this.goToSlide(this.totalSlides);
                break;
            case 'Escape':
                this.goToSlide(1);
                break;
            case 'KeyR':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.goToSlide(1);
                }
                break;
        }
    }
    
    bindTouchEvents() {
        let startX = 0;
        let startY = 0;
        let startTime = 0;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const endTime = Date.now();
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            const timeDiff = endTime - startTime;
            
            // Only process quick swipes (less than 300ms) with significant movement
            if (timeDiff < 300 && (Math.abs(diffX) > 50 || Math.abs(diffY) > 50)) {
                if (Math.abs(diffX) > Math.abs(diffY)) {
                    // Horizontal swipe
                    if (diffX > 0) {
                        console.log('Touch: Next slide (swipe left)');
                        this.nextSlide(); // Swipe left - next slide
                    } else {
                        console.log('Touch: Previous slide (swipe right)');
                        this.previousSlide(); // Swipe right - previous slide
                    }
                } else {
                    // Vertical swipe
                    if (diffY > 0) {
                        console.log('Touch: Next slide (swipe up)');
                        this.nextSlide(); // Swipe up - next slide
                    } else {
                        console.log('Touch: Previous slide (swipe down)');
                        this.previousSlide(); // Swipe down - previous slide
                    }
                }
            }
            
            startX = 0;
            startY = 0;
        }, { passive: true });
    }
    
    nextSlide() {
        if (this.isTransitioning) {
            console.log('Navigation blocked: transition in progress');
            return;
        }
        
        if (this.currentSlide < this.totalSlides) {
            console.log(`Moving to next slide: ${this.currentSlide} -> ${this.currentSlide + 1}`);
            this.goToSlide(this.currentSlide + 1);
        } else {
            console.log('Already at last slide');
        }
    }
    
    previousSlide() {
        if (this.isTransitioning) {
            console.log('Navigation blocked: transition in progress');
            return;
        }
        
        if (this.currentSlide > 1) {
            console.log(`Moving to previous slide: ${this.currentSlide} -> ${this.currentSlide - 1}`);
            this.goToSlide(this.currentSlide - 1);
        } else {
            console.log('Already at first slide');
        }
    }
    
    goToSlide(slideNumber) {
        if (this.isTransitioning || slideNumber < 1 || slideNumber > this.totalSlides || slideNumber === this.currentSlide) {
            console.log(`Navigation rejected: transitioning=${this.isTransitioning}, slideNumber=${slideNumber}, current=${this.currentSlide}`);
            return;
        }
        
        console.log(`Navigating from slide ${this.currentSlide} to slide ${slideNumber}`);
        this.isTransitioning = true;
        
        // Hide current slide
        this.hideCurrentSlide();
        
        // Update current slide number BEFORE showing new slide
        const previousSlide = this.currentSlide;
        this.currentSlide = slideNumber;
        
        // Update display immediately
        this.updateSlideDisplay();
        
        // Show new slide with smooth transition
        setTimeout(() => {
            this.showSlide(slideNumber);
            
            // Re-enable transitions after animation completes
            setTimeout(() => {
                this.isTransitioning = false;
                console.log(`Successfully transitioned to slide ${slideNumber}`);
            }, 600);
        }, 150);
        
        // Announce slide change for accessibility
        this.announceSlideChange(slideNumber);
    }
    
    hideCurrentSlide() {
        const currentSlideEl = document.querySelector('.slide.active');
        if (currentSlideEl) {
            currentSlideEl.classList.remove('active');
        }
    }
    
    showSlide(slideNumber) {
        const targetSlide = document.getElementById(`slide-${slideNumber}`);
        if (targetSlide) {
            targetSlide.classList.add('active');
            
            // Trigger slide-specific animations
            setTimeout(() => {
                this.triggerSlideAnimations(targetSlide, slideNumber);
            }, 300);
        }
    }
    
    triggerSlideAnimations(slide, slideNumber) {
        // Reset all animations first
        this.resetAnimations(slide);
        
        // Slide-specific animations
        switch(slideNumber) {
            case 1:
                this.animateTitleSlide(slide);
                break;
            case 2:
                this.animateCompanyOverview(slide);
                break;
            case 3:
                this.animateFinancialDashboard(slide);
                break;
            case 4:
                this.animateObjectives(slide);
                break;
            case 5:
                this.animateWorkAreas(slide);
                break;
            case 6:
                this.animateMISDashboard(slide);
                break;
            case 7:
                this.animateBankingNetwork(slide);
                break;
            case 8:
                this.animateSAPIntegration(slide);
                break;
            case 9:
                this.animateSkillsMatrix(slide);
                break;
            case 10:
                this.animateConclusion(slide);
                break;
        }
        
        // General entrance animations
        this.animateSlideElements(slide);
    }
    
    resetAnimations(slide) {
        // Reset segment bars
        const segmentFills = slide.querySelectorAll('.segment-fill');
        segmentFills.forEach(fill => {
            fill.style.width = '0%';
        });
        
        // Reset progress bars
        const progressFills = slide.querySelectorAll('.progress-fill');
        progressFills.forEach(fill => {
            fill.style.width = '0%';
        });
        
        // Reset skill progress bars
        const skillProgress = slide.querySelectorAll('.skill-progress');
        skillProgress.forEach(skill => {
            skill.style.width = '0%';
        });
        
        // Reset achievement numbers
        const achievementNumbers = slide.querySelectorAll('.achievement-number');
        achievementNumbers.forEach(number => {
            if (number.dataset.target) {
                number.textContent = '0';
            }
        });
    }
    
    animateTitleSlide(slide) {
        const elements = [
            slide.querySelector('.dabur-branding'),
            slide.querySelector('.hero-title'),
            slide.querySelector('.hero-subtitle'),
            slide.querySelector('.presentation-meta'),
            slide.querySelector('.author-card')
        ];
        
        elements.forEach((el, index) => {
            if (el) {
                el.style.opacity = '0';
                el.style.transform = 'translateY(30px)';
                
                setTimeout(() => {
                    el.style.transition = 'all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)';
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, index * 200 + 300);
            }
        });
    }
    
    animateCompanyOverview(slide) {
        // Timeline animation
        const timelineItems = slide.querySelectorAll('.timeline-item');
        timelineItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
            }, index * 300 + 500);
        });
        
        // Segment bars animation
        setTimeout(() => {
            this.animateSegmentBars(slide);
        }, 1000);
    }
    
    animateFinancialDashboard(slide) {
        // Animate KPI cards with stagger
        const kpiCards = slide.querySelectorAll('.kpi-card');
        kpiCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px) scale(0.95)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
            }, index * 100 + 400);
        });
        
        // Animate progress bars
        setTimeout(() => {
            this.animateProgressBars(slide);
        }, 1200);
    }
    
    animateObjectives(slide) {
        const objectiveCards = slide.querySelectorAll('.objective-card');
        objectiveCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateX(-30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateX(0)';
            }, index * 150 + 300);
        });
    }
    
    animateWorkAreas(slide) {
        const workNodes = slide.querySelectorAll('.work-area-node');
        const connectors = slide.querySelectorAll('.flow-connector');
        
        workNodes.forEach((node, index) => {
            node.style.opacity = '0';
            node.style.transform = 'translateY(30px) scale(0.9)';
            
            setTimeout(() => {
                node.style.transition = 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
                node.style.opacity = '1';
                node.style.transform = 'translateY(0) scale(1)';
            }, index * 200 + 300);
        });
        
        // Animate connectors
        connectors.forEach((connector, index) => {
            connector.style.opacity = '0';
            
            setTimeout(() => {
                connector.style.transition = 'opacity 0.4s ease-out';
                connector.style.opacity = '1';
            }, index * 200 + 600);
        });
    }
    
    animateMISDashboard(slide) {
        // System cards first
        const systemCards = slide.querySelectorAll('.system-card, .total-claims-card');
        systemCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.5s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200 + 300);
        });
        
        // Achievement numbers with counting
        setTimeout(() => {
            this.animateAchievementNumbers(slide);
        }, 800);
    }
    
    animateBankingNetwork(slide) {
        const sections = slide.querySelectorAll('.payment-methods-section, .banking-partners-section, .operational-features');
        sections.forEach((section, index) => {
            section.style.opacity = '0';
            section.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                section.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
                section.style.opacity = '1';
                section.style.transform = 'translateY(0)';
            }, index * 250 + 400);
        });
    }
    
    animateSAPIntegration(slide) {
        // T-codes animation
        const tcodes = slide.querySelectorAll('.tcode-card');
        tcodes.forEach((tcode, index) => {
            tcode.style.opacity = '0';
            tcode.style.transform = 'rotateY(90deg)';
            
            setTimeout(() => {
                tcode.style.transition = 'all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
                tcode.style.opacity = '1';
                tcode.style.transform = 'rotateY(0deg)';
            }, index * 100 + 400);
        });
        
        // Process cards
        const processCards = slide.querySelectorAll('.process-card');
        processCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200 + 800);
        });
    }
    
    animateSkillsMatrix(slide) {
        // Skill cards first
        const skillCards = slide.querySelectorAll('.skill-card');
        skillCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200 + 300);
        });
        
        // Skill progress bars
        setTimeout(() => {
            this.animateSkillBars(slide);
        }, 1000);
    }
    
    animateConclusion(slide) {
        const insightCards = slide.querySelectorAll('.insight-card');
        insightCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px) scale(0.95)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
            }, index * 200 + 300);
        });
        
        // Summary stats
        const summaryStats = slide.querySelectorAll('.summary-stat');
        summaryStats.forEach((stat, index) => {
            stat.style.opacity = '0';
            stat.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                stat.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
                stat.style.opacity = '1';
                stat.style.transform = 'scale(1)';
            }, index * 150 + 800);
        });
    }
    
    animateSlideElements(slide) {
        const animatableElements = slide.querySelectorAll(
            '.stat-card, .kpi-card:not(.animated), .learning-outcomes, .improvements-section'
        );
        
        animatableElements.forEach((el, index) => {
            if (!el.style.opacity || el.style.opacity !== '1') { // Only animate if not already animated
                el.style.opacity = '0';
                el.style.transform = 'translateY(15px)';
                
                setTimeout(() => {
                    el.style.transition = 'all 0.4s ease-out';
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                    el.classList.add('animated');
                }, index * 100 + 200);
            }
        });
    }
    
    animateSegmentBars(slide) {
        const segmentFills = slide.querySelectorAll('.segment-fill');
        
        segmentFills.forEach((fill, index) => {
            const targetWidth = fill.dataset.width || fill.getAttribute('data-width');
            if (targetWidth) {
                fill.style.transition = 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
                
                setTimeout(() => {
                    fill.style.width = targetWidth;
                }, index * 200);
            }
        });
    }
    
    animateProgressBars(slide) {
        const progressFills = slide.querySelectorAll('.progress-fill');
        
        progressFills.forEach((fill, index) => {
            const targetProgress = fill.dataset.progress;
            if (targetProgress) {
                fill.style.transition = 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
                
                setTimeout(() => {
                    fill.style.width = `${targetProgress}%`;
                }, index * 100);
            }
        });
    }
    
    animateSkillBars(slide) {
        const skillProgress = slide.querySelectorAll('.skill-progress');
        
        skillProgress.forEach((skill, index) => {
            const targetLevel = skill.dataset.level;
            if (targetLevel) {
                setTimeout(() => {
                    skill.style.width = `${targetLevel}%`;
                }, index * 200);
            }
        });
    }
    
    animateAchievementNumbers(slide) {
        const achievementNumbers = slide.querySelectorAll('.achievement-number');
        
        achievementNumbers.forEach((numberEl, index) => {
            const targetValue = numberEl.dataset.target;
            if (targetValue) {
                setTimeout(() => {
                    this.animateNumberCount(numberEl, parseFloat(targetValue));
                }, index * 300);
            }
        });
    }
    
    animateNumberCount(element, targetValue) {
        let current = 0;
        const increment = targetValue / 30;
        const duration = 1500;
        const stepTime = duration / 30;
        
        const counter = setInterval(() => {
            current += increment;
            
            if (current >= targetValue) {
                current = targetValue;
                clearInterval(counter);
            }
            
            element.textContent = Math.round(current);
        }, stepTime);
    }
    
    updateSlideDisplay() {
        // Update slide counter
        if (this.slideCounter) {
            this.slideCounter.textContent = `${this.currentSlide} / ${this.totalSlides}`;
            console.log(`Slide counter updated to: ${this.currentSlide} / ${this.totalSlides}`);
        }
        
        // Update button states
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentSlide === 1;
            this.prevBtn.textContent = this.currentSlide === 1 ? '← Start' : '← Previous';
        }
        
        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentSlide === this.totalSlides;
            this.nextBtn.textContent = this.currentSlide === this.totalSlides ? 'Finish →' : 'Next →';
        }
        
        // Update progress bar
        const progressBar = document.getElementById('presentation-progress');
        if (progressBar) {
            const progressPercentage = (this.currentSlide / this.totalSlides) * 100;
            progressBar.style.width = `${progressPercentage}%`;
            console.log(`Progress bar updated to: ${progressPercentage}%`);
        }
    }
    
    addAccessibilityFeatures() {
        // Add ARIA labels
        const slideNav = document.querySelector('.slide-nav');
        if (slideNav) {
            slideNav.setAttribute('role', 'navigation');
            slideNav.setAttribute('aria-label', 'Slide navigation');
        }
        
        // Add live region for screen readers
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.cssText = 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;';
        liveRegion.id = 'slide-announcer';
        document.body.appendChild(liveRegion);
    }
    
    announceSlideChange(slideNumber) {
        const slideTitle = this.getSlideTitle(slideNumber);
        const liveRegion = document.getElementById('slide-announcer');
        if (liveRegion) {
            liveRegion.textContent = `Now showing slide ${slideNumber} of ${this.totalSlides}: ${slideTitle}`;
        }
    }
    
    getSlideTitle(slideNumber) {
        const slideTitles = [
            'Title Slide - A Study of General Accounting Functions at Dabur India Ltd',
            'Company Overview - Dabur India Limited',
            'Financial Performance Dashboard',
            'Training Objectives and Goals',
            'Major Work Areas and Responsibilities',
            'MIS and Claim Settlement Analytics',
            'Banking and Payment Operations Network',
            'SAP Integration and Technical Excellence',
            'Key Learnings and Skill Development Matrix',
            'Conclusion and Strategic Insights'
        ];
        
        return slideTitles[slideNumber - 1] || `Slide ${slideNumber}`;
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Error enabling fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    // Public methods
    getCurrentSlide() {
        return this.currentSlide;
    }
    
    getTotalSlides() {
        return this.totalSlides;
    }
    
    jumpToSlide(slideNumber) {
        this.goToSlide(slideNumber);
    }
}

// Presentation utilities and enhancements
class PresentationEnhancer {
    constructor(app) {
        this.app = app;
        this.initEnhancements();
    }
    
    initEnhancements() {
        this.addKeyboardShortcuts();
        this.addMouseWheelNavigation();
        this.addClickNavigation();
        this.enhanceCardInteractions();
        this.addPresentationTimer();
    }
    
    addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Number key navigation (1-9, 0 for slide 10)
            if (e.code >= 'Digit1' && e.code <= 'Digit9') {
                const slideNum = parseInt(e.code.replace('Digit', ''));
                if (slideNum <= this.app.totalSlides) {
                    this.app.jumpToSlide(slideNum);
                }
            } else if (e.code === 'Digit0') {
                this.app.jumpToSlide(10);
            }
        });
    }
    
    addMouseWheelNavigation() {
        let wheelTimeout;
        
        document.addEventListener('wheel', (e) => {
            e.preventDefault();
            
            // Debounce wheel events
            clearTimeout(wheelTimeout);
            wheelTimeout = setTimeout(() => {
                if (e.deltaY > 0) {
                    this.app.nextSlide();
                } else if (e.deltaY < 0) {
                    this.app.previousSlide();
                }
            }, 100);
        }, { passive: false });
    }
    
    addClickNavigation() {
        document.addEventListener('click', (e) => {
            // Don't trigger on button clicks or interactive elements
            if (e.target.closest('button, a, .nav-btn, .slide-nav')) {
                return;
            }
            
            const clickX = e.clientX;
            const screenWidth = window.innerWidth;
            
            // Click on right side = next slide, left side = previous slide
            if (clickX > screenWidth * 0.6) {
                this.app.nextSlide();
            } else if (clickX < screenWidth * 0.4) {
                this.app.previousSlide();
            }
        });
    }
    
    enhanceCardInteractions() {
        // Add subtle hover animations to interactive elements
        const interactiveElements = document.querySelectorAll(
            '.kpi-card, .stat-card, .objective-card, .work-area-node, ' +
            '.achievement-tile, .skill-card, .insight-card, .tcode-card, .process-card'
        );
        
        interactiveElements.forEach(element => {
            let hoverTimeout;
            
            element.addEventListener('mouseenter', () => {
                clearTimeout(hoverTimeout);
                if (element.style.transform && !element.style.transform.includes('scale(1.02)')) {
                    element.style.transform = element.style.transform + ' scale(1.02)';
                } else if (!element.style.transform) {
                    element.style.transform = 'scale(1.02)';
                }
                element.style.zIndex = '10';
            });
            
            element.addEventListener('mouseleave', () => {
                hoverTimeout = setTimeout(() => {
                    if (element.style.transform) {
                        element.style.transform = element.style.transform.replace(' scale(1.02)', '');
                    }
                    element.style.zIndex = '';
                }, 100);
            });
        });
    }
    
    addPresentationTimer() {
        const timerDisplay = document.createElement('div');
        timerDisplay.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 255, 255, 0.9);
            padding: 8px 16px;
            border-radius: 20px;
            font-family: var(--font-family-mono);
            font-size: 14px;
            font-weight: 600;
            color: var(--dabur-emerald);
            border: 1px solid var(--color-border);
            z-index: 1000;
            backdrop-filter: blur(10px);
            display: none;
        `;
        timerDisplay.id = 'presentation-timer';
        document.body.appendChild(timerDisplay);
        
        let startTime = Date.now();
        let timerInterval;
        
        // Toggle timer with 'T' key
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyT' && !e.ctrlKey && !e.metaKey) {
                const timer = document.getElementById('presentation-timer');
                if (timer.style.display === 'none') {
                    startTime = Date.now();
                    timer.style.display = 'block';
                    
                    timerInterval = setInterval(() => {
                        const elapsed = Date.now() - startTime;
                        const minutes = Math.floor(elapsed / 60000);
                        const seconds = Math.floor((elapsed % 60000) / 1000);
                        timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                    }, 1000);
                } else {
                    timer.style.display = 'none';
                    clearInterval(timerInterval);
                }
            }
        });
    }
}

// Initialize the presentation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Initialize main presentation app
        const app = new PresentationApp();
        
        // Add enhancements
        const enhancer = new PresentationEnhancer(app);
        
        // Make app globally accessible for debugging
        window.presentationApp = app;
        
        // Log initialization success
        console.log('🎉 Dabur India Ltd. Presentation System Ready');
        console.log('📋 Navigation Controls:');
        console.log('   • Arrow Keys: Navigate slides');
        console.log('   • Space Bar: Next slide');
        console.log('   • Number Keys (1-9, 0): Jump to specific slide');
        console.log('   • Mouse Wheel: Navigate slides');
        console.log('   • Click: Left side = Previous, Right side = Next');
        console.log('   • Touch/Swipe: Mobile navigation');
        console.log('🎯 Special Controls:');
        console.log('   • F11: Toggle fullscreen');
        console.log('   • T: Toggle presentation timer');
        console.log('   • Home/End: First/Last slide');
        console.log('   • Escape: Return to first slide');
        console.log('📊 Presentation Details:');
        console.log(`   • Total Slides: ${app.getTotalSlides()}`);
        console.log('   • Smooth transitions and animations enabled');
        console.log('   • Accessibility features active');
        
        // Error handling
        window.addEventListener('error', (e) => {
            console.error('Presentation Error:', e.error);
        });
        
        // Unhandled promise rejection handling
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled Promise Rejection:', e.reason);
        });
        
    } catch (error) {
        console.error('❌ Failed to initialize Dabur presentation:', error);
        
        // Fallback error display
        document.body.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100vh; 
                        font-family: Arial, sans-serif; text-align: center; color: #333;">
                <div>
                    <h1>⚠️ Presentation Loading Error</h1>
                    <p>Please refresh the page to try again.</p>
                    <button onclick="location.reload()" 
                            style="padding: 12px 24px; background: #2D5A27; color: white; 
                                   border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
                        Refresh Page
                    </button>
                </div>
            </div>
        `;
    }
});