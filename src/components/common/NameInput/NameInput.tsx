import { useRef, useState, FocusEvent, ChangeEvent } from "react";
import s from "./NameInput.module.scss";

interface Props {
  onNameChange: (value: string) => void;
  onCancel?: () => void;
  defaultValue?: string;
}

const NameInput = ({ onNameChange, onCancel, defaultValue }: Props) => {
  const [value, setValue] = useState(defaultValue || "");
  const submittedRef = useRef(false);

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onNameChange(value);
  };

  const cancel = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onCancel?.();
  };

  const onBlur = () => {
    submit();
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const onFocus = (e: FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      submit();
    }
    if (e.key === "Escape") {
      cancel();
    }
  };

  return (
    <input
      className={s.nameInput}
      onClick={(e) => e.stopPropagation()}
      autoFocus
      value={value}
      onChange={onChange}
      type="text"
      onBlur={onBlur}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      maxLength={100}
    />
  );
};

export default NameInput;
