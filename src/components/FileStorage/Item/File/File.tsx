import { useLocation, useNavigate } from "react-router-dom";
import { LuFile } from "react-icons/lu";
import db from "../../../../db";
import { StorageItem } from "../../../../types";
import s from "./File.module.scss";
import EditIcon from "../../../common/EditIcon";
import { useState } from "react";
import NameInput from "../../../common/NameInput";
import RemoveButton from "../../../common/RemoveButton";
import { Paths as P } from "../../../../paths";

interface FileProps {
  item: StorageItem;
  editItem: (itemId: string, patch: Partial<StorageItem>) => void;
  removeItem: (itemId: string) => void;
}

const File = ({ item, editItem, removeItem }: FileProps) => {
  const navigate = useNavigate();
  const { name, id } = item;
  const location = useLocation();
  const active = location.pathname === `/${id}`;
  const [showInput, setShowInput] = useState<boolean>(false);

  const onEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInput(true);
  };
  const onRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    db.sketches
      .where("fileId")
      .equals(id)
      .delete()
      .then(() => {
        active && navigate(P.home);
      });
    removeItem(id);
  };
  const onClick = () => {
    navigate(`/${id}`);
  };
  const onNameChange = (value: string) => {
    const patch = { name: value.trim() || name };
    setShowInput(false);
    editItem(id, patch);
    db.sketches.where("fileId").equals(id).modify(patch);
  };
  const onCancel = () => {
    setShowInput(false);
  };

  return (
    <div data-active={active} onClick={onClick} className={s.file}>
      <div className={s.header}>
        <LuFile size={15} className={s.icon} />

        {showInput ? (
          <NameInput
            onNameChange={onNameChange}
            onCancel={onCancel}
            defaultValue={name}
          />
        ) : (
          <span className={s.name}>{name}</span>
        )}
      </div>
      {!showInput && (
        <div className={s.actions}>
          <button
            type="button"
            className={s.actionBtn}
            onClick={onEditClick}
            title="Rename"
            aria-label="Rename"
          >
            <EditIcon size={14} />
          </button>
          <RemoveButton onConfirm={onRemove} />
        </div>
      )}
    </div>
  );
};

export default File;
