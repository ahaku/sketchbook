import React from "react";
import { LuChevronDown, LuGlobe } from "react-icons/lu";
import { useLanguageContext } from "../../language/LanguageContext";
import s from "./LanguagePicker.module.scss";
import languageList from "../../language/languageList";

const LanguagePicker = () => {
  const { langCode, setLangCode } = useLanguageContext();
  const currentLabel =
    languageList.find((lang) => lang.code === langCode)?.label ?? langCode;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLangCode(e.target.value);
  };

  return (
    <div className={s.wrapper} title="Excalidraw language">
      <LuGlobe size={14} className={s.icon} />
      <span className={s.label}>{currentLabel}</span>
      <LuChevronDown size={12} className={s.chevron} />
      <select
        className={s.languagePicker}
        name="language"
        value={langCode}
        onChange={handleChange}
        aria-label="Excalidraw language"
      >
        {languageList.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguagePicker;
