import { StrictMode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { App } from "./App";

test("a click on the nested live value reaches the button exactly once", () => {
  render(<App />);
  fireEvent.click(screen.getByText("Count: 0"));
  expect(screen.getByRole("button", { name: "Count: 1 Add one" })).toBeEnabled();
});

test("the native button stays in the tab order and keeps focus on rerender", () => {
  const view = render(<App />);
  const button = screen.getByRole("button");
  expect(button).toBeInstanceOf(HTMLButtonElement);
  expect(button.tabIndex).toBe(0);
  button.focus();
  expect(button).toHaveFocus();
  fireEvent.click(button);
  view.rerender(<App />);
  expect(screen.getByRole("button", { name: "Count: 1 Add one" })).toHaveFocus();
});

test("a new instance starts at zero after an earlier one was removed", () => {
  const first = render(<App />);
  fireEvent.click(first.getByRole("button"));
  first.unmount();
  render(<App />);
  expect(screen.getByRole("button")).toHaveAccessibleName("Count: 0 Add one");
});

test("separate copies on the same page do not share state", () => {
  const left = within(render(<App />).container);
  const right = within(render(<App />).container);
  fireEvent.click(left.getByRole("button"));
  expect(right.getByRole("button")).toHaveAccessibleName("Count: 0 Add one");
  fireEvent.click(right.getByRole("button"));
  fireEvent.click(right.getByRole("button"));
  expect(left.getByRole("button")).toHaveAccessibleName("Count: 1 Add one");
  expect(right.getByRole("button")).toHaveAccessibleName("Count: 2 Add one");
});

test("embedding the starter inside a form does not submit it", () => {
  const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(<form onSubmit={submit}><App /></form>);
  fireEvent.click(screen.getByRole("button"));
  expect(submit).not.toHaveBeenCalled();
  expect(screen.getByText("Count: 1")).toBeVisible();
});

test("batched activations keep the same live region across digit boundaries", () => {
  render(<StrictMode><App /></StrictMode>);
  const button = screen.getByRole("button");
  const region = screen.getByText("Count: 0");
  let previous = 0;
  for (const n of [1, 9, 10, 11, 99, 100]) {
    const remaining = n - previous;
    previous = n;
    act(() => {
      for (let i = 0; i < remaining; i++) button.click();
    });
    expect(button).toHaveAccessibleName(`Count: ${n} Add one`);
    expect(screen.getByText(`Count: ${n}`)).toBe(region);
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
  }
});

test("all short sequences of clicks, rerenders and keyed resets match the visible count", () => {
  for (let mask = 0; mask < 81; mask++) {
    let key = 0;
    let expected = 0;
    const view = render(<App key={key} />);
    const page = within(view.container);
    for (let i = 0; i < 4; i++) {
      const action = Math.floor(mask / 3 ** i) % 3;
      if (action === 0) {
        fireEvent.click(page.getByRole("button"));
        expected++;
      } else {
        if (action === 2) {
          key++;
          expected = 0;
        }
        view.rerender(<App key={key} />);
      }
      expect(page.getByRole("button")).toHaveAccessibleName(`Count: ${expected} Add one`);
    }
    view.unmount();
  }
});
