import { LuPanelLeftClose } from "react-icons/lu";
import HomeButton from "../../common/HomeButton";
import s from "./SidebarHeader.module.scss";

interface SidebarHeaderProps {
  onCollapse: () => void;
}

const SidebarHeader = ({ onCollapse }: SidebarHeaderProps) => {
  return (
    <div className={s.sidebarHeader}>
      <HomeButton label="Sketchbook" className={s.brandLink} />
      <button
        type="button"
        className={s.collapseBtn}
        onClick={onCollapse}
        aria-label="Collapse sidebar"
        title="Collapse sidebar"
      >
        <LuPanelLeftClose size={17} />
      </button>
    </div>
  );
};

export default SidebarHeader;
