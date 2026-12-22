import { useRef, useState } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import { useClickOutside } from "../../../hooks";
import RemoveIcon from "../RemoveIcon";
import s from "./RemoveButton.module.scss";

interface Props {
  onConfirm: (e: React.MouseEvent) => void;
  confirmText?: string;
}

const RemoveButton = ({ onConfirm, confirmText = "Delete ?" }: Props) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const closeConfirm = () => {
    setShowConfirm(false);
  };

  useClickOutside(ref, closeConfirm);

  const onClickHandler = (e: React.MouseEvent) => {
    setShowConfirm(true);
    e.stopPropagation();
  };

  return (
    <div
      className={s.removeButton}
      data-confirming={showConfirm}
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        className={s.trigger}
        onClick={onClickHandler}
        title={confirmText}
        aria-label={confirmText}
      >
        <RemoveIcon size={14} />
      </button>
      {showConfirm && (
        <div className={s.confirmWrapper} ref={ref}>
          <span className={s.confirmText}>{confirmText}</span>
          <button
            type="button"
            className={`${s.confirmBtn} ${s.acceptBtn}`}
            onClick={onConfirm}
            title="Confirm"
            aria-label="Confirm"
          >
            <LuCheck size={13} />
          </button>
          <button
            type="button"
            className={`${s.confirmBtn} ${s.cancelBtn}`}
            onClick={closeConfirm}
            title="Cancel"
            aria-label="Cancel"
          >
            <LuX size={13} />
          </button>
        </div>
      )}
    </div>
  );
};

export default RemoveButton;
