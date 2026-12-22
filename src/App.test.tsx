import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { vi, describe, it, expect, beforeEach } from "vitest";
import db from "./db";
import { STORAGE_KEY } from "./constants";
import {
  add,
  edit,
  remove,
  collectItemIds,
} from "./components/FileStorage/helpers";
import NameInput from "./components/common/NameInput";
import HomePage from "./components/HomePage";
import Sidebar from "./components/Sidebar";
import FileStorage from "./components/FileStorage";
import languageList from "./language/languageList";
import { ThemeProvider, useThemeContext } from "./theme/ThemeContext";
import { StorageItem } from "./types";

const mockUseLiveQuery = vi.fn();
vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: (...args: unknown[]) => mockUseLiveQuery(...args),
}));

vi.mock("@excalidraw/excalidraw", () => ({
  defaultLang: { code: "en", label: "English" },
  languages: [
    { code: "__test__", label: "test language" },
    { code: "__test__.rtl", label: "test language (rtl)" },
    { code: "en", label: "English" },
    { code: "ru-RU", label: "Русский" },
  ],
}));

describe("FileStorage helpers", () => {
  const sampleTree: StorageItem[] = [
    {
      id: "root",
      name: "Sketches",
      isFolder: true,
      path: [],
      children: [
        {
          id: "folder-1",
          name: "Work",
          isFolder: true,
          path: ["root"],
          children: [
            {
              id: "file-1",
              name: "diagram",
              isFolder: false,
              path: ["root", "folder-1"],
            },
          ],
        },
      ],
    },
  ];

  it("adds nested items with computed path", () => {
    const result = add(sampleTree, "folder-1", {
      id: "file-2",
      name: "notes",
      isFolder: false,
    });
    const added = result[0].children?.[0].children?.[1];
    expect(added).toEqual({
      id: "file-2",
      name: "notes",
      isFolder: false,
      path: ["root", "folder-1"],
    });
  });

  it("edits an item by id without mutating input", () => {
    const result = edit(sampleTree, "file-1", { name: "renamed" });
    expect(result[0].children?.[0].children?.[0].name).toBe("renamed");
    expect(sampleTree[0].children?.[0].children?.[0].name).toBe("diagram");
  });

  it("removes a nested item by id", () => {
    const result = remove(sampleTree, "folder-1");
    expect(result[0].children).toEqual([]);
  });

  it("collects ids recursively", () => {
    expect(collectItemIds(sampleTree[0])).toEqual([
      "root",
      "folder-1",
      "file-1",
    ]);
  });
});

describe("NameInput", () => {
  it("submits once on Enter even when followed by blur", () => {
    const onNameChange = vi.fn();
    render(<NameInput defaultValue="hello" onNameChange={onNameChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "world" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.blur(input);
    expect(onNameChange).toHaveBeenCalledTimes(1);
    expect(onNameChange).toHaveBeenCalledWith("world");
  });

  it("cancels on Escape and does not submit on blur", () => {
    const onNameChange = vi.fn();
    const onCancel = vi.fn();
    render(
      <NameInput
        defaultValue="hello"
        onNameChange={onNameChange}
        onCancel={onCancel}
      />
    );
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Escape" });
    fireEvent.blur(input);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onNameChange).not.toHaveBeenCalled();
  });
});

describe("HomePage", () => {
  beforeEach(() => {
    mockUseLiveQuery.mockReset();
  });

  it("renders recent sketches sorted by lastModified descending", () => {
    mockUseLiveQuery.mockReturnValue([
      {
        fileId: "old",
        name: "Older Sketch",
        path: ["root"],
        data: { elements: [], appState: {}, files: {} },
        lastModified: 100,
      },
      {
        fileId: "new",
        name: "Newer Sketch",
        path: ["root"],
        data: { elements: [], appState: {}, files: {} },
        lastModified: 200,
      },
    ]);

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "Newer Sketch",
      "Older Sketch",
    ]);
  });

  it("shows empty state when there are no sketches", () => {
    mockUseLiveQuery.mockReturnValue([]);

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.getByText("There's nothing to show here")
    ).toBeInTheDocument();
  });

  it("creates a new sketch in the root folder and navigates to it", async () => {
    mockUseLiveQuery.mockReturnValue([]);
    const getSpy = vi.spyOn(db.storage, "get").mockResolvedValue([
      {
        id: "root",
        name: "Sketches",
        isFolder: true,
        path: [],
        children: [],
      },
    ]);
    const putSpy = vi.spyOn(db.storage, "put").mockResolvedValue(STORAGE_KEY);
    const addSpy = vi.spyOn(db.sketches, "add").mockResolvedValue(1);

    const SketchRouteSpy = () => {
      const { sketchId } = useParams();
      return <div data-testid="sketch-route">{sketchId}</div>;
    };

    try {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/:sketchId" element={<SketchRouteSpy />} />
          </Routes>
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole("button", { name: "New Sketch" }));

      const routeEl = await screen.findByTestId("sketch-route");
      const createdId = routeEl.textContent;
      expect(createdId).toBeTruthy();

      await waitFor(() => {
        expect(addSpy).toHaveBeenCalledTimes(1);
        expect(putSpy).toHaveBeenCalledTimes(1);
      });

      expect(addSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fileId: createdId,
          path: ["root"],
          data: { elements: [], appState: {}, files: {} },
        })
      );
      expect(putSpy).toHaveBeenCalledWith(
        [
          expect.objectContaining({
            id: "root",
            children: [
              expect.objectContaining({
                id: createdId,
                isFolder: false,
                path: ["root"],
              }),
            ],
          }),
        ],
        STORAGE_KEY
      );
    } finally {
      getSpy.mockRestore();
      putSpy.mockRestore();
      addSpy.mockRestore();
    }
  });
});

