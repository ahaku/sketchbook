import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { importInto } from "dexie-export-import";
import { LuUpload } from "react-icons/lu";
import s from "./ImportDB.module.scss";

import db from "../../db";
import { Statuses } from "../../types/enums";
import { Paths as P } from "../../paths";
import Spinner from "../common/Spinner";

const ImportDB = () => {
  const [status, setStatus] = useState<Statuses>(Statuses.INIT);
  const navigate = useNavigate();
  const isLoading = status === Statuses.LOADING;

  const onClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) {
        return;
      }
      try {
        setStatus(Statuses.LOADING);
        await importInto(db, file, {
          overwriteValues: true,
          clearTablesBeforeImport: true,
        });
        setStatus(Statuses.SUCCESS);
        navigate(P.home);
      } catch (error) {
        console.log("error :", error);
        setStatus(Statuses.FAILURE);
      }
    };
    input.click();
    input.remove();
  };
  return (
    <button
      type="button"
      title={"Import database"}
      aria-label={"Import database"}
      onClick={!isLoading ? onClick : undefined}
      className={s.importDB}
    >
      {isLoading ? <Spinner /> : <LuUpload size={16} />}
    </button>
  );
};

export default ImportDB;
