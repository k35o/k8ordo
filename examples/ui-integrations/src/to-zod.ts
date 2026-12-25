import type { FieldData, ObjectData } from '@k8ordo/field';
import { z } from 'zod';

// 宣言は default を持たないので、省けるかどうかは包む種類と required だけが決める
const constrained = (declared: FieldData): z.ZodType => {
  switch (declared['~kind']) {
    case 'optional':
      return toZod(declared.inner).optional();
    case 'present':
      return toZod(declared.inner);
    case 'string': {
      const { minLength, pattern } = declared;
      const text =
        minLength === undefined ? z.string() : z.string().min(minLength);
      return pattern === undefined
        ? text
        : text.regex(new RegExp(`^(?:${pattern})$`, 'v'));
    }
    case 'date':
      return z.iso.date();
    case 'number':
      return z.number();
    case 'integer': {
      const { min, max } = declared;
      const whole = min === undefined ? z.int() : z.int().min(min);
      return max === undefined ? whole : whole.max(max);
    }
    case 'boolean':
      return z.boolean();
    case 'enum':
      // z.literal に値を並べると、json-render のプロンプトは先頭の値しか書かず、
      // OpenUI のプロンプトは any と書く
      return typeof declared.values[0] === 'string'
        ? z.enum(declared.values.map(String))
        : z.union(declared.values.map((value) => z.literal(value)));
    case 'list': {
      const { min, max } = declared;
      const items = z.array(toZod(declared.item));
      const least = min === undefined ? items : items.min(min);
      return max === undefined ? least : least.max(max);
    }
    case 'object':
      return z.strictObject(shapeOf(declared));
    case 'either':
      return z.union(declared.branches.map(toZod));
    default:
      throw new TypeError(
        `toZodObject: no zod schema is written for a ${declared['~kind']}`,
      );
  }
};

function toZod(declared: FieldData): z.ZodType {
  const schema = constrained(declared);
  return 'description' in declared
    ? schema.describe(declared.description)
    : schema;
}

const shapeOf = ({ fields }: ObjectData): Record<string, z.ZodType> =>
  Object.fromEntries(
    Object.entries(fields).map(([key, declared]) => [key, toZod(declared)]),
  );

/**
 * The `props` of a catalog entry as a zod object, for a format that registers
 * a component with one (json-render, OpenUI) and writes its prompt from it.
 * It covers the kinds the catalog declares, and throws on any other.
 *
 * It does not check what the model wrote: `parseCatalogProps` does, props
 * against each other included. Each call builds an object of its own, which
 * OpenUI needs: it registers a component by its zod object, and two
 * components that shared one would overwrite each other.
 */
export const toZodObject = (props: ObjectData): z.ZodObject =>
  z.object(shapeOf(props));
