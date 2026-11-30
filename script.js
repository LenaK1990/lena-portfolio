document.addEventListener("DOMContentLoaded", () => {
  if (typeof console !== "undefined" && console.log) {
    const navEl = document.querySelector("nav.nav");
    const ctaEl = document.querySelector(
      ".case:not(.case--disabled) > a.case-card .case-hover-btn"
    );
    console.log(
      "[lena-portfolio] Navbar selector: nav.nav",
      navEl ?? "(not found)"
    );
    console.log(
      "[lena-portfolio] View project CTA: .case-card .case-hover-btn (span; there is no .view-project in DOM)",
      ctaEl ?? "(not found)"
    );
  }

  requestAnimationFrame(() => {
    document.body.classList.remove("preload");
  });

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const revealStagger = 80;
  const revealObserverOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  };

  document.querySelectorAll(".reveal-group").forEach((group) => {
    const items = group.querySelectorAll(":scope > .reveal");
    items.forEach((el, index) => {
      el.style.setProperty("--reveal-delay", `${index * revealStagger}ms`);
    });
  });

  const showReveal = (el) => el.classList.add("is-visible");

  const afterListReveals = document.querySelectorAll(".reveal-after-lists");
  const directionLists = document.querySelectorAll(".direction-points");
  const listHoldMs = 1320;
  let listsFinished = directionLists.length === 0;
  let listsPending = directionLists.length;

  const revealAfterListsIfReady = (el) => {
    if (!listsFinished) return;
    showReveal(el);
  };

  const finishDirectionLists = () => {
    if (listsFinished) return;
    listsFinished = true;
    afterListReveals.forEach((el) => {
      if (el.dataset.inView === "true") showReveal(el);
    });
  };

  const revealDirectionList = (list) => {
    requestAnimationFrame(() => {
      list.classList.add("is-visible");
    });

    listsPending -= 1;
    if (listsPending <= 0) {
      window.setTimeout(finishDirectionLists, listHoldMs);
    }
  };

  if (reducedMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(showReveal);
  } else {
    document.querySelectorAll(".reveal-group").forEach((group) => {
      const items = [...group.querySelectorAll(":scope > .reveal")].filter(
        (el) => !el.classList.contains("reveal-after-lists")
      );
      if (!items.length) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          items.forEach(showReveal);
          observer.unobserve(group);
        });
      }, revealObserverOptions);

      observer.observe(group);
    });

    document.querySelectorAll(".reveal").forEach((el) => {
      if (el.classList.contains("reveal-after-lists")) return;
      if (el.closest(".reveal-group")) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          showReveal(entry.target);
          observer.unobserve(entry.target);
        });
      }, revealObserverOptions);

      observer.observe(el);
    });

    afterListReveals.forEach((el) => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          el.dataset.inView = "true";
          revealAfterListsIfReady(el);
          if (el.classList.contains("is-visible")) observer.unobserve(el);
        });
      }, revealObserverOptions);

      observer.observe(el);
    });

    directionLists.forEach((list) => {
      list.classList.add("is-pending");

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealDirectionList(list);
          observer.unobserve(list);
        });
      }, {
        threshold: 0.4,
        rootMargin: "0px 0px -12% 0px",
      });

      observer.observe(list);
    });
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (finePointer.matches) {
    document.querySelectorAll(".case-card").forEach((card) => {
      if (card.innerText.toLowerCase().includes("coming soon")) return;

      const btn = card.querySelector(".case-hover-btn");
      if (!btn) return;

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        btn.style.left = `${x}px`;
        btn.style.top = `${y}px`;
      });
    });
  }

  const navEl = document.querySelector(".nav");
  if (navEl) {
    const syncNavScroll = () => {
      navEl.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", syncNavScroll, { passive: true });
    syncNavScroll();
  }

  const mobileCarouselMq = window.matchMedia("(max-width: 900px)");

  document.querySelectorAll("[data-scroll-cards]").forEach((scroller) => {
    const pagination = scroller.parentElement?.querySelector(
      "[data-scroll-pagination]"
    );
    if (!pagination) return;

    const cards = scroller.querySelectorAll(".case-card");
    const dots = pagination.querySelectorAll(".case-pagination-dot");
    if (dots.length < 2 || cards.length < 2) return;

    let rafId = null;

    const getActiveCardIndex = () => {
      if (mobileCarouselMq.matches) {
        const containerCenter = scroller.scrollLeft + scroller.clientWidth / 2;
        let closestIndex = 0;
        let minDistance = Infinity;

        cards.forEach((card, index) => {
          const cardCenter = card.offsetLeft + card.offsetWidth / 2;
          const distance = Math.abs(cardCenter - containerCenter);
          if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
          }
        });

        return closestIndex;
      }

      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      const ratio = maxScroll > 0 ? scroller.scrollLeft / maxScroll : 0;
      return ratio < 0.5 ? 0 : 1;
    };

    const updateActiveDot = () => {
      rafId = null;
      const activeIndex = getActiveCardIndex();

      dots.forEach((dot, index) => {
        if (!mobileCarouselMq.matches && index > 1) return;
        dot.classList.toggle("is-active", index === activeIndex);
      });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateActiveDot);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    mobileCarouselMq.addEventListener("change", updateActiveDot);

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        if (mobileCarouselMq.matches) {
          const card = cards[index];
          if (!card) return;
          card.scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "nearest",
          });
          return;
        }

        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        scroller.scrollTo({
          left: index === 0 ? 0 : maxScroll,
          behavior: "smooth",
        });
      });
    });

    updateActiveDot();
  });

  document.querySelectorAll("[data-explore-carousel]").forEach((root) => {
    const track = root.querySelector("[data-explore-track]");
    const slides = [...root.querySelectorAll("[data-explore-slide]")];
    const dots = [...root.querySelectorAll(".explore-dot")];
    if (!track || slides.length < 2) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const getActiveIndex = () => {
      const start = track.scrollLeft;
      let closest = 0;
      let min = Infinity;
      slides.forEach((slide, index) => {
        const distance = Math.abs(slide.offsetLeft - start);
        if (distance < min) {
          min = distance;
          closest = index;
        }
      });
      return closest;
    };

    const goTo = (index) => {
      const slide = slides[Math.max(0, Math.min(slides.length - 1, index))];
      if (!slide) return;
      track.scrollTo({
        left: slide.offsetLeft,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    };

    const sync = () => {
      const active = getActiveIndex();
      slides.forEach((slide, index) => {
        slide.classList.toggle("is-active", index === active);
      });
      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === active);
      });
    };

    let rafId = null;
    track.addEventListener(
      "scroll",
      () => {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          sync();
        });
      },
      { passive: true }
    );
    window.addEventListener("resize", sync, { passive: true });

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => goTo(index));
    });

    slides.forEach((slide, index) => {
      slide.addEventListener("click", () => {
        if (slide.classList.contains("is-active")) return;
        goTo(index);
      });
    });

    track.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const current = getActiveIndex();
      goTo(event.key === "ArrowRight" ? current + 1 : current - 1);
    });

    sync();
  });

  const metricValues = document.querySelectorAll("[data-count-to]");

  if (metricValues.length) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const metricDecimals = (el) => {
      const specified = el.dataset.countDecimals;
      if (specified != null && specified !== "") {
        const n = Number(specified);
        return Number.isFinite(n) ? n : 0;
      }

      const decimalsOf = (s) => {
        const text = String(s);
        const i = text.indexOf(".");
        return i === -1 ? 0 : text.length - i - 1;
      };

      return Math.max(
        decimalsOf(el.dataset.countTo || ""),
        decimalsOf(el.dataset.countFrom || "")
      );
    };

    const formatMetric = (el, value) => {
      const prefix = el.dataset.countPrefix || "";
      const suffix = el.dataset.countSuffix || "";
      const decimals = metricDecimals(el);
      const display =
        decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value));
      return `${prefix}${display}${suffix}`;
    };

    const metricFrom = (el) => {
      if (el.dataset.countFrom == null || el.dataset.countFrom === "") {
        return 0;
      }
      return Number(el.dataset.countFrom);
    };

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const duration = 1300;

    const animateMetric = (el) => {
      const target = Number(el.dataset.countTo);
      const from = metricFrom(el);
      if (!Number.isFinite(target) || !Number.isFinite(from)) return;

      const start = performance.now();
      el.textContent = formatMetric(el, from);

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = from + (target - from) * easeOutCubic(progress);
        el.textContent = formatMetric(el, value);

        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    };

    const showFinalMetrics = (els) => {
      els.forEach((el) => {
        const target = Number(el.dataset.countTo);
        if (Number.isFinite(target)) {
          el.textContent = formatMetric(el, target);
        }
      });
    };

    const metricGroups = document.querySelectorAll(".impact-metrics");
    const grouped = new Set();
    metricGroups.forEach((group) => {
      group.querySelectorAll("[data-count-to]").forEach((el) => grouped.add(el));
    });
    const ungrouped = [...metricValues].filter((el) => !grouped.has(el));

    if (!("IntersectionObserver" in window) || reducedMotion) {
      showFinalMetrics(metricValues);
    } else {
      const observeAndAnimate = (root, els) => {
        const metricObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting || entry.target.dataset.countAnimated) {
                return;
              }

              entry.target.dataset.countAnimated = "true";
              metricObserver.unobserve(entry.target);

              const revealMs =
                parseFloat(
                  getComputedStyle(document.documentElement).getPropertyValue(
                    "--reveal-duration"
                  )
                ) * 1000 || 600;

              window.setTimeout(() => {
                els.forEach(animateMetric);
              }, revealMs);
            });
          },
          { threshold: 0.35 }
        );

        metricObserver.observe(root);
      };

      metricGroups.forEach((group) => {
        observeAndAnimate(group, [...group.querySelectorAll("[data-count-to]")]);
      });
      ungrouped.forEach((el) => observeAndAnimate(el, [el]));
    }
  }

  const homeVideos = [...document.querySelectorAll(".home-preview video")];

  if (homeVideos.length) {
    const coverFit = {
      "irm-card-cover": { fraction: 0.8778, center: 0.5, x0: 0.3844, x1: 0.6156, y0: 0.0611, y1: 0.9389 },
      "uc-card-cover": { fraction: 0.8778, center: 0.5, x0: 0.3823, x1: 0.6177, y0: 0.0611, y1: 0.9389 },
    };
    const coverFill = 0.965;
    const phoneRadius = 62 / 403;

    const fitHomeCovers = () => {
      const dpr = window.devicePixelRatio || 1;
      const snap = (value) => Math.round(value * dpr) / dpr;

      homeVideos.forEach((video) => {
        const media = video.parentElement;
        if (!media) return;
        const source = video.currentSrc || video.getAttribute("src") || "";
        const spec = source.includes("uc-card-cover")
          ? coverFit["uc-card-cover"]
          : coverFit["irm-card-cover"];
        const mediaRect = media.getBoundingClientRect();
        if (!mediaRect.height) return;

        const videoHeight = snap((coverFill / spec.fraction) * mediaRect.height);
        const videoWidth = snap(videoHeight * (16 / 9));
        const shift = (0.5 - spec.center) * videoHeight;

        video.style.width = `${videoWidth}px`;
        video.style.height = `${videoHeight}px`;
        video.style.left = "0px";
        video.style.top = "0px";

        const placed = video.getBoundingClientRect();
        const targetTop = snap(
          mediaRect.top + (mediaRect.height - videoHeight) / 2 + shift
        );
        const targetLeft = snap(
          mediaRect.left + (mediaRect.width - videoWidth) / 2
        );
        video.style.top = `${targetTop - placed.top}px`;
        video.style.left = `${targetLeft - placed.left}px`;

        const radius = snap((spec.x1 - spec.x0) * videoWidth * phoneRadius);
        video.style.clipPath = `inset(${spec.y0 * 100}% ${(1 - spec.x1) * 100}% ${(1 - spec.y1) * 100}% ${spec.x0 * 100}% round ${radius}px)`;
      });
    };

    fitHomeCovers();
    window.addEventListener("resize", fitHomeCovers);

    const playHomeVideo = (video) => {
      if (reducedMotion) {
        video.pause();
        return;
      }
      const play = video.play();
      if (play && typeof play.catch === "function") play.catch(() => {});
    };

    if (reducedMotion) {
      homeVideos.forEach((video) => video.pause());
    } else if ("IntersectionObserver" in window) {
      const homeVideoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target.querySelector("video");
            if (!video) return;
            if (entry.isIntersecting) playHomeVideo(video);
            else video.pause();
          });
        },
        { threshold: 0.2 }
      );
      document.querySelectorAll(".home-preview:has(video)").forEach((card) => {
        homeVideoObserver.observe(card);
      });
    } else {
      homeVideos.forEach(playHomeVideo);
    }
  }

  const playVideo = (video) => {
    if (!video || reducedMotion) return;
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
    return play;
  };

  const earlyVideo = document.querySelector(".early-exploration video");
  if (earlyVideo && "IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) playVideo(earlyVideo);
          else earlyVideo.pause();
        });
      },
      { threshold: 0.15, rootMargin: "320px 0px 320px 0px" }
    ).observe(earlyVideo);
  }

  const directionVideos = [
    ...document.querySelectorAll(".direction-rows video"),
  ];

  if (directionVideos.length) {
    const playVisibleVideo = (video) => {
      if (reducedMotion) return;

      const play = playVideo(video);
      const pauseOthers = () => {
        directionVideos.forEach((other) => {
          if (other !== video) other.pause();
        });
      };

      if (play && typeof play.then === "function") {
        play.then(pauseOthers).catch(() => {});
      } else {
        pauseOthers();
      }
    };

    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visible) playVisibleVideo(visible.target);
        },
        { threshold: [0.15, 0.35, 0.6], rootMargin: "320px 0px 320px 0px" }
      );

      directionVideos.forEach((video) => videoObserver.observe(video));
    } else if (!reducedMotion) {
      playVisibleVideo(directionVideos[0]);
    }
  }

  const navLogo = document.querySelector(".nav-logo");
  if (navLogo) {
    let lastY = window.scrollY;
    let ticking = false;
    let footerInView = false;

    const showNavLogo = () => navLogo.classList.remove("is-away");
    const hideNavLogo = () => {
      if (document.activeElement === navLogo) return;
      navLogo.classList.add("is-away");
    };

    const nearPageEnd = () =>
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 160;

    const updateNavLogo = () => {
      ticking = false;
      const y = window.scrollY;
      const goingUp = y < lastY - 4;
      lastY = y;

      if (y <= 48 || goingUp || footerInView || nearPageEnd()) {
        showNavLogo();
        return;
      }

      hideNavLogo();
    };

    const footer = document.querySelector(".footer");
    if (footer && "IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          footerInView = entries.some((entry) => entry.isIntersecting);
          updateNavLogo();
        },
        { threshold: 0 }
      ).observe(footer);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateNavLogo);
      },
      { passive: true }
    );

    navLogo.addEventListener("focus", showNavLogo);
    updateNavLogo();
  }

  document.querySelectorAll(".experiment-toggle").forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const label = button.querySelector(".experiment-toggle-label");
    if (!panel || !label) return;

    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      label.textContent = open ? "More details" : "Hide";
    });
  });
});
