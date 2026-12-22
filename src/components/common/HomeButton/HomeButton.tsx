import React from "react";
import s from "./HomeButton.module.scss";
import { Link } from "react-router-dom";
import HomeIcon from "../HomeIcon";
import { Paths as P } from "../../../paths";

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  iconSize?: number;
}

const HomeButton = ({ className, label, iconSize = 16, ...rest }: Props) => {
  return (
    <div className={`${s.homeBtn} ${className ?? ""}`} {...rest}>
      <Link to={P.home} className={s.link} title="Home" aria-label="Home">
        <HomeIcon size={iconSize} />
        {label && <span className={s.label}>{label}</span>}
      </Link>
    </div>
  );
};

export default HomeButton;
