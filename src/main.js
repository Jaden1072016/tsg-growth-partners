// TSG Growth Partners — small progressive enhancements. The page works without JS.
(function () {
  var EMAIL = "principal@tsggrowth.com";
  var SUBJECT = "Growth conversation";
  var BODY = [
    "Hi TSG,",
    "",
    "What we sell:",
    "Where we operate:",
    "Customers we want to reach:",
    "",
    "Thanks,"
  ].join("\n");

  // Pre-fill email links with a short subject and prompts.
  var href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(SUBJECT) +
    "&body=" + encodeURIComponent(BODY);
  document.querySelectorAll("[data-mailto]").forEach(function (a) { a.href = href; });

  // Current year in the footer.
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile menu.
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 821px)").addEventListener("change", function (mq) {
    if (mq.matches) setMenu(false);
  });

  // Header hairline once the page scrolls.
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Copy email address (only shown where the Clipboard API exists).
  var copyBtn = document.querySelector("[data-copy]");
  var status = document.querySelector(".copy-status");
  if (copyBtn && navigator.clipboard && window.isSecureContext) {
    copyBtn.hidden = false;
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(copyBtn.getAttribute("data-copy")).then(function () {
        status.textContent = "Email address copied.";
      }, function () {
        status.textContent = "Couldn’t copy. The address is " + EMAIL + ".";
      });
    });
  }

  // Gentle reveal on scroll, skipped for reduced-motion users.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }
})();
