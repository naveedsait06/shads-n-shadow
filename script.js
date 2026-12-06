
/* =========================================================
   SHADS N SHADOW — COMPLETE WEBSITE JAVASCRIPT
   1. Hero Banner Slider
   2. Design Edit Product Image Sliders
   3. Pumpkin Sofa Scroll Animation
   4. Centre-Focused Video Carousel
   5. Footer Utilities
   ========================================================= */

(function () {
  "use strict";

  /* =======================================================
     SHARED INITIALIZATION
     ======================================================= */

  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, {
        once: true
      });
    } else {
      callback();
    }
  }

  /* =======================================================
     1. HERO BANNER SLIDER
     ======================================================= */

  function initHeroSlider() {
    const hero = document.getElementById("home");
    const track = document.getElementById("sliderTrack");
    const prev = document.getElementById("prevSlide");
    const next = document.getElementById("nextSlide");

    if (!track || !prev || !next) return;
    if (track.dataset.sliderReady === "true") return;

    const slides = Array.from(
      track.querySelectorAll(".hero-slide")
    );

    if (slides.length <= 1) return;

    track.dataset.sliderReady = "true";

    let currentSlide = 0;
    let autoPlay = null;
    let touchStartX = 0;

    const autoplayDelay = 6000;

    function showSlide(index) {
      currentSlide =
        (index + slides.length) % slides.length;

      track.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      slides.forEach((slide, i) => {
        slide.setAttribute(
          "aria-hidden",
          String(i !== currentSlide)
        );
      });
    }

    function stopAutoPlay() {
      if (autoPlay !== null) {
        window.clearInterval(autoPlay);
        autoPlay = null;
      }
    }

    function startAutoPlay() {
      stopAutoPlay();

      if (document.hidden) return;

      autoPlay = window.setInterval(function () {
        if (!hero || !hero.matches(":hover")) {
          showSlide(currentSlide + 1);
        }
      }, autoplayDelay);
    }

    next.addEventListener("click", function () {
      showSlide(currentSlide + 1);
      startAutoPlay();
    });

    prev.addEventListener("click", function () {
      showSlide(currentSlide - 1);
      startAutoPlay();
    });

    if (hero) {
      hero.addEventListener("mouseenter", stopAutoPlay);
      hero.addEventListener("mouseleave", startAutoPlay);
    }

    // Touch swipe support.
    track.addEventListener("touchstart", function (event) {
      if (event.changedTouches.length) {
        touchStartX = event.changedTouches[0].clientX;
      }
    }, { passive: true });

    track.addEventListener("touchend", function (event) {
      if (!event.changedTouches.length) return;

      const touchEndX = event.changedTouches[0].clientX;
      const distance = touchEndX - touchStartX;

      if (Math.abs(distance) > 50) {
        showSlide(
          distance < 0
            ? currentSlide + 1
            : currentSlide - 1
        );

        startAutoPlay();
      }
    }, { passive: true });

    // Stop autoplay when the visitor changes tabs.
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAutoPlay();
      } else {
        startAutoPlay();
      }
    });

    showSlide(0);
    startAutoPlay();
  }

  /* =======================================================
     2. DESIGN EDIT — PRODUCT IMAGE SLIDERS
     ======================================================= */

  function initProductSliders() {
    const cards = document.querySelectorAll(".product-card");

    cards.forEach(function (card) {
      if (card.dataset.productSliderReady === "true") return;

      const image = card.querySelector(".product-img");
      const prev = card.querySelector(".prev-img");
      const next = card.querySelector(".next-img");

      if (!image || !prev || !next) return;

      let imageList;

      try {
        imageList = JSON.parse(card.dataset.images || "[]");
      } catch (error) {
        console.warn(
          "Shads N Shadow: Invalid product image list.",
          error
        );
        return;
      }

      if (!Array.isArray(imageList)) return;

      imageList = imageList.filter(function (src) {
        return typeof src === "string" && src.trim() !== "";
      });

      const originalSrc = image.getAttribute("src");

      if (originalSrc && !imageList.includes(originalSrc)) {
        imageList.unshift(originalSrc);
      }

      if (imageList.length <= 1) return;

      card.dataset.productSliderReady = "true";

      let currentIndex = Math.max(
        0,
        imageList.indexOf(originalSrc)
      );

      let changeTimer = null;
      let requestId = 0;

      image.style.transition =
        image.style.transition || "opacity 160ms ease";

      function showProductImage(index) {
        currentIndex =
          (index + imageList.length) % imageList.length;

        const requestedSrc = imageList[currentIndex];
        const thisRequest = ++requestId;

        if (changeTimer !== null) {
          window.clearTimeout(changeTimer);
        }

        image.style.opacity = "0";

        changeTimer = window.setTimeout(function () {
          const preload = new Image();

          preload.onload = function () {
            if (thisRequest !== requestId) return;

            image.src = requestedSrc;
            image.style.opacity = "1";
          };

          preload.onerror = function () {
            if (thisRequest !== requestId) return;

            console.warn(
              "Product image could not be loaded:",
              requestedSrc
            );

            image.style.opacity = "1";
          };

          preload.src = requestedSrc;

          // Cached images may already be ready.
          if (preload.complete && preload.naturalWidth > 0) {
            preload.onload();
          }
        }, 160);
      }

      next.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        showProductImage(currentIndex + 1);
      });

      prev.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        showProductImage(currentIndex - 1);
      });
    });
  }

  /* =======================================================
     3. PUMPKIN SOFA — SCROLL ANIMATION
     Requires GSAP + ScrollTrigger
     ======================================================= */

  function initPumpkinShowcase() {
    const section = document.querySelector("#pumpkin-showcase");

    if (!section) return;

    if (
      typeof window.gsap === "undefined" ||
      typeof window.ScrollTrigger === "undefined"
    ) {
      console.warn(
        "Pumpkin Sofa: GSAP and ScrollTrigger must load first."
      );
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    const stage = section.querySelector(".pumpkin-stage");
    const intro = section.querySelector(".pumpkin-intro");
    const background = section.querySelector(".pumpkin-background");
    const backgroundImage = background
      ? background.querySelector("img")
      : null;

    const panels = gsap.utils.toArray(
      section.querySelectorAll(".pumpkin-panel")
    );

    if (!stage || !intro || !background || panels.length === 0) {
      console.warn(
        "Pumpkin Sofa: One or more required HTML elements are missing."
      );
      return;
    }

    if (section.dataset.pumpkinReady === "true") return;
    section.dataset.pumpkinReady = "true";

    gsap.registerPlugin(ScrollTrigger);

    // Remove only a previous version of this animation.
    ScrollTrigger.getAll().forEach(function (trigger) {
      if (trigger.vars.id === "pumpkin-showcase-trigger") {
        trigger.kill();
      }
    });

    // Respect reduced-motion preferences.
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      gsap.set([intro, background, panels], {
        clearProps: "all"
      });
      return;
    }

    gsap.set(intro, {
      y: 0,
      autoAlpha: 1
    });

    gsap.set(background, {
      y: 0,
      autoAlpha: 1
    });

    if (backgroundImage) {
      gsap.set(backgroundImage, {
        scale: 1,
        transformOrigin: "center center"
      });
    }

    gsap.set(panels, {
      yPercent: 115,
      autoAlpha: 1
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        id: "pumpkin-showcase-trigger",
        trigger: section,
        start: "top top",
        end: "+=180%",
        pin: stage,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    // Move the introduction upward.
    timeline.to(intro, {
      y: function () {
        return -window.innerHeight * 0.65;
      },
      autoAlpha: 0,
      ease: "none",
      duration: 0.8
    }, 0);

    // Gently zoom the background image.
    if (backgroundImage) {
      timeline.to(backgroundImage, {
        scale: 1.05,
        ease: "none",
        duration: 1.8
      }, 0);
    }

    // Reveal panels one after another.
    panels.forEach(function (panel, index) {
      timeline.to(panel, {
        yPercent: 0,
        ease: "power2.out",
        duration: 0.65
      }, 0.55 + index * 0.17);
    });

    // Recalculate the pinned section when images load.
    section.querySelectorAll("img").forEach(function (image) {
      if (!image.complete) {
        image.addEventListener("load", function () {
          ScrollTrigger.refresh();
        }, { once: true });
      }
    });

    ScrollTrigger.refresh();
  }

  /* =======================================================
     4. ACTIVE-CENTRE VIDEO CAROUSEL
     ======================================================= */

  function initVideoCarousel() {
    const section = document.querySelector("#tiktok-inspiration");

    if (!section) return;
    if (section.dataset.ttiReady === "true") return;

    const viewport = section.querySelector(".tti-viewport");
    const track = section.querySelector(".tti-track");
    const prev = section.querySelector(".tti-prev");
    const next = section.querySelector(".tti-next");
    const counter = section.querySelector(".tti-counter");

    if (!viewport || !track) return;

    const slides = Array.from(
      track.querySelectorAll(".tti-slide")
    );

    if (!slides.length) return;

    section.dataset.ttiReady = "true";

    let activeIndex = Math.min(2, slides.length - 1);
    let resizeTimer = null;
    let resizeObserver = null;

    function pauseVideo(video) {
      if (!video) return;

      video.pause();

      try {
        video.currentTime = 0;
      } catch (error) {
        // Some video sources do not allow seeking immediately.
      }
    }

    function centreSlide(index, animate) {
      activeIndex =
        (index + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        const video = slide.querySelector("video");
        const isActive = i === activeIndex;

        slide.classList.toggle("tti-active", isActive);
        slide.classList.remove("tti-paused");

        if (!video) return;

        if (isActive) {
          video.muted = true;
          video.playsInline = true;

          const playPromise = video.play();

          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function () {
              slide.classList.add("tti-paused");
            });
          }
        } else {
          pauseVideo(video);
        }
      });

      if (counter) {
        counter.textContent =
          String(activeIndex + 1).padStart(2, "0") +
          " / " +
          String(slides.length).padStart(2, "0");
      }

      const slide = slides[activeIndex];

      // Measure positions after layout has been calculated.
      const target =
        slide.offsetLeft +
        slide.offsetWidth / 2 -
        viewport.clientWidth / 2;

      track.style.transition = animate === false
        ? "none"
        : "transform .7s cubic-bezier(.22,.75,.25,1)";

      track.style.transform =
        "translate3d(" + (-target) + "px, 0, 0)";
    }

    if (prev) {
      prev.addEventListener("click", function () {
        centreSlide(activeIndex - 1, true);
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        centreSlide(activeIndex + 1, true);
      });
    }

    slides.forEach(function (slide, index) {
      const playButton = slide.querySelector(".tti-play");
      const video = slide.querySelector("video");

      if (!playButton) return;

      playButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();

        if (index !== activeIndex) {
          centreSlide(index, true);
          return;
        }

        if (!video) return;

        if (video.paused) {
          video.muted = true;

          video.play().then(function () {
            slide.classList.remove("tti-paused");
          }).catch(function () {
            slide.classList.add("tti-paused");
          });
        } else {
          video.pause();
          slide.classList.add("tti-paused");
        }
      });
    });

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(function () {
        centreSlide(activeIndex, false);
      }, 150);
    });

    // Keep the carousel centred if its size changes.
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(function () {
        centreSlide(activeIndex, false);
      });

      resizeObserver.observe(viewport);
    }

    centreSlide(activeIndex, false);
  }

  /* =======================================================
     5. FOOTER UTILITIES
     ======================================================= */

  function initFooter() {
    const year = document.querySelector("#sns-footer-year");

    if (year) {
      year.textContent = new Date().getFullYear();
    }

    const form = document.querySelector("#sns-newsletter-form");
    const message = document.querySelector("#sns-newsletter-message");

    if (!form || !message) return;
    if (form.dataset.newsletterReady === "true") return;

    form.dataset.newsletterReady = "true";

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      message.textContent =
        "Thanks for your interest! Newsletter signup is coming soon.";
    });
  }

  /* =======================================================
     INITIALIZE ALL WEBSITE FEATURES
     ======================================================= */

  function initWebsite() {
    initHeroSlider();
    initProductSliders();
    initPumpkinShowcase();
    initVideoCarousel();
    initFooter();
  }

  onReady(initWebsite);

})();


