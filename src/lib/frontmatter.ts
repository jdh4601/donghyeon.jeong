import { parse } from "yaml";

export function splitNote(text: string) {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  return {
    properties: match ? (parse(match[1]) ?? {}) : {},
    markdown: text.slice(match?.[0].length ?? 0),
  };
}
