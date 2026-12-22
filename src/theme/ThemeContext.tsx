import { createContext, useContext, useEffect } from "react";
import { useLocalStorage } from "../hooks";
import { Theme } from "../types";

interface ThemeContextData {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}
const ThemeContext = createContext<ThemeContextData>({
  theme: "light",
  setTheme: () => {},
});

export const useThemeContext = () => useContext(ThemeContext);

const THEME_COLORS: Record<Theme, string> = {
  light: "#f7f7f9",
  dark: "#1c1c21",
};

interface ThemeProviderProps {
  children: React.ReactNode;
}
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [theme, setTheme] = useLocalStorage<Theme>("theme", "light");
  const safeTheme: Theme = theme === "dark" ? "dark" : "light";

  useEffect(() => {
    document.body.dataset.theme = safeTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", THEME_COLORS[safeTheme]);
    }
  }, [safeTheme]);

  return (
    <ThemeContext.Provider value={{ theme: safeTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
