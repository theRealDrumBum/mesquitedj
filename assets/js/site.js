(function () {
  "use strict";

  // GA4 / GTM events. gtag is defined as a dataLayer push on every page, so
  // these never throw when a measurement ID is missing from the container.
  function pagePath() {
    return window.location.pathname || "/";
  }

  function trackEvent(name, params) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", name, params || {});
      }
    } catch (err) {
      /* no-op */
    }
  }

  document.addEventListener("click", function (event) {
    var el = event.target && event.target.closest
      ? event.target.closest("a, button, [data-track]")
      : null;
    if (!el) return;

    var trackName = el.getAttribute("data-track");
    if (trackName === "guide_card_click") {
      trackEvent("guide_card_click", {
        page_path: pagePath(),
        guide_slug: el.getAttribute("data-guide-slug") || "",
        guide_status: el.getAttribute("data-guide-status") || "",
        link_location: el.getAttribute("data-link-location") || "guide_card"
      });
      return;
    }
    if (trackName === "spotify_click") {
      trackEvent("spotify_click", {
        page_path: pagePath(),
        playlist_name: el.getAttribute("data-playlist-name") || "",
        link_location: el.getAttribute("data-link-location") || "spotify"
      });
      return;
    }
    if (trackName === "check_date_click") {
      trackEvent("check_date_click", {
        page_path: pagePath(),
        link_location: el.getAttribute("data-link-location") || "check_date"
      });
      return;
    }

    var href = (el.getAttribute("href") || "").trim();
    if (href.indexOf("tel:") === 0 || trackName === "click_call") {
      trackEvent("click_call", {
        page_path: pagePath(),
        link_location: el.getAttribute("data-link-location") || "tel"
      });
      return;
    }
    if (href.indexOf("mailto:") === 0 || trackName === "click_email") {
      trackEvent("click_email", {
        page_path: pagePath(),
        link_location: el.getAttribute("data-link-location") || "mailto"
      });
      return;
    }
    if (/instagram\.com/i.test(href) || trackName === "click_instagram") {
      trackEvent("click_instagram", {
        page_path: pagePath(),
        link_location: el.getAttribute("data-link-location") || "instagram"
      });
    }
  });

  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-fixed", window.scrollY > 12);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeDrops() {
    document.querySelectorAll("[data-nav-drop]").forEach(function (drop) {
      drop.classList.remove("is-open");
      var btn = drop.querySelector("[data-nav-drop-toggle]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function closeMobileNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    closeDrops();
  }

  function siteBase() {
    var script = document.querySelector('script[src*="assets/js/site.js"]');
    var src = script ? script.getAttribute("src") || "" : "";
    var idx = src.indexOf("assets/js/site.js");
    if (idx === -1) return "/";
    return src.slice(0, idx);
  }

  function localHref(path) {
    var base = siteBase();
    if (path === "/") {
      if (base === "/") return "/";
      if (base === "") return "./";
      return base;
    }
    var rest = path.replace(/^\//, "");
    if (base === "/") return "/" + rest;
    return base + rest;
  }

  function navPagePath() {
    var path = window.location.pathname || "/";
    var script = document.querySelector('script[src*="assets/js/site.js"]');
    if (script && script.src) {
      var root = script.src.split("?")[0];
      var idx = root.indexOf("assets/js/site.js");
      if (idx !== -1) {
        var rootPath = root.slice(0, idx).replace(/^https?:\/\/[^/]+/, "");
        if (rootPath && rootPath !== "/" && path.indexOf(rootPath) === 0) {
          path = path.slice(rootPath.length) || "/";
          if (path.charAt(0) !== "/") path = "/" + path;
        }
      }
    }
    path = path.replace(/\/index\.html$/i, "/");
    if (path !== "/404.html" && path.length > 1 && path.charAt(path.length - 1) !== "/") path += "/";
    return path;
  }

  function currentNavMatch() {
    var path = navPagePath();
    if (path === "/" || path === "/404.html") return path === "/" ? "home" : "";
    if (
      path === "/weddings/" ||
      path === "/austin-wedding-dj/" ||
      path === "/dripping-springs-wedding-dj/" ||
      path === "/hill-country-wedding-dj/" ||
      path === "/new-braunfels-wedding-dj/" ||
      path === "/round-rock-wedding-dj/"
    ) {
      return "weddings";
    }
    if (path === "/parties/" || path === "/corporate-dj-austin/") return "parties";
    if (path === "/lessons/") return "lessons";
    if (path === "/gallery/") return "gallery";
    if (path === "/about/") return "about";
    if (path === "/contact/") return "contact";
    if (path === "/venues/") return "venues";
    if (
      path === "/wedding-music-guide/" ||
      path === "/first-dance-songs-austin-wedding/" ||
      path === "/wedding-dj-timeline-austin/" ||
      path === "/wedding-mc-and-timeline/" ||
      path === "/wedding-processional-songs/" ||
      path === "/wedding-recessional-songs/"
    ) {
      return "music";
    }
    return "";
  }

  function markCurrentNav(root) {
    var match = currentNavMatch();
    if (!match || !root) return;
    var link = root.querySelector('[data-nav-match="' + match + '"]');
    if (link) link.setAttribute("aria-current", "page");
    if (navPagePath() === "/wedding-music-guide/") {
      var drop = root.querySelector("[data-nav-drop]");
      var btn = drop ? drop.querySelector("[data-nav-drop-toggle]") : null;
      if (drop) drop.classList.add("is-current");
      if (btn) btn.setAttribute("aria-current", "true");
    }
  }

  function rewriteNavLinks(root) {
    if (!root) return;
    root.querySelectorAll("a[href]").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) === "/") link.setAttribute("href", localHref(href));
    });
  }

  function bindNav() {
    nav = document.querySelector("[data-nav]");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
        if (open) closeDrops();
      });

      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) closeMobileNav();
      });
    }

    document.querySelectorAll("[data-nav-drop]").forEach(function (drop) {
      var btn = drop.querySelector("[data-nav-drop-toggle]");
      if (!btn) return;
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        var open = drop.classList.contains("is-open");
        closeDrops();
        if (!open) {
          drop.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function loadSharedNav(done) {
    var host = document.querySelector("[data-nav][data-include-nav]");
    if (!host) {
      done();
      return;
    }
    var script = document.querySelector('script[src*="assets/js/site.js"]');
    var src = script ? script.getAttribute("src") || "" : "";
    var q = src.indexOf("?");
    var version = q === -1 ? "" : src.slice(q);
    fetch(siteBase() + "includes/site-nav.html" + version, { credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok) throw new Error("nav");
        return res.text();
      })
      .then(function (html) {
        host.innerHTML = html;
        rewriteNavLinks(host);
        markCurrentNav(host);
      })
      .catch(function () {})
      .then(done);
  }

  loadSharedNav(bindNav);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeDrops();
      closeMobileNav();
    }
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest("[data-nav-drop]")) closeDrops();
  });

  var today = new Date();
  var iso = today.toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach(function (input) {
    if (!input.getAttribute("min")) input.setAttribute("min", iso);
  });

  // Inquiry fields that can be prefilled from the URL or by a WebMCP tool.
  var PREFILL_FIELDS = ["event-date", "event-type", "venue", "name", "email", "phone", "guest-count", "budget", "heard-from", "message"];

  var params = new URLSearchParams(window.location.search);
  PREFILL_FIELDS.forEach(
    function (key) {
      var val = params.get(key);
      if (!val) return;
      document.querySelectorAll('[name="' + key + '"]').forEach(function (el) {
        el.value = val;
      });
    }
  );

  document.querySelectorAll("[data-jump-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      var targetSel = form.getAttribute("data-jump-form");
      var target = targetSel ? document.querySelector(targetSel) : null;
      if (!target) return;
      event.preventDefault();
      ["event-date", "event-type", "venue"].forEach(function (name) {
        var from = form.querySelector('[name="' + name + '"]');
        var to = target.querySelector('[name="' + name + '"]');
        if (from && to && from.value) to.value = from.value;
      });
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      var nameField = target.querySelector('[name="name"]');
      if (nameField) nameField.focus();
    });
  });

  function emailOk(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function phoneOk(value) {
    var digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }

  function showError(field, on) {
    field.classList.toggle("is-invalid", on);
    var input = field.querySelector("input, select, textarea");
    if (input) input.setAttribute("aria-invalid", on ? "true" : "false");
  }

  function validateForm(form) {
    var ok = true;
    form.querySelectorAll(".field").forEach(function (field) {
      var input = field.querySelector("input, select, textarea");
      if (!input || input.type === "hidden" || input.name === "_gotcha") return;
      var value = (input.value || "").trim();
      var invalid = false;
      if (input.hasAttribute("required") && !value) invalid = true;
      if (input.type === "email" && value && !emailOk(value)) invalid = true;
      if (input.type === "tel" && value && !phoneOk(value)) invalid = true;
      if (input.type === "number" && value) {
        var n = Number(value);
        if (!Number.isFinite(n) || n < 1) invalid = true;
      }
      if (input.type === "date" && value && input.min && value < input.min) invalid = true;
      showError(field, invalid);
      if (invalid) ok = false;
    });
    return ok;
  }

  function formWrap(form) {
    return form.closest(".form-wrap, .date-card") || form;
  }

  function clearSuccess(form) {
    formWrap(form).classList.remove("is-success");
  }

  function successBox(form) {
    var wrap = formWrap(form);
    wrap.classList.add("is-success");
    var live = wrap.querySelector("[data-success]");
    if (live) live.focus();
  }

  function showFormError(form, submit, submitLabel, message) {
    clearSuccess(form);
    if (submit) {
      submit.disabled = false;
      submit.textContent = submitLabel || "Send inquiry";
    }
    var status = form.querySelector("[data-form-status]");
    if (status) {
      status.hidden = false;
      status.classList.add("is-error");
      status.setAttribute("role", "alert");
      status.textContent = message;
    }
  }

  // Web3Forms relays each inquiry to matt@mesquitedj.co. The access key is a
  // public alias for that inbox, not a password, so it lives in the page HTML.
  var INQUIRY_ENDPOINT = "https://api.web3forms.com/submit";
  var SEND_FAILED = "Something did not send. Your note is still here. Email me at matt@mesquitedj.co or try again.";

  function accessKeyOk(value) {
    return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
  }

  function deliveryConfirmed(data) {
    return !!(data && data.success === true);
  }

  document.querySelectorAll("form[data-booking]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearSuccess(form);
      if (!validateForm(form)) {
        var firstBad = form.querySelector(".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea");
        if (firstBad) firstBad.focus();
        return;
      }

      var submit = form.querySelector('[type="submit"]');
      var status = form.querySelector("[data-form-status]");
      var submitLabel = submit ? submit.textContent : "";
      var honey = form.querySelector('[name="_gotcha"]');
      if (honey && honey.value.trim()) {
        showFormError(form, submit, submitLabel, "Something did not send. Email me at matt@mesquitedj.co or try again.");
        return;
      }
      var accessKey = ((form.querySelector('[name="access_key"]') || {}).value || "").trim();
      if (!accessKeyOk(accessKey)) {
        showFormError(form, submit, submitLabel, SEND_FAILED);
        return;
      }
      if (status) {
        status.hidden = false;
        status.classList.remove("is-error");
        status.removeAttribute("role");
        status.textContent = "Sending your inquiry.";
      }
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      var email = (form.querySelector('[name="email"]') || {}).value || "";
      var payload = {
        access_key: accessKey,
        subject: (form.querySelector('[name="subject"]') || {}).value || "Mesquite DJ Co date inquiry",
        name: (form.querySelector('[name="name"]') || {}).value || "",
        email: email,
        phone: (form.querySelector('[name="phone"]') || {}).value || "",
        event_date: (form.querySelector('[name="event-date"]') || {}).value || "",
        venue: (form.querySelector('[name="venue"]') || {}).value || "",
        event_type: (form.querySelector('[name="event-type"]') || {}).value || "",
        guest_count: (form.querySelector('[name="guest-count"]') || {}).value || "",
        budget_range: (form.querySelector('[name="budget"]') || {}).value || "",
        heard_from: (form.querySelector('[name="heard-from"]') || {}).value || "",
        message: (form.querySelector('[name="message"]') || {}).value || "",
      };
      // Phone, budget, how they heard, and message are optional. Leave blank
      // ones out so the email only lists what the person filled in.
      ["phone", "budget_range", "heard_from", "message"].forEach(function (key) {
        if (!String(payload[key]).trim()) delete payload[key];
      });

      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timer = controller ? window.setTimeout(function () { controller.abort(); }, 20000) : null;

      fetch(INQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      })
        .then(function (res) {
          return res.text().then(function (text) {
            var data = null;
            try { data = JSON.parse(text); } catch (err) { data = null; }
            if (!res.ok || !deliveryConfirmed(data)) {
              throw new Error("submit failed");
            }
            if (timer) window.clearTimeout(timer);
            successBox(form);
            // Fire only after confirmed delivery, never on click.
            trackEvent("generate_lead", {
              page_path: pagePath(),
              link_location: "booking_form"
            });
          });
        })
        .catch(function () {
          if (timer) window.clearTimeout(timer);
          showFormError(form, submit, submitLabel, SEND_FAILED);
        });
    });
  });

  // Sticky mobile bar (Call / Check your date). It slides away whenever an
  // inquiry form is on screen or has focus, so it cannot cover the send button.
  var mobileBar = document.querySelector("[data-mobile-bar]");
  if (mobileBar) {
    var barForms = document.querySelectorAll("form[data-booking], form.date-card");
    if (barForms.length && "IntersectionObserver" in window) {
      var formsInView = [];
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var at = formsInView.indexOf(entry.target);
          if (entry.isIntersecting && at === -1) formsInView.push(entry.target);
          if (!entry.isIntersecting && at !== -1) formsInView.splice(at, 1);
        });
        mobileBar.classList.toggle("is-hidden", formsInView.length > 0);
      });
      barForms.forEach(function (form) {
        barObserver.observe(form);
      });
    }
    document.addEventListener("focusin", function (event) {
      var inForm = event.target && event.target.closest && event.target.closest("form");
      mobileBar.classList.toggle("is-typing", !!inForm);
    });
    document.addEventListener("focusout", function () {
      mobileBar.classList.remove("is-typing");
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
      });
      document.querySelectorAll("[data-event-kind]").forEach(function (card) {
        var kind = card.getAttribute("data-event-kind");
        card.hidden = filter !== "all" && kind !== filter;
      });
    });
  });

  // WebMCP: register tools if the browser supports them. Must never throw on
  // pages that do not. navigator.modelContext is the assignment API; document
  // is the current Chrome surface. Forms also use toolname / tooldescription.
  (function registerWebMcp() {
    var webMcpContexts = function () {
      var list = [];
      try {
        if (typeof navigator !== "undefined" && navigator.modelContext) {
          list.push(navigator.modelContext);
        }
      } catch (err) {}
      try {
        if (typeof document !== "undefined" && document.modelContext && list.indexOf(document.modelContext) === -1) {
          list.push(document.modelContext);
        }
      } catch (err) {}
      return list;
    };

    var fillNamedFields = function (root, values) {
      Object.keys(values).forEach(function (name) {
        if (values[name] == null || values[name] === "") return;
        root.querySelectorAll('[name="' + name + '"]').forEach(function (el) {
          el.value = values[name];
        });
      });
    };

    var applyInquiry = function (values) {
      values = values || {};
      var booking = document.querySelector("form[data-booking]");
      if (booking) {
        fillNamedFields(booking, values);
        var wrap = document.getElementById("booking-form") || booking;
        if (wrap && wrap.scrollIntoView) {
          wrap.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        var nameField = booking.querySelector('[name="name"]');
        if (nameField) nameField.focus();
        return "Filled the inquiry form on this page. It is not sent until a person submits it. Matt replies within 24 hours at matt@mesquitedj.co or (512) 522-3386.";
      }
      var params = new URLSearchParams();
      PREFILL_FIELDS.forEach(function (key) {
        if (values[key]) params.set(key, String(values[key]));
      });
      var qs = params.toString();
      window.location.href = "/contact/" + (qs ? "?" + qs : "");
      return "Opening the contact page to start an inquiry. Matt replies within 24 hours at matt@mesquitedj.co or (512) 522-3386.";
    };

    var registerOne = function (ctx, tool) {
      if (!ctx || typeof ctx.registerTool !== "function") return;
      try {
        var result = ctx.registerTool(tool);
        if (result && typeof result.catch === "function") result.catch(function () {});
      } catch (err) {}
    };

    try {
      var checkDateTool = {
        name: "check_date",
        description: "Check a date with Mesquite DJ Co, an Austin wedding and party DJ. Use when someone wants to know if a night is open.",
        inputSchema: {
          type: "object",
          properties: {
            "event-date": { type: "string", description: "Event date as YYYY-MM-DD" },
            "event-type": { type: "string", description: "Kind of event" },
            venue: { type: "string", description: "Venue name or city" }
          },
          required: ["event-date"]
        },
        execute: function (input) {
          return applyInquiry(input || {});
        }
      };

      var sendInquiryTool = {
        name: "send_inquiry",
        description: "Start a booking inquiry for Mesquite DJ Co. Fills the form. Does not send until a person submits.",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string", description: "Person inquiring" },
            email: { type: "string", description: "Reply email" },
            phone: { type: "string", description: "Phone number. Optional." },
            "event-date": { type: "string", description: "Event date as YYYY-MM-DD" },
            venue: { type: "string", description: "Venue or city" },
            "event-type": { type: "string", description: "Kind of event" },
            "guest-count": { type: "string", description: "Approximate guest count" },
            budget: { type: "string", description: "Budget range. Optional. One of: $1,500-$2,000, $2,000-$2,500, $2,500-$3,500, $3,500+, Not sure." },
            "heard-from": { type: "string", description: "How the person heard about Mesquite DJ Co. Optional." },
            message: { type: "string", description: "Note about the night. Optional." }
          },
          required: ["event-date"]
        },
        execute: function (input) {
          return applyInquiry(input || {});
        }
      };

      webMcpContexts().forEach(function (ctx) {
        registerOne(ctx, checkDateTool);
        registerOne(ctx, sendInquiryTool);
      });
    } catch (err) {}
  })();
})();
