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

  var subject = encodeURIComponent(SUBJECT);
  var body = encodeURIComponent(BODY);
  var to = encodeURIComponent(EMAIL);
  var compose = {
    mailto: "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body,
    gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=" + to + "&su=" + subject + "&body=" + body,
    outlook: "https://outlook.office.com/mail/deeplink/compose?to=" + to + "&subject=" + subject + "&body=" + body
  };

  // Email buttons: a bare mailto: link does nothing when no email app is set up
  // (common with webmail and in-app browsers), so open a small panel instead.
  var dialog = document.getElementById("email-dialog");
  var status = dialog && dialog.querySelector(".dialog-status");
  var canDialog = dialog && typeof dialog.showModal === "function";

  document.querySelectorAll("[data-mailto]").forEach(function (a) {
    a.href = compose.mailto;
    if (!canDialog) return;
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (typeof setMenu === "function") setMenu(false);
      status.textContent = "";
      dialog.showModal();
    });
  });

  if (canDialog) {
    dialog.querySelectorAll("[data-compose]").forEach(function (a) {
      a.href = compose[a.getAttribute("data-compose")];
      a.addEventListener("click", function () {
        // Leave the panel open after "Email app" in case nothing is configured.
        if (a.getAttribute("data-compose") !== "mailto") dialog.close();
        else status.textContent = "If nothing opened, copy the address or use Gmail or Outlook.";
      });
    });
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });

    dialog.querySelector("[data-copy]").addEventListener("click", function () {
      copyText(EMAIL).then(function () {
        status.textContent = "Email address copied.";
      }, function () {
        selectAddress();
        status.textContent = "Press Ctrl+C (or ⌘C) to copy the selected address.";
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      dialog.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      ta.remove();
      ok ? resolve() : reject();
    });
  }
  function selectAddress() {
    var range = document.createRange();
    range.selectNodeContents(dialog.querySelector(".dialog-email"));
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  }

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
