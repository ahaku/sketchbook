import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuPlus } from "react-icons/lu";
import { STORAGE_KEY } from "../../constants";
import db from "../../db";
import { updateStorage } from "../../db/db";
import { uuidv4 } from "../../helpers/utils";
import { StorageItem } from "../../types";
import { add } from "../FileStorage/helpers";
import LoadingText from "../common/LoadingText";
import s from "./HomePage.module.scss";

const HomePage = () => {
  const navigate = useNavigate();
  const [hasError, setHasError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const allSketches = useLiveQuery(async () => {
    try {
      const result = await db.sketches.toArray();
      return result;
    } catch (error) {
      console.error(error);
      setHasError(true);
      return [];
    }
  }, []);

  const onCreateSketch = async () => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      const storage = (await db.storage.get(STORAGE_KEY)) || [];
      const root =
        storage.find(
          (item) => item.isFolder && (!item.path || item.path.length === 0)
        ) ?? storage.find((item) => item.isFolder);

      const fileId = uuidv4();
      const name = new Date().toLocaleString();
      const newItem: StorageItem = {
        id: fileId,
        name,
        isFolder: false,
      };

      let sketchPath: string[];
      let updatedStorage: StorageItem[];

      if (root) {
        sketchPath = [...(root.path || []), root.id];
        updatedStorage = add(storage, root.id, newItem);
      } else {
        const rootId = uuidv4();
        sketchPath = [rootId];
        updatedStorage = [
          ...storage,
          {
            id: rootId,
            name: "Sketches",
            isFolder: true,
            path: [],
            children: [{ ...newItem, path: [rootId] }],
          },
        ];
      }

      await db.sketches.add({
        fileId,
        name,
        path: sketchPath,
        data: {
          elements: [],
          appState: {},
          files: {},
        },
        lastModified: Date.now(),
      });
      await updateStorage(updatedStorage);
      navigate(`/${fileId}`);
    } catch (error) {
      console.error("Failed to create sketch:", error);
    } finally {
      setIsCreating(false);
    }
  };

  if (hasError) {
    return <div className={s.home}>Something went wrong</div>;
  }

  if (allSketches === undefined) {
    return (
      <div className={s.home}>
        <div className={s.loadingWrapper}>
          <LoadingText />
        </div>
      </div>
    );
  }

  const sortedSketches = [...allSketches].sort(
    (a, b) => b.lastModified - a.lastModified
  );

  return (
    <div className={s.home}>
      <div className={s.recent}>
        <h2>Recent Sketches</h2>
        <button
          type="button"
          className={s.newSketchBtn}
          onClick={onCreateSketch}
          disabled={isCreating}
        >
          <LuPlus size={15} />
          <span>New Sketch</span>
        </button>
        {sortedSketches.length > 0 ? (
          sortedSketches.map((sketch) => (
            <Link to={`/${sketch.fileId}`} key={sketch.fileId}>
              <div className={s.file}>
                <span>{sketch.name || sketch.fileId}</span>
              </div>
            </Link>
          ))
        ) : (
          <span>There's nothing to show here</span>
        )}
      </div>
    </div>
  );
};

export default HomePage;
