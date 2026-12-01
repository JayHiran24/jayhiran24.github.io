(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar & Experience Timeline Fill (rAF, transform only)
     ------------------------------------------------------------------------ */
  var scrollBar = document.getElementById('scrollProgressBar');
  var expStage = document.getElementById('experienceStage');
  var expTimelineFill = document.getElementById('expTimelineFill');
  var scrollRafPending = false;

  function updateScrollVisuals() {
    scrollRafPending = false;

    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (scrollBar) {
      scrollBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    if (expStage && expTimelineFill) {
      if (prefersReducedMotion) {
        expTimelineFill.style.transform = 'scaleY(1)';
      } else {
        var rect = expStage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var startY = vh * 0.78;
        var totalDist = rect.height + vh * 0.25;
        var covered = startY - rect.top;
        var lineProgress = Math.min(1, Math.max(0, covered / Math.max(1, totalDist)));
        expTimelineFill.style.transform = 'scaleY(' + lineProgress.toFixed(4) + ')';
      }
    }
  }

  function requestScrollTick() {
    if (!scrollRafPending) {
      scrollRafPending = true;
      window.requestAnimationFrame(updateScrollVisuals);
    }
  }

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });
  updateScrollVisuals();

  /* ------------------------------------------------------------------------
     2. Glowing Card Edge Spotlight (--mx / --my)
     ------------------------------------------------------------------------ */
  var glowTargets = document.querySelectorAll('.glow-card, .glow-chip');
  glowTargets.forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var rect = el.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      el.style.setProperty('--mx', x.toFixed(1) + 'px');
      el.style.setProperty('--my', y.toFixed(1) + 'px');
    });
  });

  /* ------------------------------------------------------------------------
     3. Hidden Text on Hover / Focus / Touch Tap
     ------------------------------------------------------------------------ */
  var revealCards = document.querySelectorAll('.reveal-card');
  revealCards.forEach(function (card) {
    var tapBtn = card.querySelector('.tap-story-btn');
    var stage = card.querySelector('.card-reveal-stage');

    function toggleCard(forceState) {
      var next = typeof forceState === 'boolean' ? forceState : !card.classList.contains('is-revealed');
      card.classList.toggle('is-revealed', next);
      if (tapBtn) {
        tapBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
        tapBtn.textContent = next ? 'Close story' : 'Inside story';
      }
    }

    if (tapBtn) {
      tapBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleCard();
      });
    }

    if (stage) {
      stage.addEventListener('click', function (e) {
        if (e.target.closest('a, button')) return;
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
          toggleCard();
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     4. Hand-Drawn Annotations & Heading Reveals (IntersectionObserver)
     ------------------------------------------------------------------------ */
  var annotations = document.querySelectorAll('.annotation');
  var revealGroups = document.querySelectorAll('.reveal-group');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    annotations.forEach(function (a) { a.classList.add('is-drawn'); });
    revealGroups.forEach(function (g) { g.classList.add('is-visible'); });
  } else {
    var drawObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -32px 0px' });

    annotations.forEach(function (a) { drawObserver.observe(a); });

    var headingObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -24px 0px' });

    revealGroups.forEach(function (g) { headingObserver.observe(g); });
  }

  /* ------------------------------------------------------------------------
     5. Experience Card Deck (One Open at a Time, Accessible Button Accordion)
     ------------------------------------------------------------------------ */
  var deckCards = Array.prototype.slice.call(document.querySelectorAll('.exp-deck-card'));
  deckCards.forEach(function (card) {
    var btn = card.querySelector('.exp-deck-trigger');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var isCurrentlyOpen = card.classList.contains('is-open');

      deckCards.forEach(function (other) {
        var otherBtn = other.querySelector('.exp-deck-trigger');
        other.classList.remove('is-open');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isCurrentlyOpen) {
        card.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     5b. Featured Case Study 3-Stage Progressive Disclosure
     ------------------------------------------------------------------------ */
  var caseBtn1 = document.getElementById('caseToggle1');
  var caseStage1 = document.getElementById('caseStage1');
  var caseBtn2 = document.getElementById('caseToggle2');
  var caseStage2 = document.getElementById('caseStage2');

  function setCaseStage(btn, stage, open, openHint, closedHint) {
    if (!btn || !stage) return;
    stage.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    var hintEl = btn.querySelector('.case-trigger-hint');
    if (hintEl) {
      hintEl.textContent = open ? openHint : closedHint;
    }
  }

  if (caseBtn1 && caseStage1) {
    caseBtn1.addEventListener('click', function () {
      var willOpen = !caseStage1.classList.contains('is-open');
      setCaseStage(caseBtn1, caseStage1, willOpen, 'Hide details', 'Open overview');
      if (!willOpen && caseBtn2 && caseStage2) {
        setCaseStage(caseBtn2, caseStage2, false, 'Hide deep dive', 'Deep dive');
      }
    });
  }

  if (caseBtn2 && caseStage2) {
    caseBtn2.addEventListener('click', function () {
      var willOpen = !caseStage2.classList.contains('is-open');
      setCaseStage(caseBtn2, caseStage2, willOpen, 'Hide deep dive', 'Deep dive');
      if (willOpen) {
        var resAnn = caseStage2.querySelector('.annotation-results');
        if (resAnn) resAnn.classList.add('is-drawn');
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Stats Count-Up Once + Active Nav Highlight
     ------------------------------------------------------------------------ */
  var metricValues = document.querySelectorAll('.metric-value[data-count-type]');
  var metricsRow = document.querySelector('.metrics-row');
  var statsAnimated = false;

  function animateStatsOnce() {
    if (statsAnimated || prefersReducedMotion) return;
    statsAnimated = true;

    var duration = 650;
    var startTime = performance.now();

    function frame(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - t, 3);

      metricValues.forEach(function (el) {
        var type = el.getAttribute('data-count-type');
        if (type === 'single') {
          var target = parseFloat(el.getAttribute('data-target'));
          var suffix = el.getAttribute('data-suffix') || '';
          el.innerHTML = Math.round(target * eased) + '<span>' + suffix + '</span>';
        } else if (type === 'ratio') {
          var num = parseFloat(el.getAttribute('data-target'));
          var denom = el.getAttribute('data-denominator');
          el.innerHTML = Math.round(num * eased) + ' <span>/ ' + denom + '</span>';
        } else if (type === 'decimal') {
          var val = parseFloat(el.getAttribute('data-target'));
          var dec = parseInt(el.getAttribute('data-decimals') || '2', 10);
          el.textContent = (val * eased).toFixed(dec);
        } else if (type === 'range') {
          var s = parseFloat(el.getAttribute('data-start'));
          var e = parseFloat(el.getAttribute('data-end'));
          var suf = el.getAttribute('data-suffix') || '';
          el.innerHTML = (s * eased).toFixed(1) + '\u2013' + (e * eased).toFixed(1) + '<span>' + suf + '</span>';
        }
      });

      if (t < 1) {
        window.requestAnimationFrame(frame);
      }
    }

    window.requestAnimationFrame(frame);
  }

  if (metricsRow && !prefersReducedMotion && 'IntersectionObserver' in window) {
    var statsObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateStatsOnce();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    statsObserver.observe(metricsRow);
  }

  /* Active Nav Section Highlight */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[data-nav]'));
  var trackedSections = ['experience', 'projects', 'skills', 'education', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === id);
    });
  }

  if (trackedSections.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    trackedSections.forEach(function (sec) { navObserver.observe(sec); });
  }

  /* ------------------------------------------------------------------------
     Project Filters, Mobile Nav Drawer, Copy Email & Resume TODO Toast
     ------------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var filter = btn.getAttribute('data-filter');
      projectCards.forEach(function (card) {
        var tags = (card.getAttribute('data-tags') || '').split(' ');
        var match = filter === 'all' || tags.indexOf(filter) !== -1;
        card.classList.toggle('hidden-card', !match);
      });
    });
  });

  /* Mobile Nav Drawer */
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var mobileDrawer = document.getElementById('mobileNavDrawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', function () {
      var isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
        mobileMenuBtn.focus();
      }
    });
  }

  /* Toast Helper */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  /* Copy Email */
  var copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = 'jayhiran24@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          showToast('Email copied: ' + email);
        }).catch(function () {
          fallbackCopy(email);
        });
      } else {
        fallbackCopy(email);
      }
    });
  }

  function fallbackCopy(text) {
    var input = document.createElement('input');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    try { document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(input);
    showToast('Email copied: ' + text);
  }

  /* Resume TODO Placeholder Notice */
  var resumeTodoBtn = document.getElementById('resumeTodoBtn');
  if (resumeTodoBtn) {
    resumeTodoBtn.addEventListener('click', function () {
      showToast('TODO: Upload resume PDF to assets/Jay-Abhay-Hiran-Resume.pdf');
    });
  }
})();
