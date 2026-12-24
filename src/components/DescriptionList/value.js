/**
 * Whether a value is worth showing. Nothing, an empty text and `false` are
 * empty; `0` and `"0"` are values (a balance of zero is not a missing one).
 */
export function hasValue(value) {
  return !(
    value === undefined ||
    value === null ||
    value === "" ||
    value === false
  );
}
