/* =========================================================
   KAICHO KITCHEN - script.js
   What this file does:
     1. Mobile hamburger menu
     2. Highlights the nav link for the section you are reading
     3. Menu category tabs (filter dishes)
     4. Gallery lightbox (arrows, close button, keyboard, swipe)
     5. Fade-in animation when sections scroll into view
     6. Back-to-top button
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. MOBILE HAMBURGER MENU
     We create the button here with JavaScript, so if JavaScript
     is ever off, the links simply stay visible.
     --------------------------------------------------------- */
  var nav = document.querySelector('.nav');
  var navLinks = document.getElementById('nav-links');
  var desktopQuery = window.matchMedia('(min-width: 768px)');

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'nav-links');
  toggle.setAttribute('aria-label', 'Open menu');
  toggle.innerHTML = '<span class="bar"></span><span class="bar"></span><span class="bar"></span>';

  nav.insertBefore(toggle, navLinks);
  nav.classList.add('nav--js');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  // Open or close when the hamburger is clicked
  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('is-open'));
  });

  // Close the menu after choosing a link
  navLinks.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setMenu(false);
    }
  });

  // Close with the Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Reset the menu if the screen becomes wide (for example, rotating a tablet)
  desktopQuery.addEventListener('change', function (event) {
    if (event.matches) {
      setMenu(false);
    }
  });


  /* ---------------------------------------------------------
     2. HIGHLIGHT THE ACTIVE NAV LINK
     Each <section> has a data-nav value (home, menu, gallery or visit).
     When a section crosses the middle of the screen, its link lights up.
     --------------------------------------------------------- */
  var navAnchors = navLinks.querySelectorAll('a');
  var spySections = document.querySelectorAll('section[data-nav]');

  function setActiveLink(name) {
    navAnchors.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + name;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.dataset.nav);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    spySections.forEach(function (section) {
      spy.observe(section);
    });
  }


  /* ---------------------------------------------------------
     3. MENU CATEGORY TABS
     Clicking a tab shows only the menu group with the same
     data-category (or every group when "All" is chosen).
     --------------------------------------------------------- */
  var tabs = document.querySelectorAll('.tab');
  var groups = document.querySelectorAll('.menu-group');
  var groupsWrap = document.getElementById('menu-groups');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.dataset.filter;

      // Update which tab looks selected
      tabs.forEach(function (other) {
        var isSelected = other === tab;
        other.classList.toggle('is-active', isSelected);
        other.setAttribute('aria-pressed', String(isSelected));
      });

      // Show or hide each menu group
      groups.forEach(function (group) {
        group.hidden = !(filter === 'all' || group.dataset.category === filter);
      });

      // A single category is shown in one centred column
      groupsWrap.classList.toggle('is-filtered', filter !== 'all');
    });
  });


  /* ---------------------------------------------------------
     4. GALLERY LIGHTBOX
     --------------------------------------------------------- */
  var galleryItems = document.querySelectorAll('.gallery-item');
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbText = document.getElementById('lb-text');
  var lbCount = document.getElementById('lb-count');
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');

  var currentIndex = 0;
  var lastFocused = null;   // remembers which button opened the lightbox

  // Show the photo at a given position (wraps around at both ends)
  function showPhoto(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var photo = galleryItems[currentIndex].querySelector('img');
    lbImg.src = photo.getAttribute('src');
    lbImg.alt = photo.alt;
    lbText.textContent = photo.alt;
    lbCount.textContent = (currentIndex + 1) + ' of ' + galleryItems.length;
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocused) {
      lastFocused.focus();
    }
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () {
      openLightbox(index);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { showPhoto(currentIndex - 1); });
  lbNext.addEventListener('click', function () { showPhoto(currentIndex + 1); });

  // Clicking the dark background (not the photo or buttons) also closes it
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard: Esc closes, arrows change photo, Tab stays inside the viewer
  document.addEventListener('keydown', function (event) {
    if (lightbox.hidden) {
      return;
    }

    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      showPhoto(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      showPhoto(currentIndex + 1);
    } else if (event.key === 'Tab') {
      var buttons = [lbClose, lbPrev, lbNext];
      var position = buttons.indexOf(document.activeElement);
      var next = event.shiftKey ? position - 1 : position + 1;
      event.preventDefault();
      buttons[(next + buttons.length) % buttons.length].focus();
    }
  });

  // Swipe left or right on a touch screen
  var touchStartX = null;

  lightbox.addEventListener('touchstart', function (event) {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', function (event) {
    if (touchStartX === null) {
      return;
    }
    var distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 50) {
      showPhoto(distance < 0 ? currentIndex + 1 : currentIndex - 1);
    }
    touchStartX = null;
  }, { passive: true });


  /* ---------------------------------------------------------
     5. FADE-IN WHEN SCROLLED INTO VIEW
     Elements with class "reveal" get class "is-visible" once.
     --------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);   // animate only once
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    // Very old browsers: just show everything
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }


  /* ---------------------------------------------------------
     6. BACK-TO-TOP BUTTON
     Appears after scrolling down a bit.
     --------------------------------------------------------- */
  var toTop = document.getElementById('to-top');

  window.addEventListener('scroll', function () {
    toTop.classList.toggle('is-shown', window.scrollY > 600);
  }, { passive: true });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0 });   // the smooth effect comes from the CSS
  });

})();