describe("Sidebar", () => {
  beforeEach(() => {
    mockUseLiveQuery.mockReset();
    mockUseLiveQuery.mockReturnValue([]);
  });

  it("expands via Open sidebar button and collapses via Collapse button and Escape", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Sidebar />
      </MemoryRouter>
    );

    const openBtn = screen.getByRole("button", { name: "Open sidebar" });
    const drawer = screen
      .getByRole("button", { name: "Collapse sidebar", hidden: true })
      .closest("[aria-hidden]");
    expect(drawer).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(openBtn);
    expect(drawer).toHaveAttribute("aria-hidden", "false");

    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(drawer).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(openBtn);
    expect(drawer).toHaveAttribute("aria-hidden", "false");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(drawer).toHaveAttribute("aria-hidden", "true");
  });

  it("shows rail Home button on sketch route and omits it in the rail on home route", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/"]}>
        <Sidebar />
      </MemoryRouter>
    );

    const homeLinksOnRoot = screen.getAllByRole("link", {
      name: "Home",
      hidden: true,
    });
    expect(homeLinksOnRoot).toHaveLength(1);
    expect(homeLinksOnRoot[0]).toHaveTextContent("Sketchbook");
    unmount();

    render(
      <MemoryRouter initialEntries={["/sketch-1"]}>
        <Sidebar />
      </MemoryRouter>
    );

    const homeLinksOnSketch = screen.getAllByRole("link", {
      name: "Home",
      hidden: true,
    });
    expect(homeLinksOnSketch).toHaveLength(2);
  });
});

describe("FileStorage root folder", () => {
  beforeEach(() => {
    localStorage.clear();
    mockUseLiveQuery.mockReset();
  });

  it("keeps root folder expanded even when expanded-folders is empty and header is clicked", () => {
    mockUseLiveQuery.mockReturnValue([
      {
        id: "root",
        name: "Sketches",
        isFolder: true,
        path: [],
        children: [
          {
            id: "file-1",
            name: "example.sketch",
            isFolder: false,
            path: ["root"],
          },
        ],
      },
    ]);

    render(
      <MemoryRouter>
        <FileStorage />
      </MemoryRouter>
    );

    const rootHeader = screen.getByText("Sketches").closest("[data-root]");
    expect(rootHeader).toHaveAttribute("data-root", "true");

    const child = screen.getByText("example.sketch");
    const childrenContainer = child.closest("[data-active]")?.parentElement;
    expect(childrenContainer?.className).toMatch(/rootChildren/);
    expect(childrenContainer?.className).not.toMatch(/collapsed/);

    fireEvent.click(rootHeader!);
    expect(childrenContainer?.className).toMatch(/rootChildren/);
    expect(childrenContainer?.className).not.toMatch(/collapsed/);
  });
});

describe("languageList", () => {
  it("excludes Excalidraw dev test languages", () => {
    expect(languageList.map((lang) => lang.code)).toEqual(["en", "ru-RU"]);
  });
});

describe("ThemeProvider storage isolation and theme-color sync", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = "";
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#000000";
    document.head.appendChild(meta);
  });

  const ThemeSpy = () => {
    const { theme, setTheme } = useThemeContext();
    return (
      <>
        <span data-testid="theme-value">{theme}</span>
        <button type="button" onClick={() => setTheme("dark")}>
          to-dark
        </button>
        <button type="button" onClick={() => setTheme("light")}>
          to-light
        </button>
      </>
    );
  };

  it("reads legacy key without deleting it, writes to prefixed key, and syncs theme-color", () => {
    localStorage.setItem("theme", JSON.stringify("dark"));

    render(
      <ThemeProvider>
        <ThemeSpy />
      </ThemeProvider>
    );

    expect(screen.getByTestId("theme-value")).toHaveTextContent("dark");
    expect(localStorage.getItem("theme")).toBe(JSON.stringify("dark"));
    expect(localStorage.getItem("sketchbook:theme")).toBe(
      JSON.stringify("dark")
    );
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    ).toBe("#1c1c21");

    fireEvent.click(screen.getByRole("button", { name: "to-light" }));
    expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
    expect(localStorage.getItem("theme")).toBe(JSON.stringify("dark"));
    expect(localStorage.getItem("sketchbook:theme")).toBe(
      JSON.stringify("light")
    );
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    ).toBe("#f7f7f9");
  });

  it("falls back to light theme when persisted value is invalid from a sibling app", () => {
    localStorage.setItem("theme", JSON.stringify("dracula"));

    render(
      <ThemeProvider>
        <ThemeSpy />
      </ThemeProvider>
    );

    expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
    expect(document.body.dataset.theme).toBe("light");
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    ).toBe("#f7f7f9");
  });
});
