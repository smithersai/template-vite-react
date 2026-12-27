import { render, screen, fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import { App } from "./App";

test("renders heading", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "template-vite-react",
  );
});

test("increments counter on click", () => {
  render(<App />);
  const button = screen.getByRole("button");
  expect(button).toHaveAttribute("type", "button");
  expect(button).toHaveTextContent("Count: 0");
  const counter = screen.getByText("Count: 0");
  expect(counter).toHaveAttribute("aria-live", "polite");
  expect(counter).toHaveAttribute("aria-atomic", "true");
  fireEvent.click(button);
  expect(button).toHaveTextContent("Count: 1");
  expect(screen.getByText("Count: 1")).toBe(counter);
  expect(counter).toHaveAttribute("aria-atomic", "true");
});

test("increments counter across repeated clicks", () => {
  render(<App />);
  const button = screen.getByRole("button");
  fireEvent.click(button);
  fireEvent.click(button);
  fireEvent.click(button);
  expect(button).toHaveTextContent("Count: 3");
  expect(screen.getByText("Count: 3")).toHaveAttribute("aria-live", "polite");
});