/* =========================================================
   SHADS N SHADOW — WHATSAPP CONSULTATION FORM
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const enquiryForm = document.getElementById("sns-enquiry-form");

  if (!enquiryForm) return;

  enquiryForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Replace this with your business WhatsApp number.
    // Include the country code, without +, spaces, or dashes.
    const businessWhatsAppNumber = "918050242142";

    const customerName = document
      .getElementById("sns-customer-name").value.trim();

    const customerPhone = document
      .getElementById("sns-customer-phone").value.trim();

    const customerEmail = document
      .getElementById("sns-customer-email").value.trim();

    const product = document
      .getElementById("sns-product-interest").value;

    const location = document
      .getElementById("sns-installation-location").value.trim();

    const message = document
      .getElementById("sns-customer-message").value.trim();

    // Check that a business number has been configured.
    if (!/^\d{8,15}$/.test(businessWhatsAppNumber) ||
        businessWhatsAppNumber.includes("X")) {
      alert("Please add your business WhatsApp number in script.js first.");
      return;
    }

    // Build the consultation message.
    const whatsappMessage = [
      "Hello Shads N Shadow!",
      "",
      "I would like to request a consultation.",
      "",
      "Full Name: " + customerName,
      "Phone Number: " + customerPhone,
      "Email: " + (customerEmail || "Not provided"),
      "Product Interested In: " + product,
      "Installation Location: " + (location || "Not provided"),
      "Requirements: " + (message || "Not provided"),
      "",
      "Please contact me to discuss my requirements."
    ].join("\n");

    const whatsappURL =
      "https://wa.me/" +
      businessWhatsAppNumber +
      "?text=" +
      encodeURIComponent(whatsappMessage);

    // Open WhatsApp with the customer's message pre-filled.
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  });
});

/* ===== Premium Navigation Dropdown Interaction ===== */


