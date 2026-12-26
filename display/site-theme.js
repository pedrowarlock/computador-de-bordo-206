const themeCookie = "psa206-site-theme";
const themeCookieLifetime = 60 * 60 * 24 * 365;
const darkModeToggle = document.querySelector("#site-dark-mode");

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
  darkModeToggle.checked = theme === "dark";
}

function saveThemePreference(theme) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${themeCookie}=${theme}; Max-Age=${themeCookieLifetime}; Path=/; ` +
    `SameSite=Lax${secure}`;
}

applyTheme(readThemePreference());

darkModeToggle.addEventListener("change", () => {
  const theme = darkModeToggle.checked ? "dark" : "light";
  applyTheme(theme);
  saveThemePreference(theme);
});
