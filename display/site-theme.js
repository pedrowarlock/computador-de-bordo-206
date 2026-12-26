const themeCookie = "psa206-site-theme";
const themeCookieLifetime = 60 * 60 * 24 * 365;
const themeToggleButton = document.querySelector("#site-theme-toggle");

function readThemePreference() {
  const prefix = `${themeCookie}=`;
  const value = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
  return value === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggleButton.setAttribute("aria-pressed", String(theme === "dark"));
}

function saveThemePreference(theme) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${themeCookie}=${theme}; Max-Age=${themeCookieLifetime}; Path=/; ` +
    `SameSite=Lax${secure}`;
}

applyTheme(readThemePreference());

themeToggleButton.addEventListener("click", () => {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  saveThemePreference(theme);
});
