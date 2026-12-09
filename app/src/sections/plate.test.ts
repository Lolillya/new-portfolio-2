import { describe, expect, it } from "vitest";
import { clampPlate, lerp, plateBand } from "./plate";

describe("plateBand", () => {
  it("is the content box less the plate", () => {
    expect(plateBand(24, 1256, 200)).toEqual({ min: 24, max: 1056 });
  });
  it("is null when the content box is narrower than the plate", () => {
    expect(plateBand(24, 200, 200)).toBeNull();
  });
  it("fits a box exactly as wide as the plate", () => {
    expect(plateBand(24, 224, 200)).toEqual({ min: 24, max: 24 });
  });
  it("fails closed on NaN", () => {
    expect(plateBand(NaN, 1000, 200)).toBeNull();
    expect(plateBand(24, NaN, 200)).toBeNull();
  });
});

describe("clampPlate", () => {
  const band = { min: 24, max: 1056 };
  it("centres on the pointer in the middle", () => {
    expect(clampPlate(600, 200, band)).toBe(500);
  });
  it("stops at the left edge", () => {
    expect(clampPlate(0, 200, band)).toBe(24);
  });
  it("stops at the right edge", () => {
    expect(clampPlate(5000, 200, band)).toBe(1056);
  });
});

describe("lerp", () => {
  it("moves 15% of the way by default", () => {
    expect(lerp(0, 100)).toBeCloseTo(15);
  });
});
