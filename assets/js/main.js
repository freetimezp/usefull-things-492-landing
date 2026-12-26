/*===============================================
    BORDERLANDS — CHAOS SLIDER
    GSAP + SWIPER
================================================*/

(() => {
    "use strict";

    /*===============================================
        CONFIGURATION
    ===============================================*/

    const CONFIG = {
        autoplayDelay: 4500,
        transitionSpeed: 1000,
        totalSlides: 4,
        enableParallax: true,
        enableAutoplay: true,
    };

    const SELECTORS = {
        preloader: "#preloader",
        progress: ".preloader-progress",
        percentage: ".preloader-number",

        header: "#header",
        menu: "#nav-menu",
        toggle: "#nav-toggle",
        close: "#nav-close",

        swiper: ".hero-swiper",
        slide: ".hero-slide",

        previous: ".slider-prev",
        next: ".slider-next",

        current: ".pagination-current",
        progress: ".pagination-progress",

        cart: ".cart-count",
        productButton: ".product-button",
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    /*===============================================
        DOM ELEMENTS
    ===============================================*/

    const $ = (selector, parent = document) => parent.querySelector(selector);

    const $$ = (selector, parent = document) => [
        ...parent.querySelectorAll(selector),
    ];

    const elements = {
        preloader: $(SELECTORS.preloader),
        preloaderProgress: $(SELECTORS.progress),
        preloaderNumber: $(SELECTORS.percentage),

        header: $(SELECTORS.header),
        menu: $(SELECTORS.menu),
        toggle: $(SELECTORS.toggle),
        close: $(SELECTORS.close),

        swiper: $(SELECTORS.swiper),

        previous: $(SELECTORS.previous),
        next: $(SELECTORS.next),

        current: $(SELECTORS.current),
        progress: $(SELECTORS.progress),

        cart: $(SELECTORS.cart),

        productButtons: $$(SELECTORS.productButton),
        navLinks: $$(".nav-link"),
    };

    /*===============================================
        STATE
    ===============================================*/

    const state = {
        swiper: null,
        animation: null,
        activeSlide: null,
        cartCount: 0,
        menuOpen: false,
        pointerX: 0,
        pointerY: 0,
    };

    /*===============================================
        HELPERS
    ===============================================*/

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    const formatNumber = (number) => String(number).padStart(2, "0");

    const isGSAPAvailable = () => typeof gsap !== "undefined";

    /*===============================================
        PRELOADER
    ===============================================*/

    const initPreloader = () => {
        const preloader = elements.preloader;

        if (!preloader || !isGSAPAvailable()) {
            preloader?.remove();
            initSwiper();
            return;
        }

        const counter = { value: 0 };

        const progressTimeline = gsap.timeline({
            onComplete: () => {
                hidePreloader();
            },
        });

        progressTimeline.to(counter, {
            value: 100,
            duration: prefersReducedMotion ? 0.1 : 1.5,
            ease: "power2.inOut",

            onUpdate: () => {
                const percentage = Math.floor(counter.value);

                if (elements.preloaderNumber) {
                    elements.preloaderNumber.textContent = `${formatNumber(percentage)}%`;
                }

                if (elements.preloaderProgress) {
                    gsap.set(elements.preloaderProgress, {
                        width: `${percentage}%`,
                    });
                }
            },
        });
    };

    const hidePreloader = () => {
        if (!elements.preloader) return;

        gsap.to(elements.preloader, {
            yPercent: -100,
            duration: prefersReducedMotion ? 0.1 : 0.8,
            ease: "power4.inOut",

            onComplete: () => {
                elements.preloader.remove();

                document.body.classList.add("is-loaded");

                initSwiper();
                animateHeader();
            },
        });
    };

    /*===============================================
        SLIDE ELEMENTS
    ===============================================*/

    const getSlideElements = (slide) => {
        return {
            slide,

            content: $(".slide-content", slide),
            eyebrow: $(".slide-eyebrow", slide),
            title: $(".slide-title", slide),
            description: $(".slide-description", slide),
            meta: $(".slide-product-meta", slide),
            bottom: $(".slide-bottom", slide),

            visual: $(".slide-visual", slide),
            image: $(".product-image", slide),
            circle: $(".visual-circle", slide),
            shadow: $(".product-shadow", slide),
            label: $(".visual-label", slide),
            burst: $(".product-burst", slide),
            tag: $(".product-tag", slide),

            backgroundWord: $(".background-word", slide),
            backgroundNumber: $(".background-number", slide),
        };
    };

    /*===============================================
        TEXT SPLITTING
    ===============================================*/

    const splitText = (element) => {
        if (!element) return [];

        const originalHTML = element.innerHTML;

        const words = element.querySelectorAll("span");

        if (words.length === 0) {
            return [element];
        }

        const characters = [];

        words.forEach((word) => {
            const originalContent = word.innerHTML;

            const text = word.textContent;

            word.innerHTML = "";

            [...text].forEach((character) => {
                const span = document.createElement("span");

                span.className = "title-character";

                span.textContent = character === " " ? "\u00A0" : character;

                span.style.display = "inline-block";

                word.appendChild(span);

                characters.push(span);
            });

            // Preserve emphasized title styling.
            if (originalContent.includes("<em>")) {
                const em = word.querySelector("em");

                if (em) {
                    em.style.display = "inline-block";
                }
            }
        });

        return characters;
    };

    /*===============================================
        RESET SLIDE
    ===============================================*/

    const resetSlide = (slide) => {
        if (!slide || !isGSAPAvailable()) return;

        const item = getSlideElements(slide);

        gsap.killTweensOf([
            item.eyebrow,
            item.description,
            item.meta,
            item.bottom,
            item.image,
            item.circle,
            item.shadow,
            item.label,
            item.burst,
            item.tag,
            item.backgroundWord,
            item.backgroundNumber,
        ]);

        const titleCharacters = $$(".title-character", slide);

        if (titleCharacters.length) {
            gsap.set(titleCharacters, {
                clearProps: "all",
            });
        }

        gsap.set(
            [
                item.eyebrow,
                item.description,
                item.meta,
                item.bottom,
                item.label,
                item.tag,
                item.burst,
            ],
            {
                clearProps: "all",
            },
        );
    };

    /*===============================================
        SLIDE ANIMATION
    ===============================================*/

    const animateSlide = (slide) => {
        if (!slide || !isGSAPAvailable()) return;

        if (prefersReducedMotion) {
            resetSlide(slide);
            return;
        }

        if (state.animation) {
            state.animation.kill();
        }

        const item = getSlideElements(slide);

        state.activeSlide = slide;

        resetSlide(slide);

        // Split title into individual characters.
        const titleCharacters = splitText(item.title);

        // Initial states.
        gsap.set(titleCharacters, {
            yPercent: 120,
            rotation: 8,
            opacity: 0,
        });

        gsap.set(item.eyebrow, {
            x: -40,
            opacity: 0,
        });

        gsap.set(item.description, {
            y: 30,
            opacity: 0,
        });

        gsap.set(item.meta, {
            y: 20,
            opacity: 0,
        });

        gsap.set(item.bottom, {
            y: 40,
            opacity: 0,
        });

        gsap.set(item.image, {
            scale: 0.55,
            rotation: -18,
            y: 120,
            opacity: 0,
        });

        gsap.set(item.circle, {
            scale: 0.4,
            rotation: -90,
            opacity: 0,
        });

        gsap.set(item.shadow, {
            scaleX: 0,
            opacity: 0,
        });

        gsap.set(item.burst, {
            scale: 0,
            rotation: -70,
            opacity: 0,
        });

        gsap.set(item.tag, {
            scale: 0,
            rotation: 25,
            opacity: 0,
        });

        gsap.set(item.label, {
            x: 50,
            rotation: 20,
            opacity: 0,
        });

        gsap.set(item.backgroundWord, {
            x: 150,
            opacity: 0,
        });

        gsap.set(item.backgroundNumber, {
            y: 100,
            opacity: 0,
        });

        // Main timeline.
        const timeline = gsap.timeline({
            defaults: {
                ease: "power4.out",
            },
        });

        state.animation = timeline;

        // Background typography.
        timeline.to(
            item.backgroundWord,
            {
                x: 0,
                opacity: 1,
                duration: 1.3,
            },
            0,
        );

        timeline.to(
            item.backgroundNumber,
            {
                y: 0,
                opacity: 1,
                duration: 1.1,
            },
            0,
        );

        // Product circular background.
        timeline.to(
            item.circle,
            {
                scale: 1,
                rotation: 0,
                opacity: 1,
                duration: 1.3,
                ease: "elastic.out(1, 0.65)",
            },
            0.1,
        );

        // Eyebrow.
        timeline.to(
            item.eyebrow,
            {
                x: 0,
                opacity: 1,
                duration: 0.7,
            },
            0.2,
        );

        // Product entrance.
        timeline.to(
            item.image,
            {
                scale: 1,
                rotation: 0,
                y: 0,
                opacity: 1,
                duration: 1.4,
                ease: "elastic.out(1, 0.55)",
            },
            0.25,
        );

        // Title character animation.
        timeline.to(
            titleCharacters,
            {
                yPercent: 0,
                rotation: 0,
                opacity: 1,
                duration: 0.9,
                stagger: 0.025,
                ease: "back.out(1.7)",
            },
            0.45,
        );

        // Product shadow.
        timeline.to(
            item.shadow,
            {
                scaleX: 1,
                opacity: 1,
                duration: 0.8,
            },
            0.8,
        );

        // Product explosion.
        timeline.to(
            item.burst,
            {
                scale: 1,
                rotation: -12,
                opacity: 1,
                duration: 0.7,
                ease: "back.out(3)",
            },
            0.8,
        );

        // Product labels.
        timeline.to(
            item.label,
            {
                x: 0,
                rotation: 8,
                opacity: 1,
                duration: 0.7,
            },
            0.9,
        );

        timeline.to(
            item.tag,
            {
                scale: 1,
                rotation: 7,
                opacity: 1,
                duration: 0.7,
                ease: "elastic.out(1, 0.4)",
            },
            1,
        );

        // Description.
        timeline.to(
            item.description,
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
            },
            0.95,
        );

        // Product metadata.
        timeline.to(
            item.meta,
            {
                y: 0,
                opacity: 1,
                duration: 0.7,
            },
            1.05,
        );

        // Price and button.
        timeline.to(
            item.bottom,
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: "back.out(1.5)",
            },
            1.15,
        );

        // Small continuous product movement.
        timeline.add(() => {
            if (state.activeSlide !== slide) return;

            gsap.to(item.image, {
                y: -10,
                rotation: 2,
                duration: 2.2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });
        }, 1.8);

        // Comic burst pulse.
        timeline.add(() => {
            if (state.activeSlide !== slide) return;

            gsap.to(item.burst, {
                scale: 1.08,
                duration: 0.6,
                repeat: 3,
                yoyo: true,
                ease: "power1.inOut",
            });
        }, 2);
    };

    /*===============================================
        SLIDER PAGINATION
    ===============================================*/

    const updatePagination = (swiper) => {
        const current = elements.current;
        const progress = elements.progress;

        const currentIndex = swiper.realIndex + 1;

        if (current) {
            current.textContent = formatNumber(currentIndex);
        }

        if (progress) {
            gsap.killTweensOf(progress);

            gsap.set(progress, {
                width: `${(currentIndex / CONFIG.totalSlides) * 100}%`,
            });
        }
    };

    /*===============================================
        AUTOPLAY PROGRESS
    ===============================================*/

    const animateProgress = () => {
        const progress = elements.progress;

        if (!progress || !isGSAPAvailable()) return;

        gsap.killTweensOf(progress);

        gsap.fromTo(
            progress,
            {
                width: "0%",
            },
            {
                width: "100%",
                duration: CONFIG.autoplayDelay / 1000,
                ease: "none",
            },
        );
    };

    /*===============================================
        SWIPER INITIALIZATION
    ===============================================*/

    const initSwiper = () => {
        if (!elements.swiper) return;

        if (typeof Swiper === "undefined") {
            console.error("Swiper library is not available.");
            return;
        }

        state.swiper = new Swiper(elements.swiper, {
            loop: true,
            speed: prefersReducedMotion ? 0 : CONFIG.transitionSpeed,

            effect: "fade",

            fadeEffect: {
                crossFade: true,
            },

            grabCursor: true,

            allowTouchMove: true,

            watchSlidesProgress: true,

            keyboard: {
                enabled: true,
                onlyInViewport: true,
            },

            autoplay:
                CONFIG.enableAutoplay && !prefersReducedMotion
                    ? {
                          delay: CONFIG.autoplayDelay,
                          disableOnInteraction: false,
                          pauseOnMouseEnter: true,
                      }
                    : false,

            navigation: {
                prevEl: SELECTORS.previous,
                nextEl: SELECTORS.next,
            },

            on: {
                init(swiper) {
                    updatePagination(swiper);

                    animateSlide(swiper.slides[swiper.activeIndex]);

                    animateProgress();
                },

                slideChangeTransitionStart(swiper) {
                    const activeSlide = swiper.slides[swiper.activeIndex];

                    animateSlide(activeSlide);

                    updatePagination(swiper);

                    animateProgress();
                },

                touchStart() {
                    if (state.animation) {
                        state.animation.timeScale(1.5);
                    }
                },

                touchEnd() {
                    if (state.animation) {
                        state.animation.timeScale(1);
                    }
                },
            },
        });
    };

    /*===============================================
        HEADER ANIMATION
    ===============================================*/

    const animateHeader = () => {
        if (!isGSAPAvailable() || prefersReducedMotion) return;

        const header = elements.header;

        if (!header) return;

        gsap.fromTo(
            header,
            {
                y: -60,
                opacity: 0,
            },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: "power4.out",
            },
        );
    };

    /*===============================================
        MOBILE NAVIGATION
    ===============================================*/

    const openMenu = () => {
        if (!elements.menu || state.menuOpen) return;

        state.menuOpen = true;

        elements.menu.classList.add("show-menu");

        elements.toggle?.setAttribute("aria-expanded", "true");

        document.body.style.overflow = "hidden";

        elements.close?.focus();
    };

    const closeMenu = () => {
        if (!elements.menu || !state.menuOpen) return;

        state.menuOpen = false;

        elements.menu.classList.remove("show-menu");

        elements.toggle?.setAttribute("aria-expanded", "false");

        document.body.style.overflow = "";

        elements.toggle?.focus();
    };

    const initNavigation = () => {
        elements.toggle?.addEventListener("click", openMenu);

        elements.close?.addEventListener("click", closeMenu);

        elements.navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                closeMenu();

                elements.navLinks.forEach((item) => {
                    item.classList.remove("active-link");
                });

                link.classList.add("active-link");
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 700) {
                closeMenu();
            }
        });
    };

    /*===============================================
        PRODUCT PARALLAX
    ===============================================*/

    const initProductParallax = () => {
        if (!CONFIG.enableParallax || prefersReducedMotion) return;

        if (!isGSAPAvailable()) return;

        const visuals = $$(".slide-visual");

        visuals.forEach((visual) => {
            const image = $(".product-image", visual);
            const circle = $(".visual-circle", visual);

            if (!image) return;

            visual.addEventListener("pointermove", (event) => {
                if (event.pointerType !== "mouse") return;

                const rect = visual.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width - 0.5;

                const y = (event.clientY - rect.top) / rect.height - 0.5;

                const rotateY = clamp(x * 12, -6, 6);
                const rotateX = clamp(y * -12, -6, 6);

                gsap.to(image, {
                    rotationY: rotateY,
                    rotationX: rotateX,
                    duration: 0.6,
                    ease: "power2.out",
                    overwrite: "auto",
                });

                if (circle) {
                    gsap.to(circle, {
                        x: x * -15,
                        y: y * -15,
                        duration: 0.8,
                        ease: "power2.out",
                        overwrite: "auto",
                    });
                }
            });

            visual.addEventListener("pointerleave", () => {
                gsap.to(image, {
                    rotationX: 0,
                    rotationY: 0,
                    duration: 0.8,
                    ease: "elastic.out(1, 0.5)",
                });

                if (circle) {
                    gsap.to(circle, {
                        x: 0,
                        y: 0,
                        duration: 0.8,
                        ease: "power2.out",
                    });
                }
            });
        });
    };

    /*===============================================
        SHOPPING CART
    ===============================================*/

    const initCart = () => {
        elements.productButtons.forEach((button) => {
            button.addEventListener("click", () => {
                state.cartCount++;

                if (elements.cart) {
                    elements.cart.textContent = state.cartCount;
                }

                if (isGSAPAvailable() && !prefersReducedMotion) {
                    const cart = elements.cart;

                    if (cart) {
                        gsap.fromTo(
                            cart,
                            {
                                scale: 1.5,
                                rotation: -15,
                            },
                            {
                                scale: 1,
                                rotation: 0,
                                duration: 0.5,
                                ease: "elastic.out(1, 0.4)",
                            },
                        );
                    }
                }

                const productId = button.dataset.product;

                console.log(
                    `Product ${productId} added to cart. Total: ${state.cartCount}`,
                );

                button.classList.add("is-added");

                const buttonText = $("span", button);

                if (buttonText) {
                    const originalText = "GRAB YOUR GEAR";

                    buttonText.textContent = "ADDED TO LOOT!";

                    setTimeout(() => {
                        buttonText.textContent = originalText;

                        button.classList.remove("is-added");
                    }, 1300);
                }
            });
        });
    };

    /*===============================================
        SCROLL EFFECTS 
    ===============================================*/
    // we dont use this , but maybe you need it scroll-header

    const initScrollEffects = () => {
        const handleScroll = () => {
            const scrollY = window.scrollY;

            elements.header?.classList.toggle("scroll-header", scrollY > 50);
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        handleScroll();
    };

    /*===============================================
        PAGE INITIALIZATION
    ===============================================*/

    const init = () => {
        initNavigation();

        initProductParallax();

        initCart();

        initScrollEffects();

        if (document.readyState === "complete") {
            initPreloader();
        } else {
            window.addEventListener("load", initPreloader, {
                once: true,
            });
        }
    };

    /*===============================================
        START APPLICATION
    ===============================================*/

    init();
})();
