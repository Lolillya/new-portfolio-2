import { act, render, screen } from "@testing-library/react";
import { useActiveId } from "./useActiveId";

let callback: IntersectionObserverCallback;
const observed: string[] = [];

beforeEach(() => {
  observed.length = 0;
  globalThis.IntersectionObserver = class {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe(el: Element) {
      observed.push(el.id);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});

function Probe() {
  const active = useActiveId(["one", "two"]);
  return (
    <>
      <div id="one" />
      <div id="two" />
      <output>{active}</output>
    </>
  );
}

const cross = (id: string, isIntersecting: boolean) =>
  act(() => callback([{ target: document.getElementById(id)!, isIntersecting } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));

test("starts on the first id and observes every element", () => {
  render(<Probe />);
  expect(screen.getByRole("status")).toHaveTextContent("one");
  expect(observed).toEqual(["one", "two"]);
});

test("follows the element crossing the line and keeps the last while none does", () => {
  render(<Probe />);
  cross("two", true);
  expect(screen.getByRole("status")).toHaveTextContent("two");
  cross("two", false);
  expect(screen.getByRole("status")).toHaveTextContent("two");
});
