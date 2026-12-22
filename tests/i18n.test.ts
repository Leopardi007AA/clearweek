import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import it_ from "../src/i18n/it.json";

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("i18n", () => {
  it("English and Italian have exactly the same keys", () => {
    expect(Object.keys(it_).sort()).toEqual(Object.keys(en).sort());
  });
  it("every key has the same {placeholders} in both languages", () => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(it_[k]), k).toEqual(placeholders(en[k]));
    }
  });
  it("no empty strings", () => {
    for (const v of [...Object.values(en), ...Object.values(it_)]) expect(v.trim().length).toBeGreaterThan(0);
  });
});
