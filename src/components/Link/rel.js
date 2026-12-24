/**
 * The `rel` of a link. A link that opens a new tab (`target="_blank"`) always
 * gets `noopener noreferrer`, merged with the tokens the caller gave, so the
 * new page cannot reach back into this one through `window.opener`.
 */
export function linkRel(target, rel) {
  const given = typeof rel === "string" ? rel.split(/\s+/).filter(Boolean) : [];
  if (target !== "_blank") return given.length ? given.join(" ") : undefined;
  const all = [...given];
  for (const token of ["noopener", "noreferrer"])
    if (!all.includes(token)) all.push(token);
  return all.join(" ");
}
