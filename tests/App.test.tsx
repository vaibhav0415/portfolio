import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "../src/App";
import { projects } from "../src/data/projects";

afterEach(cleanup);

describe("App", () => {
  it("shows every project, even without WebGL", () => {
    render(<App />);
    for (const { title } of projects) expect(screen.getByRole("heading", { name: title })).toBeDefined();
  });

  it("toggles and remembers the theme", () => {
    document.documentElement.classList.add("dark");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /theme/i }));

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
  });
});