document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
    const trigger = dropdown.querySelector(".nav-dropdown-trigger");
    if (!trigger) return;

    const openDropdown = () => {
        document.querySelectorAll(".nav-dropdown.is-open").forEach((item) => {
            if (item !== dropdown) {
                item.classList.remove("is-open");
                item.querySelector(".nav-dropdown-trigger")
                    ?.setAttribute("aria-expanded", "false");
            }
        });

        dropdown.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
    };

    const closeDropdown = () => {
        dropdown.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
    };

    dropdown.addEventListener("mouseenter", openDropdown);
    dropdown.addEventListener("mouseleave", closeDropdown);

    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        dropdown.classList.contains("is-open")
            ? closeDropdown()
            : openDropdown();
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
            dropdown.classList.remove("is-open");
            dropdown.querySelector(".nav-dropdown-trigger")
                ?.setAttribute("aria-expanded", "false");
        });
    }
});


// Close the dropdown when clicking elsewhere.
document.addEventListener("click", () => {
    document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
        dropdown.classList.remove("is-open");
        dropdown.querySelector(".nav-dropdown-trigger")
            ?.setAttribute("aria-expanded", "false");
    });
});

// Close the dropdown when Escape is pressed.
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
            dropdown.classList.remove("is-open");
            dropdown.querySelector(".nav-dropdown-trigger")
                ?.setAttribute("aria-expanded", "false");
        });
    }
});

