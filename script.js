const weddingDate = new Date("2026-09-12T16:00:00");
const googleSheetUrl = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

const countdownValues = {
  days: document.querySelector('[data-countdown="days"]'),
  hours: document.querySelector('[data-countdown="hours"]'),
  minutes: document.querySelector('[data-countdown="minutes"]'),
  seconds: document.querySelector('[data-countdown="seconds"]'),
};

function updateCountdown() {
  const now = new Date();
  const distance = Math.max(weddingDate.getTime() - now.getTime(), 0);
  const seconds = Math.floor(distance / 1000);

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  countdownValues.days.textContent = days;
  countdownValues.hours.textContent = String(hours).padStart(2, "0");
  countdownValues.minutes.textContent = String(minutes).padStart(2, "0");
  countdownValues.seconds.textContent = String(remainingSeconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  {
    root: null,
    rootMargin: "0px 0px -10% 0px",
    threshold: 0.14,
  }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const heroBackground = document.querySelector(".hero__background");

function updateHeroParallax() {
  if (!heroBackground || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const offset = Math.min(window.scrollY * 0.16, 90);
  heroBackground.style.setProperty("--hero-parallax", `${offset}px`);
}

window.addEventListener("scroll", updateHeroParallax, { passive: true });
updateHeroParallax();

const form = document.getElementById("rsvpForm");
const guestCount = document.getElementById("guestCount");
const submitButton = document.getElementById("submitButton");
const formStatus = document.getElementById("formStatus");
const successCard = document.getElementById("successCard");

function syncGuestCount() {
  const selectedAttendance = form.querySelector('input[name="attendance"]:checked');

  if (!selectedAttendance) {
    return;
  }

  if (selectedAttendance.value === "Regretfully Declining") {
    guestCount.value = 0;
    guestCount.disabled = true;
    guestCount.required = false;
  }

  if (selectedAttendance.value === "Joyfully Accepting") {
    guestCount.disabled = false;
    guestCount.required = true;
    guestCount.value = "";
  }
}

form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
  radio.addEventListener("change", syncGuestCount);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  data.submittedAt = new Date().toISOString();

  if (guestCount.disabled) {
    data.guestCount = "0";
  }

  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  formStatus.textContent = "";

  try {
    if (googleSheetUrl === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE") {
      await new Promise((resolve) => {
        setTimeout(resolve, 700);
      });
    } else {
      const response = await fetch(googleSheetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("RSVP submission failed.");
      }
    }

    form.classList.add("is-hidden");
    window.setTimeout(() => {
      form.hidden = true;
      successCard.hidden = false;
    }, 450);
  } catch (error) {
    formStatus.textContent = "We couldn't send your RSVP. Please try again.";
    submitButton.disabled = false;
    submitButton.textContent = "Send RSVP";
  }
});

const musicToggle = document.getElementById("musicToggle");
const weddingMusic = document.getElementById("weddingMusic");

musicToggle.addEventListener("click", async () => {
  if (weddingMusic.paused) {
    try {
      await weddingMusic.play();
      musicToggle.classList.add("is-playing");
      musicToggle.setAttribute("aria-label", "Pause music");
      musicToggle.setAttribute("aria-pressed", "true");
    } catch (error) {
      musicToggle.setAttribute("aria-label", "Music unavailable");
    }
  } else {
    weddingMusic.pause();
    musicToggle.classList.remove("is-playing");
    musicToggle.setAttribute("aria-label", "Play music");
    musicToggle.setAttribute("aria-pressed", "false");
  }
});

weddingMusic.addEventListener("ended", () => {
  musicToggle.classList.remove("is-playing");
  musicToggle.setAttribute("aria-label", "Play music");
  musicToggle.setAttribute("aria-pressed", "false");
});
