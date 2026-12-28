const weddingDate = new Date("2027-06-26T15:00:00+02:00").getTime();

function tick() {
  const diff = Math.max(0, weddingDate - Date.now());

  const vals = {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60
  };

  for (const [id, val] of Object.entries(vals)) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val).padStart(2, "0");
  }
}

tick();
setInterval(tick, 1000);

// Mobile navigation
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation"
    );
  });

  nav.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    })
  );

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      toggle.focus();
    }
  });
}

// Formspree RSVP
const rsvpForm = document.getElementById("rsvp-form");

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = rsvpForm.querySelector('button[type="submit"]');
    if (!submitButton) return;

    submitButton.disabled = true;
    submitButton.textContent = "Sending your RSVP...";

    try {
      const response = await fetch("https://formspree.io/f/xyejkyvp", {
        method: "POST",
        body: new FormData(rsvpForm),
        headers: {
          Accept: "application/json"
        }
      });

      if (response.ok) {
        rsvpForm.reset();
        submitButton.textContent = "RSVP received ♡";

        let successMessage = document.getElementById("rsvp-success");
        if (!successMessage) {
          successMessage = document.createElement("p");
          successMessage.id = "rsvp-success";
          successMessage.setAttribute("role", "status");
          rsvpForm.appendChild(successMessage);
        }

        successMessage.textContent =
          "Thank you! Your RSVP has been sent to Lyden & Mishke ♡";
      } else {
        submitButton.textContent = "Something went wrong — try again";
        submitButton.disabled = false;
      }
    } catch (error) {
      submitButton.textContent = "Connection error — try again";
      submitButton.disabled = false;
    }
  });
}

// Scroll reveal animation
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll("main > section:not(.hero), footer");

if (!reducedMotion && "IntersectionObserver" in window) {
  revealElements.forEach(element => element.classList.add("reveal"));
  document.documentElement.classList.add("js-reveal");

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealElements.forEach(element => revealObserver.observe(element));
}

// Photo Book Gallery (auto-loads from GitHub folder: images/gallery/)
(function () {
  const GALLERY_FOLDER = "images/gallery";
  const GITHUB_OWNER = "Thecollectiveinkanddesign";
  const GITHUB_REPO = "Mish-Lyden";

  const openBookBtn = document.getElementById("open-book");
  const bookCoverImg = document.getElementById("book-cover-img");
  const bookCount = document.getElementById("book-count");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const btnClose = document.getElementById("lightbox-close");
  const btnPrev = document.getElementById("lightbox-prev");
  const btnNext = document.getElementById("lightbox-next");
  const tapPrev = document.getElementById("tap-prev");
  const tapNext = document.getElementById("tap-next");

  if (!openBookBtn || !lightbox || !lightboxImg) return;

  // Fallback cover so the book still opens before GitHub API responds
  let photos = ["images/couple.jpg"];
  let currentIndex = 0;

  // Auto-detect owner/repo if hosted on github.io, otherwise use repo constants
  const hostMatch = location.hostname.match(/^([^.]+)\.github\.io$/i);
  const pathParts = location.pathname.split("/").filter(Boolean);
  const owner = hostMatch ? hostMatch[1] : GITHUB_OWNER;
  const repo = hostMatch && pathParts.length ? pathParts[0] : GITHUB_REPO;

  function showPhoto(index) {
    if (!photos.length) return;
    currentIndex = (index + photos.length) % photos.length;
    lightboxImg.src = photos[currentIndex];
    lightboxCounter.textContent = `${currentIndex + 1} / ${photos.length}`;
  }

  function openBook() {
    showPhoto(0);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeBook() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openBookBtn.addEventListener("click", openBook);
  btnClose?.addEventListener("click", closeBook);
  btnPrev?.addEventListener("click", () => showPhoto(currentIndex - 1));
  btnNext?.addEventListener("click", () => showPhoto(currentIndex + 1));
  tapPrev?.addEventListener("click", () => showPhoto(currentIndex - 1));
  tapNext?.addEventListener("click", () => showPhoto(currentIndex + 1));

  lightbox.addEventListener("click", e => {
    if (e.target === lightbox) closeBook();
  });

  // Keyboard support (PC)
  document.addEventListener("keydown", e => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeBook();
    if (e.key === "ArrowLeft") showPhoto(currentIndex - 1);
    if (e.key === "ArrowRight") showPhoto(currentIndex + 1);
  });

  // Swipe support (Phone / Touch)
  let touchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    e => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );
  lightbox.addEventListener(
    "touchend",
    e => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) showPhoto(currentIndex + 1);
        else showPhoto(currentIndex - 1);
      }
    },
    { passive: true }
  );

  // Fetch all images from the GitHub folder automatically
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${GALLERY_FOLDER}`;
  fetch(apiUrl)
    .then(res => (res.ok ? res.json() : []))
    .then(files => {
      if (!Array.isArray(files)) return;
      const imageUrls = files
        .filter(file => file && file.type === "file" && /\.(jpe?g|png|webp|gif)$/i.test(file.name))
        .map(file => file.download_url)
        .filter(Boolean);

      if (imageUrls.length) {
        photos = imageUrls;
        if (bookCoverImg) bookCoverImg.src = imageUrls[0];
        if (bookCount) bookCount.textContent = `${imageUrls.length} photos · Tap to open ↗`;
      }
    })
    .catch(() => {});
})();