const categories = [
  { icon: "▦", title: "Schematy", description: "Budowle gotowe do wklejenia w świecie Minecraft." },
  { icon: "▣", title: "Mapy", description: "Odkrywaj światy, przygody i gotowe lokacje." },
  { icon: "✦", title: "Resourcepacki", description: "Zmieniaj wygląd bloków, przedmiotów i interfejsu." },
  { icon: "⌘", title: "Mody", description: "Rozszerzaj Minecraft o nowe możliwości." },
];

const examples = [
  { type: "SCHEMAT", name: "Przykładowy nowoczesny dom", meta: "Minecraft 1.21 · Do dodania", icon: "⌂" },
  { type: "MAPA", name: "Przykładowe miasto", meta: "Minecraft 1.21 · Do dodania", icon: "▤" },
  { type: "RESOURCEPACK", name: "Przykładowy resourcepack", meta: "Minecraft 1.21 · Do dodania", icon: "▧" },
];

export default function Home() {
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">B</span> block<span>library</span></a>
        <nav>
          <a href="#kategorie">Kategorie</a>
          <a href="#nowosci">Nowości</a>
          <a href="#o-projekcie">O stronie</a>
        </nav>
        <a className="login-button" href="#logowanie">Zaloguj się <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow"><span className="live-dot" /> BIBLIOTEKA ZASOBÓW MINECRAFT</div>
          <h1>Twój świat.<br /><span>Nieograniczone</span><br />możliwości.</h1>
          <p>Odkrywaj schematy, mapy, mody i resourcepacki tworzone przez społeczność Minecrafta.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#kategorie">Przeglądaj zasoby <span>→</span></a>
            <a className="secondary-button" href="#nowosci">Zobacz nowości</a>
          </div>
          <div className="hero-note"><span>✦</span> Jedno miejsce dla Twoich minecraftowych inspiracji</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="cube cube-back">▧</div>
          <div className="cube cube-main"><span>▦</span></div>
          <div className="cube cube-front">✦</div>
          <div className="floating-tag tag-top">BUILD · CREATE</div>
          <div className="floating-tag tag-bottom">MINECRAFT LIBRARY</div>
        </div>
      </section>

      <section className="stats" aria-label="Statystyki">
        <div><strong>—</strong><span>Opublikowane zasoby</span></div>
        <div><strong>—</strong><span>Pobrań łącznie</span></div>
        <div><strong>—</strong><span>Odwiedziny dzisiaj</span></div>
        <div><strong>—</strong><span>Pobrania dzisiaj</span></div>
      </section>

      <section className="section" id="kategorie">
        <div className="section-heading">
          <div><div className="eyebrow">ODKRYWAJ</div><h2>Wybierz kategorię</h2></div>
          <p>Znajdź dokładnie to, czego potrzebujesz do swojej rozgrywki.</p>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <a className="category-card" href="#nowosci" key={category.title}>
              <span className="category-icon">{category.icon}</span>
              <span className="category-arrow">↗</span>
              <h3>{category.title}</h3>
              <p>{category.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="section latest" id="nowosci">
        <div className="section-heading">
          <div><div className="eyebrow">NA START</div><h2>Najnowsze zasoby</h2></div>
          <span className="coming-soon">PIERWSZE PUBLIKACJE WKRÓTCE</span>
        </div>
        <div className="resource-grid">
          {examples.map((item) => (
            <article className="resource-card" key={item.name}>
              <div className="resource-preview"><span>{item.icon}</span><small>{item.type}</small></div>
              <div className="resource-info"><h3>{item.name}</h3><p>{item.meta}</p><div className="resource-meta"><span>☆ —</span><span>↓ —</span><span>♡ —</span></div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="community" id="o-projekcie">
        <div><div className="eyebrow">BLOCK LIBRARY</div><h2>Twoje kolejne<br />wielkie budowle zaczynają się tutaj.</h2></div>
        <a className="primary-button" href="#kategorie">Odkryj bibliotekę <span>→</span></a>
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark">B</span> block<span>library</span></a><p>Nieoficjalna biblioteka zasobów społeczności Minecraft.</p><span>© 2026 Block Library</span></footer>
    </main>
  );
}
