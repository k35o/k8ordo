/** Write a value at a dotted path, creating the objects the path implies. */
export const setPath = (
  root: Record<string, unknown>,
  path: string,
  value: unknown,
): void => {
  const keys = path.split('.');
  const last = keys.pop() ?? path;
  let at = root;
  for (const key of keys) {
    at[key] ??= {};
    at = at[key] as Record<string, unknown>;
  }
  at[last] = value;
};

/** Turn an issue's path into the `name` of the input that produced it. */
export const nameOf = (path: readonly PropertyKey[]): string => {
  let name = '';
  for (const segment of path) {
    if (typeof segment === 'number') {
      name += `[${String(segment)}]`;
    } else {
      name += name === '' ? String(segment) : `.${String(segment)}`;
    }
  }
  return name;
};