console.log("Navigation JavaScript loaded");

console.log(
    "Dropdowns found:",
    document.querySelectorAll(".nav-dropdown").length
);


/* ==================================================
   SHADS N SHADOW — CINEMATIC ABOUT PAGE ANIMATIONS
   Scroll reveals • Image masks • Subtle parallax
   ================================================== */

(() => {
    function initLuxuryAboutAnimations() {
        const sections = document.querySelectorAll(
            '.lux-philosophy, .lux-craft, .lux-signature, .lux-closing'
        );

        if (!sections.length) return;

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        const revealElements = document.querySelectorAll(
            '.lux-reveal, .lux-image-reveal'
        );

        // Avoid hiding content when animation is unavailable.
        if (reduceMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach(element => {
                element.classList.remove('is-lux-hidden');
                element.classList.add('is-lux-visible');
            });
            return;
        }

        // Prepare staggered scroll reveals.
        revealElements.forEach((element, index) => {
            element.classList.add('is-lux-hidden');

            const parentSection = element.closest(
                '.lux-philosophy, .lux-craft, .lux-signature, .lux-closing'
            );

            if (parentSection) {
                const siblings = Array.from(
                    parentSection.querySelectorAll(
                        '.lux-reveal, .lux-image-reveal'
                    )
                );

                const position = siblings.indexOf(element);

                element.style.transitionDelay =
                    `${Math.max(0, position) * 110}ms`;
            }
        });

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                
entries.forEach(entry => {
    if (entry.isIntersecting) {
        entry.target.classList.remove('is-lux-hidden');
        entry.target.classList.add('is-lux-visible');
    } else {
        entry.target.classList.remove('is-lux-visible');
        entry.target.classList.add('is-lux-hidden');
    }
});

            },
            {
                threshold: 0.14,
                rootMargin: '0px 0px -45px 0px'
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

        // Gentle image parallax while images are on screen.
        const parallaxImages = document.querySelectorAll(
            '.lux-craft-image img, .lux-closing-image img'
        );

        const activeImages = new Set();
        let scrollTicking = false;

        const imageObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    activeImages.add(entry.target);
                } else {
                    activeImages.delete(entry.target);
                }
            });
        });

        parallaxImages.forEach(img => imageObserver.observe(img));

        function updateParallax() {
            activeImages.forEach(img => {
                const rect = img.parentElement.getBoundingClientRect();
                const viewportHeight = window.innerHeight;

                const progress =
                    (rect.top + rect.height / 2 - viewportHeight / 2) /
                    viewportHeight;

                const movement = Math.max(
                    -16,
                    Math.min(16, progress * -20)
                );

                img.style.transform =
                    `translate3d(0, ${movement}px, 0) scale(1.08)`;
            });

            scrollTicking = false;
        }

        function onScroll() {
            if (scrollTicking) return;

            scrollTicking = true;
            window.requestAnimationFrame(updateParallax);
        }

        window.addEventListener('scroll', onScroll, { passive: true });

        updateParallax();
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initLuxuryAboutAnimations,
            { once: true }
        );
    } else {
        initLuxuryAboutAnimations();
    }
})();

