export const THEME_STORAGE_KEY = "ai-bbi-theme";

/**
 * Runs in <head> before the page paints. Uses the saved choice, or the
 * device setting on a first visit.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
