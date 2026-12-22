import { useLocation, useNavigate } from "react-router-dom";
import { LuChevronRight, LuFile, LuFolder, LuFolderOpen } from "react-icons/lu";
import { STORAGE_PREFIX } from "../../../../constants";
import db from "../../../../db";
import { uuidv4 } from "../../../../helpers/utils";
import { StorageItem } from "../../../../types";
import { Paths as P } from "../../../../paths";
import { collectItemIds } from "../../helpers";
import FileStorageItem from "../FileStorageItem";
import s from "./Folder.module.scss";
import EditIcon from "../../../common/EditIcon";
import AddFileIcon from "../../../common/AddFileIcon";
import AddFolderIcon from "../../../common/AddFolderIcon";
import { useState } from "react";
import NameInput from "../../../common/NameInput";
import RemoveButton from "../../../common/RemoveButton";

interface FolderProps {
  item: StorageItem;
  addItem: (parentId: string, itemToAdd: StorageItem) => void;
  editItem: (itemId: string, patch: Partial<StorageItem>) => void;
  removeItem: (itemId: string) => void;
  expandedFolders: string[];
  toggleFolder: (folderId: string) => void;
  expandFolder: (folderId: string) => void;
  pruneExpandedFolders: (removedIds: string[]) => void;
}
interface CreateData {
  showNewItem: boolean;
  isFolder: boolean;
}

const Folder = ({
  item,
  addItem,
  editItem,
  removeItem,
  expandedFolders,
  toggleFolder,
  expandFolder,
  pruneExpandedFolders,
}: FolderProps) => {
  const { name, children, path, id } = item;
  const isRoot = Array.isArray(path) && path.length === 0;
  const navigate = useNavigate();
  const location = useLocation();

  const [showInput, setShowInput] = useState<boolean>(false);
  const [createData, setCreateData] = useState<CreateData>({
    showNewItem: false,
    isFolder: false,
  });

  const isExpanded = isRoot || expandedFolders.includes(id);

  const sortedChildren = [...(children || [])].sort(
    (a, b) => Number(b.isFolder) - Number(a.isFolder)
  );

  const onAddClick = (e: React.MouseEvent, isFolder = true) => {
    e.stopPropagation();
    if (!isRoot) expandFolder(id);
    setCreateData({
      showNewItem: true,
      isFolder,
    });
  };

  const onAdd = (value: string) => {
    const defaultName = new Date().toLocaleString();
    const trimmed = value.trim();
    const newItem = {
      id: uuidv4(),
      name: trimmed || defaultName,
      isFolder: createData.isFolder,
    };
    if (!createData.isFolder) {
      db.sketches.add({
        fileId: newItem.id,
        name: newItem.name,
        path: [...(path || []), id],
        data: {
          elements: [],
          appState: {},
          files: {},
        },
        lastModified: Date.now(),
      });
    }
    addItem(item.id, newItem);
    setCreateData((prev) => ({ ...prev, showNewItem: false }));
  };
  const onNewItemCancel = () => {
    setCreateData((prev) => ({ ...prev, showNewItem: false }));
  };
  const onEditCancel = () => {
    setShowInput(false);
  };

  const onEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInput(true);
  };
  const onNameChange = (value: string) => {
    setShowInput(false);
    editItem(id, { name: value.trim() || name });
  };
  const onRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    const removedIds = collectItemIds(item);
    const activeId = location.pathname.startsWith("/")
      ? location.pathname.slice(1)
      : location.pathname;
    db.sketches
      .where("path")
      .anyOf(id)
      .delete()
      .then(() => {
        if (activeId && removedIds.includes(activeId)) {
          navigate(P.home);
        }
      });
    pruneExpandedFolders(removedIds);
    removeItem(item.id);
  };
  const onDropDb = (e: React.MouseEvent) => {
    e.stopPropagation();
    db.delete().then(() => {
      localStorage.setItem(`${STORAGE_PREFIX}expanded-folders`, "[]");
      window.location.hash = "";
      window.location.reload();
    });
  };

  return (
    <div className={s.folder}>
      <div
        onClick={isRoot ? undefined : () => toggleFolder(id)}
        className={s.header}
        data-root={isRoot}
      >
        <div className={s.info}>
          {!isRoot && (
            <LuChevronRight
              size={13}
              className={`${s.chevron} ${isExpanded ? s.chevronOpen : ""}`}
            />
          )}
          {isExpanded ? (
            <LuFolderOpen size={15} className={s.icon} />
          ) : (
            <LuFolder size={15} className={s.icon} />
          )}
          {showInput ? (
            <NameInput
              onNameChange={onNameChange}
              onCancel={onEditCancel}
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
              onClick={onAddClick}
              title="New folder"
              aria-label="New folder"
            >
              <AddFolderIcon size={14} />
            </button>
            <button
              type="button"
              className={s.actionBtn}
              onClick={(e) => onAddClick(e, false)}
              title="New sketch"
              aria-label="New sketch"
            >
              <AddFileIcon size={14} />
            </button>
            <button
              type="button"
              className={s.actionBtn}
              onClick={onEditClick}
              title="Rename"
              aria-label="Rename"
            >
              <EditIcon size={14} />
            </button>
            <RemoveButton
              onConfirm={isRoot ? onDropDb : onRemove}
              confirmText={isRoot ? "Drop all ?" : "Delete ?"}
            />
          </div>
        )}
      </div>
      <div
        className={
          isExpanded ? (isRoot ? s.rootChildren : s.children) : s.collapsed
        }
      >
        {createData.showNewItem && (
          <div className={s.newItem}>
            {createData.isFolder ? (
              <LuFolder size={15} className={s.icon} />
            ) : (
              <LuFile size={15} className={s.icon} />
            )}
            <NameInput
              onNameChange={onAdd}
              onCancel={onNewItemCancel}
              defaultValue={""}
            />
          </div>
        )}
        {sortedChildren.map((child) => {
          return (
            <FileStorageItem
              key={child.id}
              item={child}
              addItem={addItem}
              editItem={editItem}
              removeItem={removeItem}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              expandFolder={expandFolder}
              pruneExpandedFolders={pruneExpandedFolders}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Folder;
