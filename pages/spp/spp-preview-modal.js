/* Reusable A4 Print Preview Modal Controller (HTML lives statically in each page) */
(function () {
  var previewRegex = /(indent_print_preview|bom_print_preview|tr_print_preview|inspection_print_preview)\.html(\?[^'"]*)?/i;

  function isModalMode() {
    return new URLSearchParams(window.location.search).get("modal") === "1";
  }

  // If opened inside the preview modal iframe, hide chrome and show clean A4 sheet only
  if (isModalMode()) {
    document.documentElement.classList.add("spp-preview-embedded");
    return;
  }

  function getTitleFromUrl(url) {
    if (url.indexOf("bom_print_preview") !== -1) return "BOM Print Preview";
    if (url.indexOf("tr_print_preview") !== -1) return "Technical Recommendation Preview";
    if (url.indexOf("inspection_print_preview") !== -1) return "Inspection Report Preview";
    return "Indent Request Print Preview";
  }

  function bindModalEvents() {
    var overlay = document.getElementById("spp-print-preview-modal");
    if (!overlay || overlay.dataset.bound === "1") return;
    overlay.dataset.bound = "1";

    function close() {
      overlay.classList.remove("is-open");
      var frame = document.getElementById("spp-preview-frame");
      if (frame) frame.src = "about:blank";
    }

    var closeX = document.getElementById("spp-preview-close");
    var closeBtn = document.getElementById("spp-preview-close-btn");
    if (closeX) closeX.addEventListener("click", close);
    if (closeBtn) closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) close();
    });
  }

  window.openSppPrintPreview = function (url, customTitle) {
    var overlay = document.getElementById("spp-print-preview-modal");
    var frame = document.getElementById("spp-preview-frame");
    var titleEl = document.getElementById("spp-preview-title");
    if (!overlay || !frame) {
      window.location.href = url;
      return;
    }

    bindModalEvents();
    var sep = url.indexOf("?") === -1 ? "?" : "&";
    if (titleEl) titleEl.textContent = customTitle || getTitleFromUrl(url);
    frame.src = url + sep + "modal=1";
    overlay.classList.add("is-open");
  };

  // Intercept clicks on print preview links/buttons
  document.addEventListener(
    "click",
    function (e) {
      var target = e.target.closest("a[href], button[onclick]");
      if (!target) return;

      if (target.tagName === "A") {
        var href = target.getAttribute("href") || "";
        if (previewRegex.test(href)) {
          e.preventDefault();
          e.stopPropagation();
          window.openSppPrintPreview(href, target.getAttribute("title") || target.textContent.trim());
        }
      } else if (target.tagName === "BUTTON") {
        var oc = target.getAttribute("onclick") || "";
        var m = oc.match(previewRegex);
        if (m) {
          e.preventDefault();
          e.stopPropagation();
          window.openSppPrintPreview(m[0], target.getAttribute("title") || "");
        }
      }
    },
    true
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindModalEvents);
  } else {
    bindModalEvents();
  }
})();
