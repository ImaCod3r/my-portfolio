export type ThemeChoice = "auto" | "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

/**
 * Corre no <head> antes da primeira pintura: aplica o tema escolhido
 * (guardado no localStorage) para não haver "flash" do tema errado.
 * Sem escolha ("auto"), não faz nada e o CSS segue o aparelho.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
