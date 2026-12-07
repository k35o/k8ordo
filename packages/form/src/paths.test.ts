import { field } from '@k8ordo/field';
import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { prepareForm } from './derive/prepare-form';
import type { ArrayInputsOf, FieldInputsOf, FieldPathsOf } from './paths';
import { defineForm } from './rules/define-form';
import type {
  FormDefinition,
  FormFieldsDeclaration,
} from './rules/define-form';
import { sameAs } from './rules/rules';
import type {
  CheckboxGroupInput,
  CheckboxInput,
  DerivedArray,
  FieldInput,
  FileInput,
  NumberInput,
  PreparedForm,
} from './types';
import { useForm } from './use-form';
import type {
  ArrayView,
  FieldCheck,
  FieldView,
  RowView,
  UseFormReturn,
} from './views';

const talkFields = {
  title: field.string(),
  user: field.object({
    email: field.email(),
    address: field.object({ city: field.string() }),
  }),
  items: field.list(field.object({ name: field.string() })),
  tags: field.list(field.enum(['a', 'b'])),
};

const talkForm = defineForm({ fields: talkFields });

const derived = prepareForm(talkForm);
const { fields } = derived;

describe('paths and inputs are read off the declarations', () => {
  it('pairs each control path with the type of its input', () => {
    expectTypeOf<FieldInputsOf<typeof talkFields>>().toEqualTypeOf<{
      title: FieldInput;
      'user.email': FieldInput;
      'user.address.city': FieldInput;
      tags: CheckboxGroupInput;
    }>();
    expectTypeOf<FieldPathsOf<typeof talkFields>>().toEqualTypeOf<
      'title' | 'user.email' | 'user.address.city' | 'tags'
    >();
  });

  it('lists repeated rows apart, keyed within the row', () => {
    const scores = field.list(field.number());

    expectTypeOf<ArrayInputsOf<typeof talkFields>>().toEqualTypeOf<{
      items: { name: FieldInput };
    }>();
    expectTypeOf<ArrayInputsOf<{ scores: typeof scores }>>().toEqualTypeOf<{
      scores: { '': NumberInput };
    }>();
  });

  it('reads a declaration whose names are not known as any path', () => {
    const unknownNames: FormFieldsDeclaration = {};
    const meta = field.object(unknownNames);

    expectTypeOf<FieldPathsOf<FormFieldsDeclaration>>().toEqualTypeOf<string>();
    expectTypeOf<
      FieldPathsOf<{ meta: typeof meta }>
    >().toEqualTypeOf<`meta.${string}`>();
  });
});

