import { content, findPlaceholders, validateContent } from "./index";
import { projectLogos } from "./project-logos";
import { parse, skillIcons } from "./skill-icons";

test("the content is valid", () => {
  expect(validateContent(content)).toEqual([]);
});

test("the validator can fail: a broken href is caught", () => {
  const broken = structuredClone(content);
  broken.hero.actions.primary.href = "#nowhere";
  broken.contact.profiles[0]!.href = "http://insecure.example";
  expect(validateContent(broken)).toHaveLength(2);
});

test("a protocol-relative href is rejected, a local path is accepted", () => {
  const c = structuredClone(content);
  c.cv.href = "//evil.example";
  expect(validateContent(c)).toHaveLength(1);
  c.cv.href = "/cv.pdf";
  expect(validateContent(c)).toEqual([]);
});

test("the validator checks meta.lang and about.path", () => {
  const c = structuredClone(content) as unknown as { meta: { lang: string }; about: { path: string[] } };
  c.meta.lang = "fr";
  c.about.path = ["only one"];
  expect(validateContent(c as unknown as typeof content)).toHaveLength(2);
});

test("the validator checks the meta rules: description, title format and role", () => {
  const c = structuredClone(content);
  c.meta.description = "Something else.";
  expect(validateContent(c)).toEqual([expect.stringContaining("meta.description must equal hero.lede")]);
  const d = structuredClone(content);
  d.meta.title = "Someone · Designer";
  expect(validateContent(d)).toHaveLength(2);
  const e = structuredClone(content);
  e.meta.title = "No role here";
  expect(validateContent(e)).toHaveLength(2);
});

test("the validator catches empty and padded strings, and a wrong count", () => {
  const broken = structuredClone(content);
  broken.about.statement = " padded";
  broken.cv.label = "";
  broken.projects.items.pop();
  expect(validateContent(broken)).toHaveLength(3);
});

test("every skill logo key has an icon with at least one path", () => {
  const keys = content.skills.columns.flatMap((c) => c.items.map((i) => i.logo));
  for (const key of keys) {
    expect(skillIcons[key]?.paths.length, key).toBeGreaterThan(0);
    expect(skillIcons[key]?.viewBox, key).toMatch(/^0 0 \d+ \d+$/);
  }
});

test("every project logo key has a file; Prison Coin has none", () => {
  for (const { name, logo } of content.projects.items) {
    if (logo !== null) expect(projectLogos[logo], name).toBeTruthy();
  }
  expect(content.projects.items.find((p) => p.name === "Prison Coin")?.logo).toBeNull();
  expect(content.projects.items.find((p) => p.name.startsWith("Multimodal"))?.logo).toBe("infectino");
});

test("copy matches COPY.md (spot checks)", () => {
  expect(content.hero.headline).toEqual(["Hello.", "I’m Jerald."]);
  expect(content.experience.entries[3]?.description).toBe(
    "Built Node.js and TypeScript services and REST APIs for gameplay loops and Ethereum smart-contract interactions, and fixed game-state bottlenecks.",
  );
  expect(content.skills.also.rows[6]).toEqual({ label: "Blockchain", names: ["Solidity", "Hardhat", "MetaMask", "Ethereum"] });
  expect(content.footer.copyright).toBe("© 2026 ir1ya");
  expect(content.a11y).toEqual({ menu: "Menu", closeMenu: "Close menu", sections: "Sections", aboutHeading: "About", skipLink: "Skip to content", pathConnector: "to" });
});

// Launch gate (Phase 5): run with LAUNCH=1 to list every placeholder still in the content.
test.runIf(process.env.LAUNCH === "1")("no placeholders are left", () => {
  expect(findPlaceholders(content)).toEqual([]);
});

test("an icon with an unsupported element, transform or style throws", () => {
  const svg = (inner: string) => `<svg viewBox="0 0 24 24">${inner}</svg>`;
  expect(() => parse(svg('<path d="M0 0h1v1z"/>'), "ok.svg")).not.toThrow();
  expect(() => parse(svg('<circle r="1"/>'), "a.svg")).toThrow(/circle/);
  expect(() => parse(svg('<path d="M0 0" transform="scale(2)"/>'), "b.svg")).toThrow(/transform/);
  expect(() => parse(svg('<path d="M0 0" style="fill:red"/>'), "c.svg")).toThrow(/style/);
});
