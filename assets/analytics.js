// Privacy-friendly visitor & interest tracking for ismaa3iil.fyi (GoatCounter).
// To activate: set GOATCOUNTER_CODE to your site code (e.g. "ismaa3iil" for ismaa3iil.goatcounter.com).
(function () {
  var GOATCOUNTER_CODE = "";
  if (!GOATCOUNTER_CODE) return;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + GOATCOUNTER_CODE + ".goatcounter.com/count");
  document.head.appendChild(s);

  function sendEvent(path, title) {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: path, title: title, event: true });
    }
  }

  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/youtube\.com|youtu\.be/i.test(href)) {
      sendEvent("interest/youtube/" + href.replace(/^https?:\/\//, "").slice(0, 80), "YouTube: " + a.textContent.trim().slice(0, 60));
    } else if (/\.pdf(\?|$)/i.test(href)) {
      sendEvent("interest/pdf/" + href.replace(/^.*\//, "").split("?")[0], "PDF: " + href.replace(/^.*\//, "").split("?")[0]);
    } else if (/explorer/i.test(href)) {
      sendEvent("interest/explorer/" + href.replace(/^https?:\/\/[^/]+/, "").slice(0, 80), "Explorer: " + a.textContent.trim().slice(0, 60));
    }
  });
})();
