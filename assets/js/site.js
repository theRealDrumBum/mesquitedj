(function () {
  "use strict";

  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-fixed", window.scrollY > 12);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      }
    });
  }

  var today = new Date();
  var iso = today.toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach(function (input) {
    if (!input.getAttribute("min")) input.setAttribute("min", iso);
  });

  var params = new URLSearchParams(window.location.search);
  ["event-date", "event-type", "venue", "name", "email", "phone", "guest-count", "message"].forEach(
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

  function deliveryConfirmed(data) {
    return !!(data && (data.success === true || data.success === "true"));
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
      if (status) {
        status.hidden = false;
        status.classList.remove("is-error");
        status.removeAttribute("role");
        status.textContent = "Sending your inquiry. This can take a minute.";
      }
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      var email = (form.querySelector('[name="email"]') || {}).value || "";
      var payload = {
        name: (form.querySelector('[name="name"]') || {}).value || "",
        email: email,
        phone: (form.querySelector('[name="phone"]') || {}).value || "",
        event_date: (form.querySelector('[name="event-date"]') || {}).value || "",
        venue: (form.querySelector('[name="venue"]') || {}).value || "",
        event_type: (form.querySelector('[name="event-type"]') || {}).value || "",
        guest_count: (form.querySelector('[name="guest-count"]') || {}).value || "",
        message: (form.querySelector('[name="message"]') || {}).value || "",
        _subject: (form.querySelector('[name="_subject"]') || {}).value || "Mesquite DJ Co date inquiry",
        _replyto: email,
        _template: "table",
        _captcha: "false",
        _honey: "",
      };

      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timer = controller ? window.setTimeout(function () { controller.abort(); }, 90000) : null;

      fetch("https://formsubmit.co/ajax/matt@mesquitedj.co", {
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
              var fail = new Error("submit failed");
              fail.formMessage = data && data.message ? String(data.message) : "";
              throw fail;
            }
            if (timer) window.clearTimeout(timer);
            successBox(form);
          });
        })
        .catch(function (err) {
          if (timer) window.clearTimeout(timer);
          var activation = err && err.formMessage && /activat/i.test(err.formMessage);
          showFormError(
            form,
            submit,
            submitLabel,
            activation
              ? "This did not send. Check matt@mesquitedj.co for an Activate Form email, including spam, click that link, then send again."
              : "Something did not send. Your note is still here. Email me at matt@mesquitedj.co or try again."
          );
        });
    });
  });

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
      ["event-date", "event-type", "venue", "name", "email", "phone", "guest-count", "message"].forEach(function (key) {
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
            phone: { type: "string", description: "Phone number" },
            "event-date": { type: "string", description: "Event date as YYYY-MM-DD" },
            venue: { type: "string", description: "Venue or city" },
            "event-type": { type: "string", description: "Kind of event" },
            "guest-count": { type: "string", description: "Approximate guest count" },
            message: { type: "string", description: "Note about the night" }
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