describe('form.fields is shaped as the declaration', () => {
  it('reaches a nested field by its keys and rejects a typo at compile time', () => {
    // Never invoked — hooks cannot run outside a render, and every assertion
    // in here is for tsc. A directive that stops erroring fails the build.
    const useCompileTimeOnly = (): void => {
      const form = useForm(derived);
      const { title, user, items, tags } = form.fields;

      const views: [
        FieldView,
        FieldView,
        FieldView,
        FieldView<CheckboxGroupInput>,
      ] = [title, user.email, user.address.city, tags];
      // @ts-expect-error 'titel' is not a field of the form
      expect(form.fields.titel).toBeDefined();
      // @ts-expect-error 'user' is an object of fields, not a control
      expect(user.props).toBeDefined();
      // @ts-expect-error a list of rows has rows, not props
      expect(items.props).toBeDefined();
      expect([views, items.rows]).toBeDefined();
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('rejects a rule naming a field the form does not have', () => {
    defineForm({
      fields: talkFields,
      rules: [sameAs('title', 'user.email', '一致しません')],
    });
    defineForm({
      fields: talkFields,
      rules: [
        // @ts-expect-error 'titel' is not a field of the form
        sameAs('titel', 'title', '一致しません'),
      ],
    });

    expect(defineForm).toBeTypeOf('function');
  });

  it('keeps the derived fields addressable without an undefined check', () => {
    expect(fields.title.input.name).toBe('title');
    expect(fields['user.email'].input.type).toBe('email');
  });

  it("types a boolean's box as submitting 'true', and no other input with a value", () => {
    const settings = prepareForm(
      defineForm({
        fields: {
          title: field.string(),
          notify: field.boolean(),
          address: field.object({ gift: field.boolean({ default: false }) }),
        },
      }),
    );
    // A spread of the other fields has to reach a component that takes
    // `value` only when it is controlled, the way @k8ordo/ui's fields do.
    type Uncontrolled = { name: string; value?: never };

    const useCompileTimeOnly = (): void => {
      const form = useForm(settings);

      const notify: 'true' = form.fields.notify.props.value;
      const gift: 'true' = form.fields.address.gift.props.value;
      // @ts-expect-error a text field submits what is typed, not a value of its own
      const titleValue: unknown = form.fields.title.props.value;

      const title: Uncontrolled = form.fields.title.props;
      // @ts-expect-error the box does carry a value
      const box: Uncontrolled = form.fields.notify.props;

      expect([notify, gift, titleValue, title, box]).toBeDefined();
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('types each view by the control its declaration derives', () => {
    const kinds = prepareForm(
      defineForm({
        fields: {
          title: field.string(),
          contact: field.email({ required: true }),
          secret: field.password(),
          starts: field.datetime(),
          plan: field.enum(['free', 'pro']),
          quantity: field.integer({ min: 1 }),
          ratio: field.number({ required: true }),
          notify: field.boolean(),
          avatar: field.file(),
          topics: field.list(field.enum(['a', 'b'])),
        },
      }),
    );

    const useCompileTimeOnly = (): void => {
      const form = useForm(kinds);
      const view = form.fields;

      const types: [
        Equal<FieldView, typeof view.title>,
        Equal<FieldView, typeof view.contact>,
        Equal<FieldView, typeof view.secret>,
        Equal<FieldView, typeof view.starts>,
        Equal<FieldView, typeof view.plan>,
        Equal<FieldView<NumberInput>, typeof view.quantity>,
        Equal<FieldView<NumberInput>, typeof view.ratio>,
        Equal<FieldView<CheckboxInput>, typeof view.notify>,
        Equal<FieldView<FileInput>, typeof view.avatar>,
        Equal<FieldView<CheckboxGroupInput>, typeof view.topics>,
      ] = [true, true, true, true, true, true, true, true, true, true];

      // @ts-expect-error a file control cannot take a value back
      const avatar: unknown = view.avatar.props.defaultValue;

      expect([types, avatar]).toBeDefined();
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('shapes a row of an object as its fields, and a row of one value as one field', () => {
    const rows = prepareForm(
      defineForm({
        fields: {
          talks: field.list(
            field.object({
              title: field.string(),
              minutes: field.number({ required: true }),
              topics: field.list(field.enum(['a', 'b'])),
              slides: field.object({ public: field.boolean() }),
            }),
          ),
          scores: field.list(field.number()),
        },
      }),
    );

    const useCompileTimeOnly = (): void => {
      const form = useForm(rows);

      for (const row of form.fields.talks.rows) {
        const types: [
          Equal<FieldView, typeof row.fields.title>,
          Equal<FieldView<NumberInput>, typeof row.fields.minutes>,
          Equal<FieldView<CheckboxGroupInput>, typeof row.fields.topics>,
          Equal<FieldView<CheckboxInput>, typeof row.fields.slides.public>,
        ] = [true, true, true, true];
        // @ts-expect-error 'titel' is not a field of the row
        expect(row.fields.titel).toBeDefined();
        // @ts-expect-error a row of an object has fields, not one field
        expect(row.field).toBeDefined();
        expect(types).toBeDefined();
      }

      for (const row of form.fields.scores.rows) {
        const score: FieldView<NumberInput> = row.field;
        // @ts-expect-error a row of one value is one field
        expect(row.fields).toBeDefined();
        expect(score).toBeDefined();
      }
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('passes each field of a row to a child that takes its FieldView', () => {
    const rows = prepareForm(
      defineForm({
        fields: {
          talks: field.list(
            field.object({
              title: field.string(),
              minutes: field.number({ required: true }),
              topics: field.list(field.enum(['a', 'b'])),
            }),
          ),
        },
      }),
    );
    const TextInput = ({ field: view }: { field: FieldView }): string =>
      view.props.name;
    const NumberInputField = ({
      field: view,
    }: {
      field: FieldView<NumberInput>;
    }): string => view.props.name;
    const Group = ({
      field: view,
    }: {
      field: FieldView<CheckboxGroupInput>;
    }): string => view.props.name;

    const useCompileTimeOnly = (): string[] => {
      const form = useForm(rows);
      return form.fields.talks.rows.flatMap((row) => [
        TextInput({ field: row.fields.title }),
        TextInput({ field: row.fields.minutes }),
        NumberInputField({ field: row.fields.minutes }),
        Group({ field: row.fields.topics }),
      ]);
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('takes checks shaped as the declaration, for fields that are not lists', () => {
    const isTaken: FieldCheck = () => Promise.resolve(undefined);

    const useCompileTimeOnly = (): void => {
      useForm(derived, { checks: { title: isTaken } });
      useForm(derived, { checks: { user: { address: { city: isTaken } } } });
      // @ts-expect-error 'titel' is not a field of the form
      useForm(derived, { checks: { titel: isTaken } });
      // @ts-expect-error a list of rows takes no check
      useForm(derived, { checks: { items: isTaken } });
      // @ts-expect-error a checkbox group takes no check
      useForm(derived, { checks: { tags: isTaken } });
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });
});

type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

describe('PreparedForm and UseFormReturn are named by the form', () => {
  const definition = defineForm({
    fields: talkFields,
    rules: [sameAs('title', 'user.email', '一致しません')],
  });

  it('types what prepareForm returns by the form, whatever its rules', () => {
    const returned: Equal<
      ReturnType<typeof prepareForm<typeof definition>>,
      PreparedForm<typeof definition>
    > = true;
    const sameWithoutRules: Equal<
      PreparedForm<typeof definition>,
      PreparedForm<typeof talkForm>
    > = true;

    expect([returned, sameWithoutRules]).toBeDefined();
  });

  it('lets a Client Component take the prepared form as a prop and keep every field typed', () => {
    const useClientComponent = ({
      prepared,
    }: {
      prepared: PreparedForm<typeof definition>;
    }): UseFormReturn<typeof definition> => {
      const form = useForm(prepared);
      const title: FieldView = form.fields.title;
      // @ts-expect-error 'titel' is not a field of the form
      expect(form.fields.titel).toBeDefined();
      expect([title, form.fields.items.rows]).toBeDefined();
      return form;
    };

    expect(useClientComponent).toBeTypeOf('function');
  });

  it('passes one field to a child component as its FieldView', () => {
    const TitleInput = ({ field: view }: { field: FieldView }): string =>
      view.props.name;

    const useCompileTimeOnly = (): string => {
      const form = useForm(derived);
      return TitleInput({ field: form.fields.title });
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('passes a whole row to a child that takes its RowView', () => {
    const ItemRow = ({
      row,
    }: {
      row: RowView<typeof talkForm, 'items'>;
    }): string => row.fields.name.props.name;

    const useCompileTimeOnly = (): string[] => {
      const form = useForm(derived);
      return form.fields.items.rows.map((row) => ItemRow({ row }));
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('names the array types by the form and the list path', () => {
    const useCompileTimeOnly = (): void => {
      const form = useForm(derived);
      const types: [
        Equal<ArrayView<typeof talkForm, 'items'>, typeof form.fields.items>,
        Equal<
          RowView<typeof definition, 'items'>,
          RowView<typeof talkForm, 'items'>
        >,
        Equal<
          DerivedArray<typeof talkForm, 'items'>,
          PreparedForm<typeof talkForm>['arrays']['items']
        >,
      ] = [true, true, true];
      expect(types).toBeDefined();
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });

  it('refuses a row type that does not name its form and list path', () => {
    // @ts-expect-error a RowView is named by the form and the list path
    type BareRow = (props: { row: RowView }) => string;
    type FieldRow = (props: {
      // @ts-expect-error 'title' is a field, not a list of rows
      row: RowView<typeof talkForm, 'title'>;
    }) => string;
    const children: Array<BareRow | FieldRow> = [];

    expect(children).toHaveLength(0);
  });

  it('carries the form through a component generic over it', () => {
    const useGeneric = <Definition extends FormDefinition>(
      props: PreparedForm<Definition>,
    ): UseFormReturn<Definition> => useForm(props);

    const useCompileTimeOnly = (): void => {
      const form = useGeneric(derived);
      const email: FieldView = form.fields.user.email;
      // @ts-expect-error 'titel' is not a field of the form
      expect(form.fields.titel).toBeDefined();
      expect(email).toBeDefined();
    };

    expect(useCompileTimeOnly).toBeTypeOf('function');
  });
});
