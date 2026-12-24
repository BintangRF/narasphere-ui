// React Hook Form resolver for schema libraries, so the library doesn't need
// @hookform/resolvers. Supports any Standard Schema library (Zod 3.24+ / 4,
// Valibot 1, ArkType 2…) and older Zod versions through safeParseAsync.
// Returns the first error per field.

function setPath(target, path, value) {
  let node = target;
  path.forEach((key, i) => {
    if (i === path.length - 1) {
      if (node[key] === undefined) node[key] = value;
    } else {
      if (node[key] === undefined || typeof node[key] !== "object")
        node[key] = typeof path[i + 1] === "number" ? [] : {};
      node = node[key];
    }
  });
}

function toErrors(issues) {
  const errors = {};
  for (const issue of issues) {
    const path = issue.path.length ? issue.path : ["root"];
    setPath(errors, path, {
      type: issue.type ?? "validation",
      message: issue.message,
    });
  }
  return errors;
}

/** Create a resolver from a schema: useForm({ resolver: schemaResolver(schema) }). */
export function schemaResolver(schema) {
  return async (values) => {
    const standard = schema?.["~standard"];
    if (standard && typeof standard.validate === "function") {
      const result = await standard.validate(values);
      if (!result.issues) return { values: result.value, errors: {} };
      return {
        values: {},
        errors: toErrors(
          result.issues.map((i) => ({
            message: i.message,
            path: (i.path ?? []).map((p) =>
              p && typeof p === "object" ? p.key : p,
            ),
          })),
        ),
      };
    }

    if (typeof schema?.safeParseAsync === "function") {
      const result = await schema.safeParseAsync(values);
      if (result.success) return { values: result.data, errors: {} };
      return {
        values: {},
        errors: toErrors(
          result.error.issues.map((i) => ({
            message: i.message,
            path: i.path,
            type: i.code,
          })),
        ),
      };
    }

    throw new Error(
      "<Form schema> expects a Standard Schema (Zod, Valibot, ArkType…). For other libraries, pass `resolver` instead.",
    );
  };
}

/** Alias kept for readability when using Zod. */
export const zodResolver = schemaResolver;
