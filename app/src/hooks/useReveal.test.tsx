import { StrictMode } from "react";
import { act, render } from "@testing-library/react";
import { useReveal } from "./useReveal";

type Callback = (entries: { target: Element; isIntersecting: boolean }[]) => void;
let callback: Callback;
let disconnected = 0;
const observed: Element[] = [];

beforeEach(() => {
  observed.length = 0;
  disconnected = 0;
  globalThis.IntersectionObserver = class {
    constructor(cb: Callback) {
      callback = cb;
    }
    observe = (el: Element) => void observed.push(el);
    unobserve = (el: Element) => void observed.splice(observed.indexOf(el), 1);
    disconnect = () => {
      disconnected++;
      observed.length = 0;
    };
  } as unknown as typeof IntersectionObserver;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
  })) as typeof window.matchMedia;
});

function Fixture() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref}>
      <p data-reveal data-testid="onscreen" />
      <p data-reveal data-reveal-batch data-testid="a" />
      <p data-reveal data-reveal-batch data-testid="b" />
    </div>
  );
}

// jsdom has no layout: put "onscreen" at the top of the viewport and the rest below it.
const renderPlaced = () => {
  const proto = HTMLElement.prototype;
  const original = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function (this: HTMLElement) {
    return {
      top: this.dataset.testid === "onscreen" ? 0 : window.innerHeight + 50,
    } as DOMRect;
  };
  const view = render(<Fixture />);
  proto.getBoundingClientRect = original;
  return view;
};

test("arms only elements below the fold, then reveals a batch with a stagger index", () => {
  const { getByTestId } = renderPlaced();
  expect(getByTestId("onscreen")).not.toHaveAttribute("data-reveal-armed");
  expect(getByTestId("a")).toHaveAttribute("data-reveal-armed");
  act(() =>
    callback([
      { target: getByTestId("a"), isIntersecting: true },
      { target: getByTestId("b"), isIntersecting: true },
    ]),
  );
  expect(getByTestId("a")).toHaveAttribute("data-revealed");
  expect(getByTestId("a").style.getPropertyValue("--i")).toBe("0");
  expect(getByTestId("b").style.getPropertyValue("--i")).toBe("1");
  expect(observed).toHaveLength(0);
});

test("arms nothing under reduced motion", () => {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
  })) as typeof window.matchMedia;
  const { container } = renderPlaced();
  expect(container.querySelector("[data-reveal-armed]")).toBeNull();
});

test("unmounting disconnects the observer and clears the arming", () => {
  const { getByTestId, unmount } = renderPlaced();
  const a = getByTestId("a");
  unmount();
  expect(disconnected).toBe(1);
  expect(a).not.toHaveAttribute("data-reveal-armed");
});

test("a StrictMode remount re-arms cleanly", () => {
  const view = (() => {
    const proto = HTMLElement.prototype;
    const original = proto.getBoundingClientRect;
    proto.getBoundingClientRect = () => ({ top: window.innerHeight + 50 }) as DOMRect;
    const v = render(
      <StrictMode>
        <Fixture />
      </StrictMode>,
    );
    proto.getBoundingClientRect = original;
    return v;
  })();
  expect(disconnected).toBe(1);
  expect(view.getByTestId("a")).toHaveAttribute("data-reveal-armed");
  expect(observed).toHaveLength(3);
});

test("on a wide screen a unit is triggered by its [data-reveal-wide] ancestor, and no --i is set without data-reveal-batch", () => {
  const { matchMedia } = window;
  window.matchMedia = ((query: string) => ({ ...matchMedia(query), matches: query.includes("min-width") })) as typeof window.matchMedia;
  const proto = HTMLElement.prototype;
  const original = proto.getBoundingClientRect;
  proto.getBoundingClientRect = () => ({ top: window.innerHeight + 50 }) as DOMRect;
  const { getByTestId } = render(
    <div>
      <Wide />
    </div>,
  );
  proto.getBoundingClientRect = original;
  window.matchMedia = matchMedia;
  expect(observed).toEqual([getByTestId("row")]);
  act(() => callback([{ target: getByTestId("row"), isIntersecting: true }]));
  expect(getByTestId("c1")).toHaveAttribute("data-revealed");
  expect(getByTestId("c2")).toHaveAttribute("data-revealed");
  expect(getByTestId("c1").style.getPropertyValue("--i")).toBe("");
});

function Wide() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref}>
      <div data-reveal-wide data-testid="row">
        <p data-reveal data-testid="c1" />
        <p data-reveal data-testid="c2" />
      </div>
    </div>
  );
}