document.addEventListener("DOMContentLoaded", () => {
    const centerImg = document.getElementById("bentoCenterImg");
    const thumbImg = document.getElementById("bentoThumbImg");
    const pillEl = document.getElementById("bentoCenterPill");
    const tagEl = document.getElementById("bentoProductTag");
    const nameEl = document.getElementById("bentoProductName");
    const metaEl = document.getElementById("bentoProductMeta");
    const linkEl = document.getElementById("bentoProductLink");
    const dots = document.querySelectorAll("#bentoDots .sns-dot");

    if (!centerImg || dots.length === 0) return;

    const bentoSlides = [
        {
            img: "assets/Curtains - Ripplefold Main & Sheer 01.jfif",
            pill: "DRAPERY • RIPPLEFOLD ATELIER",
            tag: "SIGNATURE SERIES",
            name: "Ripplefold Sheer & Drape",
            meta: "<span>Custom Track</span><span class='sns-meta-sep'>&bull;</span><strong>Motorized or Manual</strong>",
            link: "collections.html"
        },
        {
            img: "assets/GLASS PARTITIONS.png",
            pill: "INTERIORS • ACOUSTIC GLASS",
            tag: "ARCHITECTURAL FIT-OUT",
            name: "Slimline Glass Partitions",
            meta: "<span>Double Glazed</span><span class='sns-meta-sep'>&bull;</span><strong>Custom Aluminium Frame</strong>",
            link: "collections.html"
        },
        {
            img: "assets/Curtains - Ripplefold Main & Sheer 02.jpg",
            pill: "BEDROOM • BLACKOUT DRAPERY",
            tag: "THERMAL COMFORT",
            name: "Tailored Blackout Curtains",
            meta: "<span>100% Light Block</span><span class='sns-meta-sep'>&bull;</span><strong>Somfy App Control</strong>",
            link: "collections.html"
        },
        {
            img: "assets/RETRACTABLE SKYLIGHT SHADES.png",
            pill: "CEILINGS • ACOUSTIC PODS",
            tag: "COMMERCIAL & STUDIO",
            name: "RETRACTABLE SKYLIGHT SHADES",
            meta: "<span>Sound Absorbing</span><span class='sns-meta-sep'>&bull;</span><strong>Bespoke Finishes</strong>",
            link: "collections.html"
        }
    ];

    let activeIdx = 0;
    let bentoTimer;

    function showBentoSlide(index) {
        const item = bentoSlides[index];
        if (!item) return;

        dots.forEach((d, i) => d.classList.toggle("active", i === index));

        centerImg.style.opacity = "0.75";
        setTimeout(() => {
            centerImg.src = item.img;
            thumbImg.src = item.img;
            pillEl.textContent = item.pill;
            tagEl.textContent = item.tag;
            nameEl.textContent = item.name;
            metaEl.innerHTML = item.meta;
            linkEl.href = item.link;
            centerImg.style.opacity = "1";
        }, 180);

        activeIdx = index;
    }

    dots.forEach((dot, idx) => {
        dot.addEventListener("click", () => {
            showBentoSlide(idx);
            clearInterval(bentoTimer);
        });
    });

    bentoTimer = setInterval(() => {
        showBentoSlide((activeIdx + 1) % bentoSlides.length);
    }, 5500);
});

