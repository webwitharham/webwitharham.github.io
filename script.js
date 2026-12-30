// Muhammad Arham Portfolio - beginner-friendly JavaScript
const CONTACT_EMAIL = "arhamlodhi3435@gmail.com";

const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const servicesNavItem = document.getElementById("servicesNavItem");
const servicesToggle = document.getElementById("servicesToggle");
const servicesDropdown = document.getElementById("servicesDropdown");

function closeMobileMenu() {
  if (!navToggle || !navLinks) return;
  navLinks.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
}

function setServicesOpen(isOpen) {
  if (!servicesNavItem || !servicesToggle) return;
  servicesNavItem.classList.toggle("open", isOpen);
  servicesToggle.setAttribute("aria-expanded", String(isOpen));
}

function closeServices() {
  setServicesOpen(false);
}

// Mobile navigation toggle
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    if (!isOpen) closeServices();
  });
}

// Close mobile menu when tapping/clicking outside it (on the page body)
if (navToggle && navLinks) {
  const closeOnOutsideTap = (event) => {
    if (!navLinks.classList.contains("open")) return;
    if (navLinks.contains(event.target) || navToggle.contains(event.target)) return;
    closeServices();
    closeMobileMenu();
  };
  document.addEventListener("pointerdown", closeOnOutsideTap);
  document.addEventListener("click", closeOnOutsideTap);
}

// Services dropdown: click support, outside click and Escape close it.
if (servicesNavItem && servicesToggle && servicesDropdown) {
  servicesToggle.addEventListener("click", (event) => {
    event.preventDefault();
    setServicesOpen(!servicesNavItem.classList.contains("open"));
  });

  let servicesCloseTimer = null;

  servicesNavItem.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover) and (min-width: 761px)").matches) {
      window.clearTimeout(servicesCloseTimer);
      setServicesOpen(true);
    }
  });

  servicesNavItem.addEventListener("mouseleave", () => {
    if (window.matchMedia("(hover: hover) and (min-width: 761px)").matches) {
      window.clearTimeout(servicesCloseTimer);
      servicesCloseTimer = window.setTimeout(() => setServicesOpen(false), 220);
    }
  });

  servicesDropdown.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeServices();
      closeMobileMenu();
    });
  });

  document.addEventListener("click", (event) => {
    if (!servicesNavItem.contains(event.target)) closeServices();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeServices();
      closeMobileMenu();
    }
  });
}

// Mobile accordion categories inside the Services dropdown
document.querySelectorAll(".dropdown-category").forEach((category) => {
  const toggle = category.querySelector(".category-toggle");
  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const isOpen = category.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
});

// Close the mobile menu after a normal nav link is clicked
if (navLinks) {
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeServices();
      closeMobileMenu();
    });
  });
}

// Reveal sections/cards when they enter the screen
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// Project screenshot preview lightbox
const imageModal = document.getElementById("imageModal");
const imageModalImg = document.getElementById("imageModalImg");
const imageModalCaption = document.getElementById("imageModalCaption");
const imageModalClose = document.getElementById("imageModalClose");
let lastFocusedElement = null;

if (imageModal && imageModalImg) {
  const closeImageModal = () => {
    imageModal.classList.remove("open");
    imageModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  document.querySelectorAll(".project-view").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      lastFocusedElement = link;
      imageModalImg.src = link.dataset.fullImage || link.href;
      imageModalImg.alt = link.dataset.fullAlt || "Project screenshot";
      if (imageModalCaption) imageModalCaption.textContent = imageModalImg.alt;
      imageModal.classList.add("open");
      imageModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (imageModalClose) imageModalClose.focus();
    });
  });

  imageModal.addEventListener("click", (event) => {
    if (event.target === imageModal) closeImageModal();
  });

  if (imageModalClose) {
    imageModalClose.addEventListener("click", closeImageModal);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && imageModal.classList.contains("open")) {
      closeImageModal();
    }
  });
}

