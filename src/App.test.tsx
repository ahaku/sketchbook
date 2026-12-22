import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect, beforeEach } from "vitest";
import {
  add,
  edit,
  remove,
  collectItemIds,
} from "./components/FileStorage/helpers";
import NameInput from "./components/common/NameInput";
import HomePage from "./components/HomePage";
import { StorageItem } from "./types";

const mockUseLiveQuery = vi.fn();
vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: (...args: unknown[]) => mockUseLiveQuery(...args),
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
});
