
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
