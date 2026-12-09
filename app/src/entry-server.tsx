import { renderToString } from "react-dom/server";
import { App } from "./App";

export { content, validateContent } from "./content";
export { escapeHtml, headTags } from "./content/headTags";

export function render(): string {
  return renderToString(<App />);
}
