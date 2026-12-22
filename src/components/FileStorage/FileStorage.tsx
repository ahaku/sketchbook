import { useLiveQuery } from "dexie-react-hooks";
import { STORAGE_KEY } from "../../constants";
import db from "../../db";
import { updateStorage } from "../../db/db";
import { useLocalStorage } from "../../hooks";
import { StorageItem } from "../../types";
import { add, edit, remove } from "./helpers";
import FileStorageItem from "./Item";
import s from "./FileStorage.module.scss";

const FileStorage = () => {
  const storage = useLiveQuery(() => db.storage.get(STORAGE_KEY));
  const [expandedFolders, setExpandedFolders] = useLocalStorage<string[]>(
    "expanded-folders",
    []
  );

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(
      expandedFolders.includes(folderId)
        ? expandedFolders.filter((id) => id !== folderId)
        : [...expandedFolders, folderId]
    );
  };

  const expandFolder = (folderId: string) => {
    if (!expandedFolders.includes(folderId)) {
      setExpandedFolders([...expandedFolders, folderId]);
    }
  };

  const pruneExpandedFolders = (removedIds: string[]) => {
    if (removedIds.length === 0) return;
    const removedSet = new Set(removedIds);
    const next = expandedFolders.filter((id) => !removedSet.has(id));
    if (next.length !== expandedFolders.length) {
      setExpandedFolders(next);
    }
  };

  const addItem = (parentId: string, itemToAdd: StorageItem) => {
    if (storage) {
      const newItems = add(storage, parentId, itemToAdd);
      updateStorage(newItems);
    }
  };

  const editItem = (itemId: string, patch: Partial<StorageItem>) => {
    if (storage) {
      const newItems = edit(storage, itemId, patch);
      updateStorage(newItems);
    }
  };

  const removeItem = (itemId: string) => {
    if (storage) {
      const newItems = remove(storage, itemId);
      updateStorage(newItems);
    }
  };

  return (
    <div className={s.fileStorage}>
      {storage?.map((item) => {
        return (
          <FileStorageItem
            key={item.id}
            item={item}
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
  );
};

export default FileStorage;
