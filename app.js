// Katalog pozostaje pusty do czasu dodania prawdziwych publikacji.
let resources = [];
let activeFilter = "Wszystko";

const grid = document.getElementById("resourceGrid");
const count = document.getElementById("resultCount");
const search = document.getElementById("catalogSearch");
const empty = document.getElementById("emptyState");

// Statystyki globalne wymagają bezpiecznego endpointu (np. Cloudflare Worker).
// Endpoint powinien przyjmować POST { event: "visit" | "download", date, timezone }
// i zwracać { visitsToday, downloadsToday }. Puste pole = statystyki niepodłączone.
const STATS_ENDPOINT = "";

function polishDateKey() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date());
}

function renderStats(data) {
  if (Number.isFinite(data.visitsToday)) {
    document.getElementById("visitsToday").textContent = data.visitsToday.toLocaleString("pl-PL");
  }
  if (Number.isFinite(data.downloadsToday)) {
    document.getElementById("downloadsToday").textContent = data.downloadsToday.toLocaleString("pl-PL");
  }
}

function getDailyVisitorId() {
  const storageKey = "block-library-visitor-" + polishDateKey();
  try {
    let visitorId = localStorage.getItem(storageKey);
    if (!visitorId) {
      visitorId = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + "-" + Math.random().toString(36).slice(2));
      localStorage.setItem(storageKey, visitorId);
    }
    return visitorId;
  } catch {
    return "session-" + String(Date.now()) + "-" + Math.random().toString(36).slice(2);
  }
}

async function sendStatsEvent(eventName) {
  if (!STATS_ENDPOINT) return;
  try {
    const payload = { event: eventName, date: polishDateKey(), timezone: "Europe/Warsaw" };
    if (eventName === "visit") payload.visitorId = getDailyVisitorId();
    const response = await fetch(STATS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    });
    if (!response.ok) throw new Error("Stats endpoint unavailable");
    const data = await response.json();
    renderStats(data);
    document.getElementById("statsStatus").textContent = "Aktualizowane na bieżąco";
  } catch {
    document.getElementById("statsStatus").textContent = "Nie udało się połączyć z licznikiem.";
  }
}

// Każde wejście liczy się bez logowania. Pobranie liczy się po kliknięciu
// prawdziwego linku oznaczonego data-download.
sendStatsEvent("visit");
document.addEventListener("click", event => {
  const downloadLink = event.target.closest("a[data-download]");
  if (downloadLink) sendStatsEvent("download");
});

function render() {
  const query = search.value.trim().toLocaleLowerCase("pl");
  const visible = resources.filter(resource => {
    const categoryMatch = activeFilter === "Wszystko" || resource.category === activeFilter;
    const text = [resource.title, resource.description, resource.category, resource.tags || ""].join(" ").toLocaleLowerCase("pl");
    return categoryMatch && (!query || text.includes(query));
  });

  count.textContent = String(visible.length);
  empty.hidden = visible.length > 0;
  grid.innerHTML = visible.map(resource => `
    <article class="resource-card">
      ${resource.imageUrl ? `<img class="resource-image" src="${escapeHTML(resource.imageUrl)}" alt="" loading="lazy">` : ""}
      <div class="resource-card-copy"><span class="resource-category">${escapeHTML(resource.category)}</span>
      <h3>${escapeHTML(resource.title)}</h3>
      <p>${escapeHTML(resource.description)}</p>
      ${resource.downloadUrl ? `<a class="resource-download" href="${escapeHTML(resource.downloadUrl)}" data-download download>Pobierz <span>↓</span></a>` : ""}
      </div>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll(".filter-tab").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
  render();
}

function showModal(title, message) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").textContent = message;
  document.getElementById("infoModal").showModal();
}

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.category);
    document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
  });
});

search.addEventListener("input", render);

document.getElementById("heroSearchForm").addEventListener("submit", event => {
  event.preventDefault();
  search.value = document.getElementById("heroSearch").value;
  render();
  document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("modalOk").addEventListener("click", () => {
  document.getElementById("infoModal").close();
});

document.getElementById("mobileMenu").addEventListener("click", () => {
  showModal("Nawigacja", "Wybierz sekcję: Biblioteka, Kategorie lub O projekcie. Możesz przewinąć stronę, aby do nich przejść.");
});

async function loadPublishedResources() {
  const config = window.BLOCK_LIBRARY_PUBLIC_CONFIG || {};
  if (!config.url || !config.anonKey || !window.supabase) return;
  try {
    const client = window.supabase.createClient(config.url, config.anonKey);
    const result = await client.from("resources").select("id,title,category,description,download_url,image_url,downloads_count").order("created_at", { ascending: false });
    if (result.error) throw result.error;
    resources = (result.data || []).map(item => ({
      id: item.id, title: item.title, category: item.category,
      description: item.description, downloadUrl: item.download_url,
      imageUrl: item.image_url, tags: ""
    }));
    render();
  } catch (error) {
    console.error("Nie udało się pobrać biblioteki:", error);
  }
}
render();
loadPublishedResources();
