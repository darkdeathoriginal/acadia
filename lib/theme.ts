import Cookies from "js-cookie";

export type ThemeChoice = "system" | "light" | "dark";

// A cookie rather than localStorage, because logging out clears localStorage.
const KEY = "theme";

/** Runs inline in <head>, so the right theme is set before first paint. */
export const themeScript = `(function(){
var m=matchMedia("(prefers-color-scheme: light)");
window.__applyTheme=function(){
var c=(document.cookie.match(/(?:^|; )${KEY}=(light|dark)/)||[])[1];
document.documentElement.dataset.theme=c||(m.matches?"light":"dark");
};
m.addEventListener("change",window.__applyTheme);
window.__applyTheme();
})()`;

export function getThemeChoice(): ThemeChoice {
  return (Cookies.get(KEY) as ThemeChoice) || "system";
}

export function setThemeChoice(choice: ThemeChoice) {
  if (choice === "system") Cookies.remove(KEY);
  else Cookies.set(KEY, choice, { expires: 365 });
  (window as any).__applyTheme?.();
}
