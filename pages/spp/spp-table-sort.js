/* Simple click-to-sort for static SPP data tables (Utility Documents caret style) */
(function () {
  function parseSortValue(text) {
    const clean = text.trim();
    // DD/MM/YYYY or DD/MM
    const dateMatch = clean.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
    if (dateMatch) {
      const d = parseInt(dateMatch[1], 10);
      const m = parseInt(dateMatch[2], 10);
      const y = dateMatch[3] ? parseInt(dateMatch[3], 10) : 2026;
      return { type: "num", val: y * 10000 + m * 100 + d };
    }
    // Numeric or size like "22 KB"
    const numMatch = clean.match(/^(-?\d+(?:\.\d+)?)\s*(kb|mb|gb|rs)?$/i);
    if (numMatch) {
      return { type: "num", val: parseFloat(numMatch[1]) };
    }
    return { type: "str", val: clean.toLowerCase() };
  }

  function initSortableTables() {
    const tables = document.querySelectorAll(".spp-page-content .user-table");
    tables.forEach(function (table) {
      const thead = table.querySelector("thead");
      const tbody = table.querySelector("tbody");
      if (!thead || !tbody) return;

      const headers = thead.querySelectorAll("th");
      headers.forEach(function (th, colIdx) {
        if (th.classList.contains("spp-actions-col")) return;
        th.classList.add("is-sortable");
        th.setAttribute("title", "Click to sort");

        // Append exact Phosphor caret-up-down icon if not present
        let icon = th.querySelector(".sort-icon");
        if (!icon) {
          icon = document.createElement("i");
          icon.className = "ph ph-caret-up-down sort-icon";
          th.appendChild(document.createTextNode(" "));
          th.appendChild(icon);
        }

        th.addEventListener("click", function () {
          const isAsc = th.classList.contains("sort-asc");
          headers.forEach(function (h) {
            h.classList.remove("sort-asc", "sort-desc");
            const ic = h.querySelector(".sort-icon");
            if (ic) ic.className = "ph ph-caret-up-down sort-icon";
          });

          const nextAsc = !isAsc;
          th.classList.add(nextAsc ? "sort-asc" : "sort-desc");
          icon.className = nextAsc
            ? "ph-bold ph-caret-up sort-icon"
            : "ph-bold ph-caret-down sort-icon";
          const dir = nextAsc ? 1 : -1;

          const rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
          rows.sort(function (a, b) {
            const cellA = a.children[colIdx] ? a.children[colIdx].textContent : "";
            const cellB = b.children[colIdx] ? b.children[colIdx].textContent : "";
            const vA = parseSortValue(cellA);
            const vB = parseSortValue(cellB);

            if (vA.type === "num" && vB.type === "num") {
              return (vA.val - vB.val) * dir;
            }
            if (vA.val < vB.val) return -1 * dir;
            if (vA.val > vB.val) return 1 * dir;
            return 0;
          });

          rows.forEach(function (row) {
            tbody.appendChild(row);
          });
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSortableTables);
  } else {
    initSortableTables();
  }
})();
