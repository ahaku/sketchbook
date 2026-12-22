import { StorageItem } from "../../../types";
import File from "./File";
import Folder from "./Folder";

interface FileStorageItemProps {
  item: StorageItem;
  addItem: (parentId: string, itemToAdd: StorageItem) => void;
  editItem: (itemId: string, patch: Partial<StorageItem>) => void;
  removeItem: (itemId: string) => void;
  expandedFolders: string[];
  toggleFolder: (folderId: string) => void;
  expandFolder: (folderId: string) => void;
  pruneExpandedFolders: (removedIds: string[]) => void;
}

const FileStorageItem = ({
  item,
  addItem,
  editItem,
  removeItem,
  expandedFolders,
  toggleFolder,
  expandFolder,
  pruneExpandedFolders,
}: FileStorageItemProps) => {
  const { isFolder } = item;

  if (!isFolder) {
    return <File item={item} editItem={editItem} removeItem={removeItem} />;
  }

  return (
    <Folder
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
};

export default FileStorageItem;
