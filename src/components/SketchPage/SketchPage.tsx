import { useParams } from "react-router-dom";
import s from "./SketchPage.module.scss";
import { Excalidraw } from "@excalidraw/excalidraw";
import type {
  AppState,
  BinaryFiles,
  LibraryItems,
} from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import { useLiveQuery } from "dexie-react-hooks";
import db from "../../db";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sketch, SketchData } from "../../types";
import { useThemeContext } from "../../theme/ThemeContext";
import { useLocalStorage } from "../../hooks";
import { useLanguageContext } from "../../language/LanguageContext";

const DEBOUNCE_TIME = 1000;

const DEFAULT_APP_STATE: Partial<AppState> = {
  currentItemStrokeWidth: 1,
};

const PERSISTED_APP_STATE_KEYS: readonly (keyof AppState)[] = [
  "viewBackgroundColor",
  "gridSize",
  "gridStep",
  "gridModeEnabled",
  "scrollX",
  "scrollY",
  "zoom",
  "zenModeEnabled",
  "viewModeEnabled",
  "objectsSnapModeEnabled",
  "stats",
  "exportBackground",
  "exportEmbedScene",
  "exportWithDarkMode",
  "exportScale",
  "currentItemStrokeColor",
  "currentItemBackgroundColor",
  "currentItemFillStyle",
  "currentItemStrokeWidth",
  "currentItemStrokeStyle",
  "currentItemRoughness",
  "currentItemOpacity",
  "currentItemFontFamily",
  "currentItemFontSize",
  "currentItemTextAlign",
  "currentItemStartArrowhead",
  "currentItemEndArrowhead",
  "currentItemRoundness",
  "currentItemArrowType",
];

function sanitizeAppState(
  appState: Partial<AppState> | undefined
): Partial<AppState> {
  if (!appState || typeof appState !== "object") {
    return {};
  }
  const clean: Record<string, unknown> = {};
  for (const key of PERSISTED_APP_STATE_KEYS) {
    if (key in appState && appState[key] !== undefined) {
      clean[key] = appState[key];
    }
  }
  return clean as Partial<AppState>;
}

function getSceneSignature(
  elements: readonly ExcalidrawElement[],
  appState: Partial<AppState>,
  files: BinaryFiles
): string {
  const elPart = elements
    .map(
      (el) => `${el.id}:${el.version}:${el.versionNonce}:${el.isDeleted ? 1 : 0}`
    )
    .join(",");
  const filePart = Object.keys(files).sort().join(",");
  return `${elements.length}|${elPart}|${filePart}|${JSON.stringify(appState)}`;
}

const SketchPage = () => {
  const { sketchId } = useParams();
  const { theme } = useThemeContext();
  const { langCode } = useLanguageContext();
  const [libraryItems, setLibraryItems] = useLocalStorage<LibraryItems>(
    "library-items",
    []
  );
  const [sketch, setSketch] = useState<Sketch | undefined>(undefined);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const [loading, setLoading] = useState(true);
  const dataRef = useRef<SketchData>({ elements: [], appState: {}, files: {} });
  const isDirtyRef = useRef(false);
  const lastSavedSignatureRef = useRef<string | null>(null);
  const latestSignatureRef = useRef<string | null>(null);
  const activeSketchIdRef = useRef<string | undefined>(sketchId);

  const liveName = useLiveQuery(async () => {
    if (!sketchId) return undefined;
    const row = await db.sketches.where("fileId").equals(sketchId).first();
    return row?.name;
  }, [sketchId]);

  const displayName = liveName ?? sketch?.name ?? "";

  useEffect(() => {
    if (displayName) {
      document.title = "Sketchbook | " + displayName;
    } else {
      document.title = "Sketchbook";
    }

    return () => {
      document.title = "Sketchbook";
    };
  }, [displayName]);

  useEffect(() => {
    document.documentElement.lang = langCode;
  }, [langCode]);

  const flushSave = useCallback((targetId?: string) => {
    if (debounceRef.current !== undefined) {
      clearTimeout(debounceRef.current);
      debounceRef.current = undefined;
    }
    const id = targetId ?? activeSketchIdRef.current;
    if (!id || !isDirtyRef.current) {
      return;
    }
    const snapshot = dataRef.current;
    const savedSig = latestSignatureRef.current;
    isDirtyRef.current = false;
    lastSavedSignatureRef.current = savedSig;
    db.sketches
      .where("fileId")
      .equals(id)
      .modify({
        data: {
          elements: snapshot.elements,
          appState: snapshot.appState,
          files: snapshot.files,
        },
        lastModified: Date.now(),
      })
      .catch((err) => console.error("Failed to save sketch:", err));
  }, []);

  const debouncedSave = useCallback(() => {
    if (debounceRef.current !== undefined) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      debounceRef.current = undefined;
      flushSave();
    }, DEBOUNCE_TIME);
  }, [flushSave]);

  useEffect(() => {
    const handleFlush = () => flushSave();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushSave();
      }
    };
    window.addEventListener("beforeunload", handleFlush);
    window.addEventListener("pagehide", handleFlush);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("beforeunload", handleFlush);
      window.removeEventListener("pagehide", handleFlush);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [flushSave]);

  useEffect(() => {
    let cancelled = false;
    activeSketchIdRef.current = sketchId;
    setLoading(true);
    setSketch(undefined);
    dataRef.current = { elements: [], appState: {}, files: {} };
    isDirtyRef.current = false;
    lastSavedSignatureRef.current = null;
    latestSignatureRef.current = null;

    const getSketch = async () => {
      try {
        const result = await db.sketches
          .where("fileId")
          .equals(sketchId || "")
          .first();

        if (!cancelled) {
          setSketch(result);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setSketch(undefined);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    getSketch();

    return () => {
      cancelled = true;
      flushSave(sketchId);
      dataRef.current = { elements: [], appState: {}, files: {} };
      isDirtyRef.current = false;
      lastSavedSignatureRef.current = null;
      latestSignatureRef.current = null;
    };
  }, [sketchId, flushSave]);

  const initialData = useMemo(() => {
    if (!sketch) return undefined;
    return {
      elements: sketch.data.elements,
      appState: {
        ...DEFAULT_APP_STATE,
        ...sanitizeAppState(sketch.data.appState),
      },
      files: sketch.data.files,
      libraryItems,
    };
    // Intentionally omit libraryItems so library changes don't reset initialData
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sketch]);

  if (loading) {
    return <div className={s.noData}>Loading...</div>;
  }

  if (!loading && !sketch) {
    return <div className={s.noData}>Unable to find</div>;
  }

  return (
    <div className={s.sketchPage}>
      <div className={s.excalidraWrapper}>
        <Excalidraw
          key={sketch?.fileId}
          theme={theme}
          initialData={initialData}
          onChange={(elements, state, files) => {
            const cleanAppState = sanitizeAppState(state);
            const signature = getSceneSignature(elements, cleanAppState, files);
            dataRef.current = { elements, appState: cleanAppState, files };
            latestSignatureRef.current = signature;

            if (lastSavedSignatureRef.current === null) {
              lastSavedSignatureRef.current = signature;
              return;
            }

            if (signature !== lastSavedSignatureRef.current) {
              isDirtyRef.current = true;
              debouncedSave();
            }
          }}
          onLibraryChange={(items) => {
            setLibraryItems(items);
          }}
          name={displayName}
          langCode={langCode}
        />
      </div>
    </div>
  );
};

export default SketchPage;
