import ExportDB from "../../ExportDB";
import ImportDB from "../../ImportDB";
import LanguagePicker from "../../LanguagePicker";
import ThemeToggler from "../../ThemeToggler";
import s from "./SidebarFooter.module.scss";

const SidebarFooter = () => {
  return (
    <div className={s.sidebarFooter}>
      <LanguagePicker />
      <div className={s.utils}>
        <ImportDB />
        <ExportDB />
        <ThemeToggler />
      </div>
    </div>
  );
};

export default SidebarFooter;
