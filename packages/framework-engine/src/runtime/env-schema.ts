import { explain, readText } from '@k8ordo/field';
import type { Issue, ObjectData } from '@k8ordo/field';

export const ENV_MODULE = 'src/env.ts';

export type EnvSide = 'server' | 'client';

export type EnvSource = Readonly<Record<string, string | undefined>>;

export type EnvRead =
  | { readonly values: Readonly<Record<string, unknown>> }
  | { readonly problem: string };

const isDeclaration = (value: unknown): value is ObjectData =>
  typeof value === 'object' &&
  value !== null &&
  '~kind' in value &&
  value['~kind'] === 'object';

const isPublic = (name: string, envPrefix: readonly string[]): boolean =>
  envPrefix.some((prefix) => name.startsWith(prefix));

const prefixes = (envPrefix: readonly string[]): string =>
  envPrefix.join(' or ');

// 名前が側を決める。Vite は envPrefix で始まる変数をブラウザにも渡すので、
// それを server に置くと秘密のつもりの値が公開され、始まらない名前を client に
// 置くと公開のつもりの値を Vite は読まない
const misplaced = (
  side: EnvSide,
  name: string,
  envPrefix: readonly string[],
): string | null => {
  if (side === 'server' && isPublic(name, envPrefix)) {
    return `starts with envPrefix (${prefixes(envPrefix)}), which makes it public — declare it in client and read it as import.meta.env.${name}`;
  }
  if (side === 'client' && !isPublic(name, envPrefix)) {
    return `does not start with envPrefix (${prefixes(envPrefix)}), which a variable the browser reads is named with — rename it, or declare it in server`;
  }
  return null;
};

// 環境を写したり列挙したりせず、宣言が尋ねた名前だけを読ませる。Deno は
// 許した名前のほかを読むと、列挙も含めて拒む
const sideOf = (
  side: EnvSide,
  source: EnvSource,
  envPrefix: readonly string[],
): EnvSource => {
  // constructor のような継承したメンバーは変数ではないので、隠さない
  const hidden = (name: string | symbol): boolean =>
    typeof name === 'string' &&
    !(name in Object.prototype) &&
    isPublic(name, envPrefix) !== (side === 'client');
  return new Proxy(source, {
    get: (target, name) =>
      typeof name === 'string' && !hidden(name) ? target[name] : undefined,
    has: (target, name) => !hidden(name) && Reflect.has(target, name),
    ownKeys: (target) =>
      Reflect.ownKeys(target).filter((name) => !hidden(name)),
    getOwnPropertyDescriptor: (target, name) =>
      hidden(name) ? undefined : Reflect.getOwnPropertyDescriptor(target, name),
  });
};

// 説明は値を引用しない。環境の値は秘密でありうり、説明はビルドのログに残る
const lineOf = (issue: Issue): string =>
  `  ${issue.path.join('.')}: ${explain(issue)}`;

/**
 * Reads the variables of `source` on `side` — the ones `envPrefix` names
 * for `client`, the rest for `server` — through the `side` declaration
 * `src/env.ts` exports, and words what it refused without a value of the
 * environment in it.
 */
export const readEnv = (
  side: EnvSide,
  declaration: unknown,
  source: EnvSource,
  envPrefix: readonly string[],
): EnvRead => {
  if (!isDeclaration(declaration)) {
    return {
      problem: `${ENV_MODULE}: it exports ${side}, which is not a declaration — it takes field.object({ … }) from '@k8ordo/field'`,
    };
  }
  const refused = Object.entries(declaration.fields).flatMap(
    ([name, field]) => {
      const reason =
        misplaced(side, name, envPrefix) ??
        (field['~kind'] === 'list'
          ? 'is a list, and a variable holds one string'
          : field['~kind'] === 'object' || field['~kind'] === 'either'
            ? `is an ${field['~kind']}, and a variable holds one string`
            : field['~kind'] === 'record' || field['~kind'] === 'union'
              ? `is a ${field['~kind']}, and a variable holds one string`
              : field['~kind'] === 'unknown'
                ? 'is unknown, and a variable holds one string'
                : field['~kind'] === 'nullable'
                  ? 'is nullable, and a variable holds one string'
                  : field['~kind'] === 'optional'
                    ? 'is optional, and an unset variable already reads as an empty value'
                    : field['~kind'] === 'present'
                      ? 'is present, and an unset variable reads as an empty one — a variable that has to be set is required: true'
                      : field['~kind'] === 'file' ||
                          field['~kind'] === 'password'
                        ? `is a ${field['~kind']}, which only a form's control is`
                        : field.messages === undefined
                          ? null
                          : 'has messages — a refusal is worded for the log, in English');
      return reason === null ? [] : [`  ${name}: ${reason}`];
    },
  );
  if (refused.length > 0) {
    return {
      problem: `${ENV_MODULE}: the ${side} declaration declares what it cannot read:\n${refused.join('\n')}`,
    };
  }
  const { value, issues } = readText(
    declaration,
    sideOf(side, source, envPrefix),
  );
  if (issues.length > 0) {
    return {
      problem: `${ENV_MODULE}: the environment does not satisfy the ${side} declaration:\n${issues.map(lineOf).join('\n')}`,
    };
  }
  return { values: value as Readonly<Record<string, unknown>> };
};
