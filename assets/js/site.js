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

  function successBox(form) {
    var wrap = form.closest(".form-wrap, .date-card") || form;
    wrap.classList.add("is-success");
    var live = wrap.querySelector("[data-success]");
    if (live) live.focus();
  }

  document.querySelectorAll("form[data-booking]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm(form)) {
        var firstBad = form.querySelector(".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea");
        if (firstBad) firstBad.focus();
        return;
      }

      var action = form.getAttribute("action") || "";
      if (action.indexOf("YOUR_FORM_ID") !== -1) {
        successBox(form);
        return;
      }

      var data = new FormData(form);
      fetch(action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      })
        .then(function (res) {
          if (!res.ok) throw new Error("submit failed");
          successBox(form);
        })
        .catch(function () {
          var status = form.querySelector("[data-form-status]");
          if (status) {
            status.hidden = false;
            status.textContent = "Something did not send. Email me at matt@mesquitedj.co or try again.";
          }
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
})();
