(() => {
  const config = window.BLOCK_LIBRARY_SUPABASE || {};
  const configured = Boolean(config.url && config.anonKey && window.supabase);
  const client = configured ? window.supabase.createClient(config.url, config.anonKey) : null;
  window.BlockLibraryAccount = {
    client,
    ready: configured,
    async recordDownload(resourceTitle) {
      if (!client) return;
      const { data: { user } } = await client.auth.getUser();
      if (!user) return;
      await client.from("user_downloads").insert({ user_id: user.id, resource_title: String(resourceTitle).slice(0,160) });
    }
  };

  const modal = document.getElementById("accountModal");
  const notice = document.getElementById("accountNotice");
  const authArea = document.getElementById("accountAuth");
  const profileArea = document.getElementById("accountProfile");
  if (!modal) return;

  function message(text, error = false) {
    notice.textContent = text;
    notice.hidden = false;
    notice.classList.toggle("error", error);
  }
  function clearMessage() {
    notice.hidden = true;
    notice.classList.remove("error");
    notice.textContent = "";
  }
  function switchTab(tab) {
    document.querySelectorAll("[data-account-tab]").forEach(button => button.classList.toggle("active", button.dataset.accountTab === tab));
    document.getElementById("loginForm").hidden = tab !== "login";
    document.getElementById("registerForm").hidden = tab !== "register";
    clearMessage();
  }
  function openAccount(tab = "login") {
    modal.showModal();
    switchTab(tab);
    refreshSession();
  }
  async function refreshSession() {
    if (!client) return;
    const { data: { session } } = await client.auth.getSession();
    if (session?.user) await showAccount(session.user);
  }
  async function showAccount(user) {
    authArea.hidden = true;
    profileArea.hidden = false;
    document.getElementById("accountWelcome").textContent = "Twoje konto";
    document.getElementById("accountEmail").textContent = user.email || "";
    const { data: profile } = await client.from("profiles").select("username,avatar_url,downloads_count").eq("id", user.id).maybeSingle();
    const username = profile?.username || user.user_metadata?.username || "Użytkownik";
    document.getElementById("accountUsername").textContent = username;
    document.getElementById("accountAvatar").textContent = username.slice(0,1).toUpperCase();
    document.getElementById("accountDownloads").textContent = profile?.downloads_count ?? 0;
    document.getElementById("openMyProfile").href = "profile.html?u=" + encodeURIComponent(username);
    const { data: badges } = await client.from("user_badges").select("badges(name,icon)").eq("user_id", user.id);
    const earned = (badges || []).map(row => row.badges).filter(Boolean);
    document.getElementById("accountBadges").textContent = earned.length;
    document.getElementById("accountBadgeList").innerHTML = earned.length
      ? earned.map(b => '<span class="account-badge">' + escapeText(b.icon || "✦") + ' ' + escapeText(b.name) + '</span>').join("")
      : '<span class="account-hint">Nie masz jeszcze odznak. Pobierz pierwszy zasób!</span>';
  }
  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }

  document.getElementById("loginBtn")?.addEventListener("click", () => openAccount("login"));
  document.getElementById("registerBtn")?.addEventListener("click", () => openAccount("register"));
  document.querySelectorAll("[data-account-tab]").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.accountTab)));

  document.getElementById("loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return message("Logowanie nie jest jeszcze podłączone. Najpierw skonfigurujemy projekt Supabase.", true);
    const form = event.currentTarget;
    const submit = form.querySelector("button[type=submit]");
    submit.disabled = true;
    const values = new FormData(form);
    const { error } = await client.auth.signInWithPassword({ email: values.get("email"), password: values.get("password") });
    submit.disabled = false;
    if (error) return message(error.message, true);
    const { data: { user } } = await client.auth.getUser();
    await showAccount(user);
    message("Zalogowano pomyślnie.");
  });

  document.getElementById("registerForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return message("Rejestracja nie jest jeszcze podłączona. Najpierw skonfigurujemy projekt Supabase.", true);
    const form = event.currentTarget;
    const submit = form.querySelector("button[type=submit]");
    const values = new FormData(form);
    const username = String(values.get("username")).trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return message("Nazwa musi mieć 3–20 znaków: litery, cyfry lub _.", true);
    submit.disabled = true;
    const { data, error } = await client.auth.signUp({
      email: values.get("email"),
      password: values.get("password"),
      options: { data: { username } }
    });
    submit.disabled = false;
    if (error) return message(error.message, true);
    if (data.session) {
      await showAccount(data.user);
      message("Konto utworzone. Witaj w Block Library!");
    } else {
      message("Konto utworzone! Sprawdź skrzynkę e-mail i potwierdź adres, a następnie się zaloguj.");
      switchTab("login");
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await client?.auth.signOut();
    profileArea.hidden = true;
    authArea.hidden = false;
    switchTab("login");
    message("Wylogowano.");
  });

  if (client) {
    client.auth.onAuthStateChange((_event, session) => {
      if (session?.user && modal.open) showAccount(session.user);
    });
  }
})();
