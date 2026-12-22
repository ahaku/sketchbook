import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Link } from "react-router-dom";
import db from "../../db";
import LoadingText from "../common/LoadingText";
import s from "./HomePage.module.scss";

const HomePage = () => {
  const [hasError, setHasError] = useState(false);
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