// Contact form: Web3Forms submission without a page reload.
const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");
const submitButton = document.getElementById("submitButton");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const serviceRequired = String(formData.get("serviceRequired") || "").trim();

    formData.set("subject", `New ${serviceRequired || "project"} enquiry from ${name}`);
    formData.set("from_name", name);

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }
    if (formNote) {
      formNote.className = "form-note";
      formNote.textContent = "Sending your message...";
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success) {
        contactForm.reset();
        if (formNote) {
          formNote.className = "form-note success";
          formNote.textContent = "Thank you. Your message has been sent successfully.";
        }
      } else {
        throw new Error(result.message || "Submission failed");
      }
    } catch (error) {
      if (formNote) {
        formNote.className = "form-note error";
        formNote.innerHTML = `Sorry, your message could not be sent. Please try again or email me at <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    }
  });
}

// Round back-to-top button
const backToTop = document.getElementById("backToTop");
if (backToTop) {
  const toggleBackToTop = () => {
    backToTop.classList.toggle("show", window.scrollY > 350);
  };

  window.addEventListener("scroll", toggleBackToTop, { passive: true });
  toggleBackToTop();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Current year in footer
const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Project door reveal: tap / Enter / Space toggles on touch and keyboard.
document.querySelectorAll(".project-image").forEach((door) => {
  const toggle = () => {
    const card = door.closest(".project-card");
    if (!card) return;
    const open = card.classList.toggle("door-open");
    door.setAttribute("aria-pressed", String(open));
  };
  door.addEventListener("click", (event) => {
    if (event.target.closest("iframe")) return;
    toggle();
  });
  door.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  });
});


// Hero notebook: simple spiral card, service page flips up
(() => {
  const page = document.getElementById("notebookPage");
  const role = document.getElementById("notebookRole");
  const count = document.getElementById("notebookCount");
  if (!page || !role || !count) return;
  const roles = ["WordPress Developer", "GoHighLevel Expert", "SEO Specialist", "AI Automation Expert"];
  let i = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(() => {
    i = (i + 1) % roles.length;
    const swap = () => { role.textContent = roles[i]; count.textContent = String(i + 1).padStart(2, "0") + " / 04"; };
    if (reduced) { swap(); return; }
    page.classList.add("flipping");
    setTimeout(() => { swap(); page.classList.remove("flipping"); }, 460);
  }, 3200);
})();

// Doors wall + inside pages
(function(){
  var grid=document.querySelector('.doors-grid'); if(!grid) return;
  var currentDoor=null, currentPage=null;
  document.querySelectorAll('.big-door').forEach(function(door){
    var wrap=door.closest('.big-door-wrap');
    function preview(){ grid.classList.add('hovering'); document.querySelectorAll('.big-door-wrap.active').forEach(function(w){w.classList.remove('active')}); wrap.classList.add('active');
 }
    function clear(){ grid.classList.remove('hovering'); wrap.classList.remove('active'); }
    door.addEventListener('mouseenter',preview); door.addEventListener('focus',preview);
    door.addEventListener('mouseleave',clear); door.addEventListener('blur',clear);
    door.addEventListener('click',function(){
      currentDoor=door; door.classList.add('open'); door.setAttribute('aria-expanded','true');
      var page=document.getElementById('inside-'+door.dataset.door); currentPage=page;
      setTimeout(function(){ page.hidden=false; requestAnimationFrame(function(){page.classList.add('show')});
        document.body.classList.add('inside-open'); page.scrollTop=0; },850);
    });
  });
  function back(){ if(!currentPage) return; currentPage.classList.remove('show');
    setTimeout(function(){ currentPage.hidden=true; document.body.classList.remove('inside-open');
      if(currentDoor){ currentDoor.classList.remove('open'); currentDoor.setAttribute('aria-expanded','false');
        currentDoor.scrollIntoView({behavior:'smooth',block:'center'}); } },350); }
  document.querySelectorAll('[data-back]').forEach(function(b){ b.addEventListener('click',back); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') back(); });
})();
