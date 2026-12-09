// Katalog pozostaje pusty do czasu dodania prawdziwych publikacji.
const resources = [];
let activeFilter = "Wszystko";

const grid = document.getElementById("resourceGrid");
const count = document.getElementById("resultCount");
const search = document.getElementById("catalogSearch");
const empty = document.getElementById("emptyState");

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
      <h3>${escapeHTML(resource.title)}</h3>
      <p>${escapeHTML(resource.description)}</p>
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

function creatorMessage() {
  showModal(
    "Strefa twórców",
    "Panel publikowania, przesyłanie plików i zarządzanie zasobami zostaną uruchomione w kolejnej części projektu. Na stronie nie ma już fikcyjnych publikacji — pojawią się tu dopiero prawdziwe zasoby."
  );
}

document.getElementById("loginBtn").addEventListener("click", () => {
  showModal("Logowanie", "System kont użytkowników zostanie uruchomiony po podłączeniu bezpiecznej bazy danych. Na razie możesz przeglądać stronę bez konta.");
});

document.getElementById("registerBtn").addEventListener("click", () => {
  showModal("Dołącz do Block Library", "Rejestracja będzie dostępna po uruchomieniu systemu kont użytkowników.");
});

document.getElementById("creatorInfo").addEventListener("click", creatorMessage);
document.getElementById("creatorInfoBottom").addEventListener("click", creatorMessage);
document.getElementById("modalOk").addEventListener("click", () => {
  document.getElementById("infoModal").close();
});

document.getElementById("mobileMenu").addEventListener("click", () => {
  showModal("Nawigacja", "Wybierz sekcję: Biblioteka, Kategorie lub O projekcie. Możesz przewinąć stronę, aby do nich przejść.");
});

render();