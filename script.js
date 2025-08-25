// cache the JSON so we only fetch once
let DATA_CACHE = null;

async function fetchData() {
  if (DATA_CACHE) return DATA_CACHE;
  const res = await fetch("data.json");
  DATA_CACHE = await res.json();
  return DATA_CACHE;
}

function formatTime(tz) {
  try {
    const opts = { timeZone: tz, hour12: true, hour: "numeric", minute: "numeric", second: "numeric" };
    return new Date().toLocaleTimeString("en-US", opts);
  } catch {
    return null;
  }
}

function renderCards(items) {
  const box = document.getElementById("results");
  box.innerHTML = "";
  if (!items || items.length === 0) {
    box.innerHTML = `<p class="muted">No results found. Try “beach”, “temple”, or “country”.</p>`;
    return;
  }

  items.forEach(obj => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${obj.imageUrl}" alt="${obj.name}">
      <div class="content">
        <h3>${obj.name}</h3>
        <p>${obj.description || ""}</p>
        ${obj.timeZone ? `<div class="meta">Local time: ${formatTime(obj.timeZone)}</div>` : ""}
      </div>
    `;
    box.appendChild(card);
  });
}

function normalizeKeyword(str) {
  return (str || "").toLowerCase().trim();
}

async function searchPlaces() {
  const data = await fetchData();
  const raw = document.getElementById("searchInput").value;
  const q = normalizeKeyword(raw);

  // accept plural/singular/case-insensitive
  let results = [];
  if (q.includes("beach")) {
    results = data.beaches;
  } else if (q.includes("temple")) {
    results = data.temples;
  } else if (q.includes("country") || q === "countries") {
    results = data.countries;
  } else {
    // try partial name match across everything (e.g., "Japan")
    const inBeaches = data.beaches.filter(b => b.name.toLowerCase().includes(q));
    const inTemples = data.temples.filter(t => t.name.toLowerCase().includes(q));
    const inCountries = data.countries.filter(c => c.name.toLowerCase().includes(q));
    results = [...inBeaches, ...inTemples, ...inCountries];
  }

  renderCards(results);
}

function clearResults() {
  const box = document.getElementById("results");
  box.innerHTML = "";
  const input = document.getElementById("searchInput");
  if (input) input.value = "";
}

// optional: bind Enter key to search
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("searchInput");
  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        searchPlaces();
      }
    });
  }
});