document.addEventListener("DOMContentLoaded", () => {
    const list = document.getElementById("snsPortfolioList");
    const rows = document.querySelectorAll(".sns-port-row");
    const imgs = document.querySelectorAll(".sns-preview-img");
    const codeEl = document.getElementById("snsPreviewCode");
    const titleEl = document.getElementById("snsPreviewTitle");
    const specEl = document.getElementById("snsPreviewSpec");
    const cursorPill = document.getElementById("snsMagneticCursor");

    if (!list || rows.length === 0) return;

    function activatePortfolioRow(row) {
        const idx = row.dataset.index;

        rows.forEach((r) => r.classList.remove("active"));
        row.classList.add("active");

        imgs.forEach((img) => {
            img.classList.toggle("active", img.dataset.imgIndex === idx);
        });

        if (codeEl) codeEl.innerHTML = row.dataset.code;
        if (titleEl) titleEl.textContent = row.dataset.title;
        if (specEl) specEl.innerHTML = row.dataset.spec;
    }

    rows.forEach((row) => {
        row.addEventListener("mouseenter", () => activatePortfolioRow(row));
        row.addEventListener("focus", () => activatePortfolioRow(row));
    });

    // Smooth Magnetic Cursor Follower on Desktop
    if (cursorPill && window.matchMedia("(pointer: fine)").matches) {
        let mouseX = 0, mouseY = 0;
        let pillX = 0, pillY = 0;
        let isInsideList = false;

        list.addEventListener("mouseenter", () => {
            isInsideList = true;
            cursorPill.classList.add("visible");
        });

        list.addEventListener("mouseleave", () => {
            isInsideList = false;
            cursorPill.classList.remove("visible");
        });

        list.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function renderCursor() {
            if (isInsideList) {
                pillX += (mouseX - pillX) * 0.18;
                pillY += (mouseY - pillY) * 0.18;
                cursorPill.style.left = pillX + "px";
                cursorPill.style.top = pillY + "px";
            }
            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);
    }
});
document.addEventListener("DOMContentLoaded", () => {
    const slides = document.querySelectorAll("#home .sns-hero-slide");
    const tabs = document.querySelectorAll("#home .sns-slide-tab");

    if (slides.length === 0) return;

    let currentIdx = 0;
    let isAnimating = false;
    let autoTimer;

    function goToSlide(nextIdx) {
        if (isAnimating || nextIdx === currentIdx) return;
        isAnimating = true;

        const prevSlide = slides[currentIdx];
        const nextSlide = slides[nextIdx];

        // Keep previous slide stationary underneath while new curtain wipes across
        slides.forEach((s) => s.classList.remove("is-prev"));
        prevSlide.classList.remove("active");
        prevSlide.classList.add("is-prev");

        // Trigger curtain wipe + masked text rise on incoming slide
        nextSlide.classList.add("active");

        // Update progress bar tabs
        tabs.forEach((t, i) => {
            t.classList.remove("active");
            if (i === nextIdx) {
                void t.offsetWidth; // Restart CSS progress bar animation cleanly
                t.classList.add("active");
            }
        });

        currentIdx = nextIdx;

        setTimeout(() => {
            prevSlide.classList.remove("is-prev");
            isAnimating = false;
        }, 1200);
    }

    function startAutoPlay() {
        clearInterval(autoTimer);
        autoTimer = setInterval(() => {
            goToSlide((currentIdx + 1) % slides.length);
        }, 6000);
    }

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const target = parseInt(tab.dataset.target, 10);
            goToSlide(target);
            startAutoPlay();
        });
    });

    startAutoPlay();
});

document.addEventListener("DOMContentLoaded", () => {
    const swatchSection = document.getElementById("divisions");
    const swatchBtns = document.querySelectorAll(".sns-swatch-item");
    const swatchImgs = document.querySelectorAll(".sns-swatch-img");
    const liveTag = document.getElementById("snsSwatchLiveTag");
    const specOpenness = document.getElementById("specOpenness");
    const specUv = document.getElementById("specUv");
    const specAcoustic = document.getElementById("specAcoustic");
    const specMotor = document.getElementById("specMotor");

    if (!swatchSection || swatchBtns.length === 0) return;

    // Scroll reveal observer
    const swatchObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                swatchSection.classList.add("is-visible");
                swatchObserver.unobserve(swatchSection);
            }
        });
    }, { threshold: 0.2 });

    swatchObserver.observe(swatchSection);

    // Click interaction to switch swatches
    swatchBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            swatchBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const idx = btn.dataset.index;

            swatchImgs.forEach((img) => {
                img.classList.toggle("active", img.dataset.swatchImg === idx);
            });

            if (liveTag) liveTag.textContent = btn.dataset.tag;
            if (specOpenness) specOpenness.textContent = btn.dataset.openness;
            if (specUv) specUv.textContent = btn.dataset.uv;
            if (specAcoustic) specAcoustic.textContent = btn.dataset.acoustic;
            if (specMotor) specMotor.textContent = btn.dataset.motor;
        });
    });
});

