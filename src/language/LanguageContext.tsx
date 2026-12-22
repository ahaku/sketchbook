import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks";
import { defaultLang } from "@excalidraw/excalidraw";
import languageList from "./languageList";

interface LanguageContextData {
  langCode: string;
  setLangCode: (langCode: string) => void;
}

const LanguageContext = createContext<LanguageContextData>({
  langCode: defaultLang.code,
  setLangCode: () => {},
});

export const useLanguageContext = () => useContext(LanguageContext);

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [langCode, setLangCode] = useLocalStorage<string>(
    "language",
    defaultLang.code
  );
  const safeLangCode =
    typeof langCode === "string" &&
    !langCode.startsWith("__test__") &&
    languageList.some((l) => l.code === langCode)
      ? langCode
      : defaultLang.code;

  return (
    <LanguageContext.Provider value={{ langCode: safeLangCode, setLangCode }}>
      {children}
    </LanguageContext.Provider>
  );
};
