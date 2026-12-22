import { languages } from "@excalidraw/excalidraw";

export default languages.filter((lang) => !lang.code.startsWith("__test__"));
