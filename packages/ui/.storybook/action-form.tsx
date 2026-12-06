import { field } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';
import { useForm } from '@k8ordo/form';
import type {
  FieldView,
  FormDefinition,
  PreparedForm,
  FormState,
  UseFormReturn,
} from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';
import { useActionState } from 'react';
import type { FC, ReactNode } from 'react';
import type { UserEventObject } from 'storybook/test';

import { Button } from '../src/components/buttons/button';
import { Form } from '../src/components/form/form';
import { FormControl } from '../src/components/form/form-control';
import { TextField } from '../src/components/form/text-field';
import { Stack } from '../src/components/layout/stack';

/**
 * 送信をサーバーで落とすためだけの欄。ブラウザの検査は通るので、「却下」と
 * 入れて送ると action まで届き、ActionForm が失敗を state で返す。
 */
export const memo = field.string();

const rejectMemo = (state: FormState): FormState => ({
  ...state,
  errors: { ...state.errors, memo: '却下されました' },
});

/**
 * Server Action の代わりに、action の中で parseForm を呼ぶフォーム。失敗の
 * 文言・エコー・最初に失敗した欄へのフォーカスまで本物と同じ道を通り、React
 * の送信後の自動リセットも本物と同じ順序で起きる。送信・リセットのボタンと、
 * isDirty を「変更あり」「変更なし」で出す行を持つ。
 */
export function ActionForm<Definition extends FormDefinition>({
  definition,
  fields,
  onReceive,
  children,
}: {
  definition: Definition;
  fields: PreparedForm<Definition>;
  /** サーバーが受け取った値。parseForm が通ったときだけ呼ぶ */
  onReceive?: (data: ValuesOf<Definition['fields']>) => void;
  children: (form: UseFormReturn<Definition>, state: FormState) => ReactNode;
}) {
  const [state, action] = useActionState(
    (_previous: FormState, formData: FormData): Promise<FormState> => {
      const parsed = parseForm(definition, formData);
      // 宣言に書いた検査はブラウザも走らせる。サーバーだけが落とす検査は、
      // 本物の Server Action と同じく parseForm の後ろに書く
      if (formData.get('memo') === '却下') {
        return Promise.resolve(rejectMemo(parsed.state));
      }
      if (parsed.success) {
        onReceive?.(parsed.data);
      }
      return Promise.resolve(parsed.state);
    },
    {},
  );
  const form = useForm(fields, { state });

  return (
    <Form {...form.props} action={action}>
      {children(form, state)}
      <Stack direction="row" gap="sm">
        <Button type="submit">送信</Button>
        <Button type="reset" variant="outline">
          リセット
        </Button>
      </Stack>
      <p>{form.isDirty ? '変更あり' : '変更なし'}</p>
    </Form>
  );
}

export const MemoField: FC<{ field: FieldView }> = ({ field: memoField }) => (
  <FormControl
    errorText={memoField.error}
    label="メモ"
    renderInput={(props) => <TextField {...props} {...memoField.props} />}
    required={memoField.required}
  />
);

/**
 * 欄の値を打ち直す。storybook/test の userEvent は打った値を要素の側にも覚えて
 * おき、次に打つ文字をその後ろに足す。form の reset（送信後の React の自動
 * リセットを含む）は DOM の値だけを戻すので、そのまま打つと reset 前の値が
 * 頭に残る。消してから打つと、覚えた値も空からやり直す。
 */
export const fill = async (
  userEvent: UserEventObject,
  element: HTMLElement,
  value: string,
): Promise<void> => {
  await userEvent.clear(element);
  await userEvent.type(element, value);
};
