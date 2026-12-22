import { exportDB } from "dexie-export-import";
import { LuDownload } from "react-icons/lu";
import s from "./ExportDB.module.scss";
import db from "../../db";
import { useState } from "react";
import { Statuses } from "../../types/enums";
import Spinner from "../common/Spinner";

const ExportDB = () => {
  const [status, setStatus] = useState<Statuses>(Statuses.INIT);
  const isLoading = status === Statuses.LOADING;

  const onClick = async () => {
    try {
      setStatus(Statuses.LOADING);
      const blob = await exportDB(db);
      const fileName = `SketchbookDB.json`;
      const file = new File([blob], fileName, {
        type: "application/json",
      });
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus(Statuses.SUCCESS);
    } catch (error) {
      console.log("error :", error);
      setStatus(Statuses.FAILURE);
    }
  };
  return (
    <button
      type="button"
      title={"Export database"}
      aria-label={"Export database"}
      onClick={!isLoading ? onClick : undefined}
      className={s.exportDB}
    >
      {isLoading ? <Spinner /> : <LuDownload size={16} />}
    </button>
  );
};

export default ExportDB;
