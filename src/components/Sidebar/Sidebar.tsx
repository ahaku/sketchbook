import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { LuPanelLeftOpen } from "react-icons/lu";
import { useClickOutside } from "../../hooks";
import FileStorage from "../FileStorage";
import SidebarHeader from "./Header";
import SidebarFooter from "./Footer";
import HomeButton from "../common/HomeButton";
import { stopPropagation } from "../../helpers/utils";
import { Paths as P } from "../../paths";
import s from "./Sidebar.module.scss";

const Sidebar = () => {
  const ref = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  const showHomeButton = location.pathname !== P.home;

  const onOutsideClick = () => {
    setExpanded(false);
  };

  useClickOutside(ref, onOutsideClick);

  useEffect(() => {
    if (!expanded) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const target = (e.target as HTMLElement | null) ?? document.activeElement;
      const tagName = target?.tagName;
      if (
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT"
      ) {
        return;
      }
      setExpanded(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  return (
    <aside ref={ref} className={s.sidebarRoot}>
      <div className={s.rail} onClick={() => setExpanded(true)}>
        <div className={s.railTop}>
          <button
            type="button"
            className={s.railBtn}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
            }}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <LuPanelLeftOpen size={17} />
          </button>
          {showHomeButton && (
            <HomeButton className={s.railBtn} onClick={stopPropagation} />
          )}
        </div>
        <span className={s.railHandle} aria-hidden="true" />
      </div>

      <div
        className={`${s.drawer} ${expanded ? s.expanded : s.collapsed}`}
        aria-hidden={!expanded}
      >
        <SidebarHeader onCollapse={() => setExpanded(false)} />
        <FileStorage />
        <SidebarFooter />
      </div>
    </aside>
  );
};

export default Sidebar;
