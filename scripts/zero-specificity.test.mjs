// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import {
  lowerCss,
  lowerSelector,
  splitSelectorList,
} from "./zero-specificity.mjs";

const R = String.raw;

test("plain single-class utilities are lowered", () => {
  assert.equal(lowerSelector(R`.px-4`), R`:where(.px-4)`);
  assert.equal(lowerSelector(R`.bg-\(--ui-bg\)`), R`:where(.bg-\(--ui-bg\))`);
  assert.equal(lowerSelector(R`.px-2\.5`), R`:where(.px-2\.5)`);
  assert.equal(
    lowerSelector(R`.rounded-\[0\.375rem\]`),
    R`:where(.rounded-\[0\.375rem\])`,
  );
});

test("variants keep their own specificity", () => {
  for (const sel of [
    R`.hover\:bg-x:hover`,
    R`.disabled\:hover\:bg-transparent:disabled:hover`,
    R`:is(:where(.peer):checked~.peer-checked\:opacity-100)`,
    R`.has-\[\:focus-visible\]\:ring-2:has(:focus-visible)`,
    R`.\[\&_option\]\:bg-x option`,
    R`.ui-scroll:hover::-webkit-scrollbar-thumb`,
    R`:where(.divide-x>:not(:last-child))`,
    ".a.b",
    "button",
  ]) {
    assert.equal(lowerSelector(sel), sel);
  }
});

test("pseudo-elements stay outside the wrapper", () => {
  assert.equal(
    lowerSelector(R`.before\:absolute:before`),
    R`:where(.before\:absolute):before`,
  );
  assert.equal(
    lowerSelector(R`.placeholder\:text-x::placeholder`),
    R`:where(.placeholder\:text-x)::placeholder`,
  );
  assert.equal(
    lowerSelector(R`.selection\:bg-transparent ::selection`),
    R`:where(.selection\:bg-transparent) ::selection`,
  );
  assert.equal(
    lowerSelector(R`.ui-scroll::-webkit-scrollbar-thumb`),
    R`:where(.ui-scroll)::-webkit-scrollbar-thumb`,
  );
  // A `::` inside an escaped class name is not a pseudo-element.
  assert.equal(
    lowerSelector(
      R`.\[\&\:\:-webkit-search-cancel-button\]\:appearance-none::-webkit-search-cancel-button`,
    ),
    R`:where(.\[\&\:\:-webkit-search-cancel-button\]\:appearance-none)::-webkit-search-cancel-button`,
  );
});

test("shapes with nothing safe to wrap are left alone", () => {
  for (const sel of ["::selection", "*::before", ".a>::before"]) {
    assert.equal(lowerSelector(sel), sel);
  }
});

test("selector lists split on top-level commas only", () => {
  assert.deepEqual(splitSelectorList(".a,.b:is(.c,.d),.e"), [
    ".a",
    ".b:is(.c,.d)",
    ".e",
  ]);
  assert.deepEqual(splitSelectorList(R`.rounded-\[min\(a\,b\)\],.x`), [
    R`.rounded-\[min\(a\,b\)\]`,
    ".x",
  ]);
});

test("only plain rules inside @layer utilities change", async () => {
  const css = R`@layer properties{*,:before,:after,::backdrop{--a:0}}
@layer theme{:root,:host{--b:1}}
@layer utilities{.px-4{padding-inline:1rem}.a,.b:hover{color:red}@media (hover:hover){.hover\:x:hover{color:blue}}.c::before{content:""}@keyframes spin{to{transform:none}}}
:root,[data-theme=light]{--ui:1}
.px-4{margin:0}
@keyframes k{from{opacity:0}}`;
  const want = R`@layer properties{*,:before,:after,::backdrop{--a:0}}
@layer theme{:root,:host{--b:1}}
@layer utilities{:where(.px-4){padding-inline:1rem}:where(.a),.b:hover{color:red}@media (hover:hover){.hover\:x:hover{color:blue}}:where(.c)::before{content:""}@keyframes spin{to{transform:none}}}
:root,[data-theme=light]{--ui:1}
.px-4{margin:0}
@keyframes k{from{opacity:0}}`;
  assert.equal(await lowerCss(css), want);
});