document.addEventListener("DOMContentLoaded", () => {
    const typewriterEl = document.getElementById("snsTypewriter");
    if (!typewriterEl) return;

   const phrases = [
        "Swap the sofa...",
        "Try sheer linen...",
        "Motorized blinds...",
        "Add oak pergola..."
    ];

    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 75;

    function typeLoop() {
        const currentPhrase = phrases[phraseIdx];

        if (isDeleting) {
            typewriterEl.textContent = currentPhrase.substring(0, charIdx - 1);
            charIdx--;
            typingSpeed = 35;
        } else {
            typewriterEl.textContent = currentPhrase.substring(0, charIdx + 1);
            charIdx++;
            typingSpeed = 75;
        }

        if (!isDeleting && charIdx === currentPhrase.length) {
            // Pause at full sentence before erasing
            typingSpeed = 2200;
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            typingSpeed = 400;
        }

        setTimeout(typeLoop, typingSpeed);
    }

    setTimeout(typeLoop, 800);
});

document.addEventListener("DOMContentLoaded", () => {
    const furnishSection = document.getElementById("furnish-section");
    if (!furnishSection) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                furnishSection.classList.add("is-inview");
                observer.unobserve(furnishSection);
            }
        });
    }, {
        threshold: 0.18,
        rootMargin: "0px 0px -50px 0px"
    });

    observer.observe(furnishSection);
}); 

document.addEventListener("DOMContentLoaded", () => {
    const scrollTrack = document.getElementById("reviewsScrollTrack");
    const slides = document.querySelectorAll("#reviews-section .sns-review-slide");
    const dots = document.querySelectorAll("#reviews-section .sns-rev-dot");
    const prevBtn = document.getElementById("snsRevPrev");
    const nextBtn = document.getElementById("snsRevNext");

    if (!scrollTrack || slides.length === 0) return;

    let currentReview = 0;
    const totalReviews = slides.length;

    function setActiveReview(nextIdx) {
        const clampedIdx = Math.max(0, Math.min(totalReviews - 1, nextIdx));
        if (clampedIdx === currentReview) return;

        slides.forEach((slide, i) => {
            slide.classList.remove("active", "is-prev");
            if (i < clampedIdx) {
                slide.classList.add("is-prev");
            } else if (i === clampedIdx) {
                slide.classList.add("active");
            }
        });

        dots.forEach((dot, i) => {
            const isActive = i === clampedIdx;
            dot.classList.toggle("active", isActive);
            dot.setAttribute("aria-selected", isActive ? "true" : "false");
        });

        currentReview = clampedIdx;
    }

    // 1. Scroll-Driven Review Progression while Section is Pinned
    function handleReviewScroll() {
        const rect = scrollTrack.getBoundingClientRect();
        const scrollableDistance = scrollTrack.offsetHeight - window.innerHeight;

        if (scrollableDistance <= 0) return;

        // Progress from 0 (section hits top) to 1 (section finishes pinning)
        const rawProgress = -rect.top / scrollableDistance;
        const clampedProgress = Math.max(0, Math.min(0.9999, rawProgress));
        const targetIndex = Math.floor(clampedProgress * totalReviews);

        setActiveReview(targetIndex);
    }

    window.addEventListener("scroll", handleReviewScroll, { passive: true });
    handleReviewScroll();

    // 2. Smooth Scroll Jump when Clicking Arrows or Dots
    function scrollToReviewIndex(targetIdx) {
        const clamped = Math.max(0, Math.min(totalReviews - 1, targetIdx));
        const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
        const scrollableDistance = scrollTrack.offsetHeight - window.innerHeight;
        const targetFraction = (clamped + 0.15) / totalReviews;

        window.scrollTo({
            top: trackTop + scrollableDistance * targetFraction,
            behavior: "smooth"
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => scrollToReviewIndex(currentReview - 1));
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => scrollToReviewIndex(currentReview + 1));
    }

    dots.forEach((dot) => {
        dot.addEventListener("click", () => {
            const target = parseInt(dot.dataset.target, 10);
            scrollToReviewIndex(target);
        });
    });
});

