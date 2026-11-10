const themeStorageKey = "enciclolixo-theme";
const themeToggle = document.getElementById("themeToggle");
const rootElement = document.documentElement;

let activeTheme = "light";

try {
  activeTheme =
    localStorage.getItem(themeStorageKey) === "dark" ? "dark" : "light";
} catch (error) {
  console.error("Não foi possível carregar o tema salvo:", error);
}

function updateTheme(theme) {
  activeTheme = theme;
  rootElement.dataset.theme = theme;

  if (themeToggle) {
    const isDark = theme === "dark";
    themeToggle.textContent = isDark ? "☀️ Modo claro" : "🌙 Modo escuro";
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }
}

updateTheme(activeTheme);

themeToggle?.addEventListener("click", () => {
  const nextTheme = activeTheme === "dark" ? "light" : "dark";
  updateTheme(nextTheme);

  try {
    localStorage.setItem(themeStorageKey, nextTheme);
  } catch (error) {
    console.error("Não foi possível salvar o tema selecionado:", error);
  }
});
