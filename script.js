// Replace with the real WhatsApp number (country code + number, digits only).
const WA_NUMBER = "919999999999";
const WA_DEFAULT = "Hi, I'm interested in Launchpad 60 for my business.";

const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

document.documentElement.classList.add("js");

// Header and sticky-bar WhatsApp buttons open chat directly; the form section handles the rest.
document.querySelectorAll("[data-wa]").forEach((el) => {
  el.addEventListener("click", (event) => {
    if (el.closest(".top") || el.closest(".sticky") || el.closest(".hero")) {
      event.preventDefault();
      window.open(waLink(WA_DEFAULT), "_blank", "noopener");
    }
  });
});

// Receipt lines appear one by one when scrolled into view.
const receipt = document.getElementById("receipt");
if (receipt) {
  const lines = receipt.querySelectorAll(".receipt-lines li");
  lines.forEach((line, i) => { line.style.transitionDelay = `${i * 90}ms`; });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          receipt.classList.add("in");
          io.disconnect();
        }
      });
    }, { threshold: 0.3 });
    io.observe(receipt);
  } else {
    receipt.classList.add("in");
  }
}

// Lead form: validate, then open WhatsApp with the details filled in.
const form = document.getElementById("lead-form");
if (form) {
  const fields = [
    { id: "name", valid: (v) => v.trim().length > 1 },
    { id: "phone", valid: (v) => /^\d{10}$/.test(v.replace(/[\s-]/g, "")) },
    { id: "biz", valid: (v) => v.trim().length > 1 },
  ];

  const setError = (id, show) => {
    const input = document.getElementById(id);
    const msg = document.getElementById(`${id}-err`);
    input.setAttribute("aria-invalid", show ? "true" : "false");
    if (show) input.setAttribute("aria-describedby", `${id}-err`);
    else input.removeAttribute("aria-describedby");
    msg.hidden = !show;
  };

  fields.forEach(({ id, valid }) => {
    document.getElementById(id).addEventListener("blur", (e) => {
      if (e.target.value) setError(id, !valid(e.target.value));
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstBad = null;
    fields.forEach(({ id, valid }) => {
      const ok = valid(document.getElementById(id).value);
      setError(id, !ok);
      if (!ok && !firstBad) firstBad = id;
    });
    if (firstBad) {
      document.getElementById(firstBad).focus();
      return;
    }
    const name = form.name.value.trim();
    const phone = form.phone.value.replace(/[\s-]/g, "");
    const biz = form.biz.value.trim();
    const text = `Hi, I'm ${name}. I run a ${biz} and I'm interested in Launchpad 60. My WhatsApp number is ${phone}.`;
    window.open(waLink(text), "_blank", "noopener");
  });
}

// Offers page: "Ask about this offer" opens WhatsApp naming the offer.
document.querySelectorAll("[data-offer]").forEach((el) => {
  el.addEventListener("click", (event) => {
    event.preventDefault();
    const text = `Hi, I'm interested in ${el.dataset.offer} from Sevra.in. Can you share the details?`;
    window.open(waLink(text), "_blank", "noopener");
  });
});

// Offers page: filter chips.
const chips = document.querySelectorAll(".chip");
if (chips.length) {
  const offers = document.querySelectorAll(".offer");
  const status = document.getElementById("filter-status");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      offers.forEach((offer) => {
        const match = key === "all" || offer.dataset.cats.split(" ").includes(key);
        offer.hidden = !match;
        if (match) shown += 1;
      });
      status.textContent = `${shown} of ${offers.length} offers shown.`;
    });
  });
}