/* ==========================================================
   SHADS N SHADOW - FEATURED PRODUCTS SCROLL REVEAL
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("featuredTrack");
    const viewport = document.getElementById("featuredViewport");

    if (!track || !viewport) return;

    // Prevent duplicate appending on re-renders
    if (!track.dataset.duplicated) {
        track.innerHTML += track.innerHTML;
        track.dataset.duplicated = "true";
    }

    let position = 0;
    let isPaused = false;
    const speed = 0.8;

    function animateFeaturedMarquee() {
        if (!isPaused) {
            position -= speed;
            const halfWidth = track.scrollWidth / 2;
            if (Math.abs(position) >= halfWidth) {
                position += halfWidth;
            }
            track.style.transform = `translate3d(${position}px, 0, 0)`;
        }
        requestAnimationFrame(animateFeaturedMarquee);
    }

    viewport.addEventListener("mouseenter", () => { isPaused = true; });
    viewport.addEventListener("mouseleave", () => { isPaused = false; });
    viewport.addEventListener("touchstart", () => { isPaused = true; }, { passive: true });
    viewport.addEventListener("touchend", () => { isPaused = false; });

    requestAnimationFrame(animateFeaturedMarquee);
});

document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".sns-process-tab");
    const panels = document.querySelectorAll(".sns-process-panel");

    if (tabs.length === 0 || panels.length === 0) return;

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const targetStep = tab.dataset.step;

            // Update active states on tabs
            tabs.forEach((t) => {
                t.classList.remove("active");
                t.setAttribute("aria-selected", "false");
            });
            tab.classList.add("active");
            tab.setAttribute("aria-selected", "true");

            // Update active states on panels with smooth fade-in
            panels.forEach((panel) => {
                if (panel.dataset.panel === targetStep) {
                    panel.classList.add("active");
                } else {
                    panel.classList.remove("active");
                }
            });
        });
    });
});

document.addEventListener("DOMContentLoaded", () => {
    const orderSection = document.getElementById("how-it-works");
    if (!orderSection) return;

    const revealItems = orderSection.querySelectorAll(".sns-order-reveal");

    if (!("IntersectionObserver" in window)) {
        revealItems.forEach((el) => el.classList.add("is-visible"));
        return;
    }

    const orderObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el) => orderObserver.observe(el));
});


document.addEventListener("DOMContentLoaded", () => {
    // Automatically map mega menu links to point to a separate product detail page
    document.querySelectorAll(".sns-mega-panel a").forEach((anchor) => {
        const href = anchor.getAttribute("href");
        if (!href || href.startsWith("#") || href.includes("contact.html") || href.includes("about.html")) return;

        const labelEl = anchor.querySelector("span") || anchor.querySelector("h4") || anchor;
        const productName = labelEl.textContent.replace(/[→↗]/g, "").trim();

        if (productName) {
            const productSlug = productName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
            anchor.setAttribute("href", `product-detail.html?product=${productSlug}`);
        }
    });
});

document.addEventListener("DOMContentLoaded", () => {
    const mobToggle = document.getElementById("snsMobileToggle");
    const mobDrawer = document.getElementById("snsMobDrawer");
    const mobClose = document.getElementById("snsMobClose");
    const mobBackdrop = document.getElementById("snsMobBackdrop");
    const accBtns = document.querySelectorAll(".sns-mob-acc-btn");
    const anchorLinks = document.querySelectorAll(".sns-mob-anchor");

    if (!mobToggle || !mobDrawer) return;

    function openMobileDrawer() {
        mobDrawer.classList.add("is-open");
        mobDrawer.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeMobileDrawer() {
        mobDrawer.classList.remove("is-open");
        mobDrawer.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    mobToggle.addEventListener("click", openMobileDrawer);
    if (mobClose) mobClose.addEventListener("click", closeMobileDrawer);
    if (mobBackdrop) mobBackdrop.addEventListener("click", closeMobileDrawer);

    // Close drawer when clicking same-page anchor links
    anchorLinks.forEach((link) => {
        link.addEventListener("click", closeMobileDrawer);
    });

    // Expandable category accordions
    accBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const expanded = btn.getAttribute("aria-expanded") === "true";
            const body = btn.nextElementSibling;

            // Close other open accordions for neatness
            accBtns.forEach((otherBtn) => {
                if (otherBtn !== btn) {
                    otherBtn.setAttribute("aria-expanded", "false");
                    if (otherBtn.nextElementSibling) otherBtn.nextElementSibling.hidden = true;
                }
            });

            btn.setAttribute("aria-expanded", String(!expanded));
            if (body) body.hidden = expanded;
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobDrawer.classList.contains("is-open")) {
            closeMobileDrawer();
        }
    });
});