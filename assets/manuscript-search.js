const searchForm = document.querySelector('form[role="search"]');
const query = document.getElementById("query");
const subject = document.getElementById("subject");
const language = document.getElementById("language");
const statusLine = document.getElementById("result-count");
const emptyMessage = document.getElementById("no-results");
const filters = [query, subject, language];

function normalize(text) {
  return text.normalize("NFKD")
    .replace(/\p{M}|\u0640/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const results = Array.from(document.querySelectorAll(".result-row"), row => ({
  row,
  subjects: row.dataset.subject.split(" "),
  language: row.dataset.language,
  searchText: normalize(row.textContent + " " + row.dataset.keywords),
}));

function readLocation() {
  const params = new URLSearchParams(window.location.search);
  for (const control of filters) {
    control.value = params.get(control.name) || "";
    if (control.tagName === "SELECT" && control.selectedIndex === -1) control.value = "";
  }
}

function updateResults(updateLocation = false) {
  const words = normalize(query.value).split(" ").filter(Boolean);
  let visibleCount = 0;
  for (const {row, subjects, language: entryLanguage, searchText} of results) {
    const matches = (!subject.value || subjects.includes(subject.value))
      && (!language.value || entryLanguage === language.value)
      && words.every(word => searchText.includes(word));
    row.hidden = !matches;
    if (matches) visibleCount++;
  }
  statusLine.textContent = visibleCount === results.length
    ? visibleCount + " documents"
    : visibleCount + " of " + results.length + " documents";
  emptyMessage.hidden = visibleCount > 0;
  if (updateLocation) {
    const url = new URL(window.location.href);
    for (const control of filters) {
      if (control.value.trim()) url.searchParams.set(control.name, control.value.trim());
      else url.searchParams.delete(control.name);
    }
    window.history.replaceState(null, "", url.href);
  }
}

searchForm.addEventListener("input", () => updateResults(true));
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  updateResults(true);
});
searchForm.addEventListener("reset", () => setTimeout(() => updateResults(true)));
window.addEventListener("popstate", () => {
  readLocation();
  updateResults();
});
readLocation();
updateResults();
searchForm.hidden = false;
