import { IconBaseProps } from "react-icons";
import { LuTrash2 } from "react-icons/lu";

const RemoveIcon = ({ ...rest }: IconBaseProps) => {
  return <LuTrash2 {...rest} />;
};

export default RemoveIcon;
