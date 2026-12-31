// Keep the original homepage fragment URLs useful after the redesign.
const originalHomeLinks = new Map([
  ["coastal-integrals", "/coastal-land-integral-explorer/"],
  ["quran-patterns", "/quran-patterns-explorer/"],
  ["dawani-craig", "/dawani-craig-explorer/"],
  ["mudawwana", "/mudawwana/"],
  ["isnad-explorer", "/isnad-explorer/"],
  ["salat-fiqh", "/salat-fiqh-explorer/"],
  ["historical-qibla", "/qibla-explorer/"],
  ["prayer-models", "/prayer-explorer/"],
  ["al-wahbeh", "/al-wahbeh/"],
  ["triangle-center-rankings", "/Triangle-Centers-Ranking/explorer/"],
  ["attractive-centers", "/attractive-centers/"],
  ["tajweed-study", "/tajweed-measure/"],
]);

function followOriginalHomeLink() {
  const target = originalHomeLinks.get(window.location.hash.slice(1));
  if (target) window.location.replace(target);
}

followOriginalHomeLink();
window.addEventListener("hashchange", followOriginalHomeLink);
