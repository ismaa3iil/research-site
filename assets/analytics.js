// Privacy-friendly visitor & interest tracking for ismaa3iil.fyi (GoatCounter).
(function () {
  var GOATCOUNTER_CODE = "ismaa3iil";
  if (!GOATCOUNTER_CODE) return;

  var base = "https://" + GOATCOUNTER_CODE + ".goatcounter.com";

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", base + "/count");
  document.head.appendChild(s);

  function sendEvent(path, title) {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: path, title: title, event: true });
    }
  }

  // Track visitor interests: YouTube lectures/playlists, PDF papers, and interactive Explorers.
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var label = (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);
    if (/youtube\.com|youtu\.be/i.test(href)) {
      sendEvent("interest/youtube/" + href.replace(/^https?:\/\//, "").slice(0, 80), "YouTube: " + label);
    } else if (/\.pdf(\?|$)/i.test(href)) {
      var pdfName = href.replace(/^.*\//, "").split("?")[0];
      sendEvent("interest/pdf/" + pdfName, "PDF: " + pdfName);
    } else if (/explorer/i.test(href)) {
      var expPath = href.replace(/^https?:\/\/[^/]+/, "").slice(0, 80);
      sendEvent("interest/explorer/" + expPath, "Explorer: " + label);
    }
  });

  // Visible visitor counter badge in the homepage footer.
  // Requires "Allow adding visitor counts on your website" enabled in GoatCounter Settings.
  var badge = document.getElementById("site-visitor-count");
  if (badge && typeof fetch === "function") {
    fetch(base + "/counter/TOTAL.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.count != null) {
          badge.textContent = "Visitors: " + data.count;
          badge.hidden = false;
        }
      })
      .catch(function () {});
  }
})();
