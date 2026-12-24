// Loads every example once: the component (for the live preview) and its
// raw source (for the Code tab). Reference examples by "folder/FileName".
const modules = import.meta.glob("./examples/**/*.jsx", { eager: true });
const sources = import.meta.glob("./examples/**/*.jsx", {
  eager: true,
  query: "?raw",
  import: "default",
});

export function getExample(path) {
  const key = `./examples/${path}.jsx`;
  if (!modules[key]) throw new Error(`Example not found: ${path}`);
  return { Component: modules[key].default, code: sources[key] };
}
