import { Activity, useActionState, useState } from 'react';
import type { FC, SyntheticEvent, PropsWithChildren } from 'react';
import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { ColorPicker } from '../form/color-picker';
import { Combobox } from '../form/combobox';
import { FileField } from '../form/file-field';
import { NumberField } from '../form/number-field';
import { RangeSlider } from '../form/range-slider';
import { Slider } from '../form/slider';

const Form: FC<
  PropsWithChildren<{ onReset?: (event: SyntheticEvent) => void; id?: string }>
> = ({ children, onReset, id }) => (
  <form id={id} onReset={onReset}>
    {children}
    <button type="reset">reset</button>
  </form>
);

const cancel = (event: SyntheticEvent) => {
  event.preventDefault();
};
const stop = (event: SyntheticEvent) => {
  event.stopPropagation();
};

// 戻さないことも確かめるので、reset の始末と、そのあとの描画が済むまで待つ
const reset = async () => {
  await page.getByRole('button', { name: 'reset' }).click();
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
  await new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
};

const submitted = (name: string) => {
  const form = document.querySelector('form');
  return form === null ? null : new FormData(form).getAll(name);
};

const number = () => page.getByRole('spinbutton');
const slider = () => page.getByRole('slider');

const fileInput = () => {
  const input = document.querySelector<HTMLInputElement>('input[type=file]');
  if (input === null) throw new Error('input が無い');
  return input;
};

const press = async (
  target: ReturnType<typeof number>,
  key: string,
): Promise<void> => {
  (target.element() as HTMLElement).focus();
  await userEvent.keyboard(key);
};

describe('アプリが取り消した reset', () => {
  it('NumberField は値も aria-valuenow も変えない', async () => {
    await render(
      <Form onReset={cancel}>
        <NumberField aria-label="個数" defaultValue={1} name="n" />
      </Form>,
    );
    await press(number(), '{ArrowUp}{ArrowUp}');

    await reset();

    await expect.element(number()).toHaveValue('3');
    await expect.element(number()).toHaveAttribute('aria-valuenow', '3');
  });

  it('Slider は値も aria-valuenow も変えない', async () => {
    await render(
      <Form onReset={cancel}>
        <Slider aria-label="音量" defaultValue={10} name="n" />
      </Form>,
    );
    await press(slider(), '{ArrowRight}{ArrowRight}');

    await reset();

    await expect.element(slider()).toHaveValue('12');
    await expect.element(slider()).toHaveAttribute('aria-valuenow', '12');
  });

  it('Combobox は選んだ候補を持ち続ける', async () => {
    await render(
      <Form onReset={cancel}>
        <Combobox
          aria-label="果物"
          name="n"
          options={[{ value: 'apple', label: 'りんご' }]}
        />
      </Form>,
    );
    await press(page.getByRole('combobox'), '{ArrowDown}{Enter}');

    await reset();

    await expect.element(page.getByRole('combobox')).toHaveValue('りんご');
    expect(submitted('n')).toStrictEqual(['apple']);
  });

  it('FileField は選んだファイルも一覧も持ち続ける', async () => {
    await render(
      <Form onReset={cancel}>
        <FileField.Root aria-labelledby="label" name="n">
          <FileField.ItemList />
        </FileField.Root>
      </Form>,
    );
    const input = fileInput();
    await userEvent.upload(input, new File(['a'], 'a.txt'));
    await expect.element(page.getByRole('listitem')).toBeInTheDocument();

    await reset();

    expect(input.files).toHaveLength(1);
    await expect.element(page.getByRole('listitem')).toBeInTheDocument();
  });

  it('RangeSlider は両端の値も塗りも変えない', async () => {
    await render(
      <Form onReset={cancel}>
        <RangeSlider
          aria-label="価格"
          defaultValue={[20, 80]}
          name={['from', 'to']}
        />
      </Form>,
    );
    await press(slider().first(), '{ArrowRight}');
    const fill = document.querySelector('[data-start]');
    const drawn = fill?.outerHTML;

    await reset();

    expect(submitted('from')).toStrictEqual(['21']);
    expect(submitted('to')).toStrictEqual(['80']);
    expect(fill?.outerHTML).toBe(drawn);
  });

  it('ColorPicker は色もつまみも変えない', async () => {
    await render(
      <Form onReset={cancel}>
        <ColorPicker aria-label="色" defaultValue="#ff0000" name="n" />
      </Form>,
    );
    await userEvent.fill(page.getByRole('textbox', { name: '色' }), '#00ff00');

    await reset();

    expect(submitted('n')).toStrictEqual(['#00ff00']);
    await expect.element(slider().first()).toHaveValue('120');
  });
});

describe('取り消されない reset', () => {
  it('RangeSlider の塗りは戻った値に従う', async () => {
    await render(
      <Form>
        <RangeSlider
          aria-label="価格"
          defaultValue={[20, 80]}
          name={['from', 'to']}
        />
      </Form>,
    );
    const drawn = document.querySelector('[data-start]')?.outerHTML;
    await press(slider().first(), '{ArrowRight}');
    expect(document.querySelector('[data-start]')?.outerHTML).not.toBe(drawn);

    await reset();

    expect(submitted('from')).toStrictEqual(['20']);
    expect(document.querySelector('[data-start]')?.outerHTML).toBe(drawn);
  });

  it('ColorPicker のつまみは戻った色に従う', async () => {
    await render(
      <Form>
        <ColorPicker aria-label="色" defaultValue="#ff0000" name="n" />
      </Form>,
    );
    await userEvent.fill(page.getByRole('textbox', { name: '色' }), '#00ff00');
    await expect.element(slider().first()).toHaveValue('120');

    await reset();

    expect(submitted('n')).toStrictEqual(['#ff0000']);
    await expect.element(slider().first()).toHaveValue('0');
  });

  it('form 属性で結ばれた form があとから現れても従う', async () => {
    const field = (
      <NumberField aria-label="個数" defaultValue={1} form="late" name="n" />
    );
    const screen = await render(<div>{field}</div>);
    await screen.rerender(
      <div>
        {field}
        <Form id="late" />
      </div>,
    );
    await press(number(), '{ArrowUp}{ArrowUp}');

    await reset();

    await expect.element(number()).toHaveValue('1');
    await expect.element(number()).toHaveAttribute('aria-valuenow', '1');
  });
});

// 描画のたびに作り直す ref は、React が form を reset するときに外れている
const InlineRefs: FC = () => {
  const [count, action] = useActionState((previous: number) => previous + 1, 0);
  return (
    <form action={action}>
      <NumberField
        aria-label="個数"
        defaultValue={1}
        name="n"
        ref={(element) => {
          if (element !== null) element.dataset.count = String(count);
        }}
      />
      <Slider
        aria-label="音量"
        defaultValue={10}
        name="s"
        ref={(element) => {
          if (element !== null) element.dataset.count = String(count);
        }}
      />
      <FileField.Root
        aria-labelledby="label"
        name="f"
        ref={(element) => {
          if (element !== null) element.dataset.count = String(count);
        }}
      >
        <FileField.ItemList />
      </FileField.Root>
      <button type="submit">send</button>
      <output aria-label="回数">{count}</output>
    </form>
  );
};

const HidesOnReset: FC = () => {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Activity mode={shown ? 'visible' : 'hidden'}>
        <Form
          onReset={() => {
            setShown(false);
          }}
        >
          <Combobox
            aria-label="果物"
            defaultValue="apple"
            name="n"
            options={[
              { value: 'apple', label: 'りんご' },
              { value: 'banana', label: 'バナナ' },
            ]}
          />
        </Form>
      </Activity>
      <button
        onClick={() => {
          setShown(true);
        }}
        type="button"
      >
        show
      </button>
    </>
  );
};

describe('React の描画と重なる reset', () => {
  it('form の action が済んだあとの reset に、ref が毎回変わる欄も従う', async () => {
    await render(<InlineRefs />);
    await press(number(), '{ArrowUp}{ArrowUp}');
    await press(slider(), '{ArrowRight}{ArrowRight}');
    await userEvent.upload(fileInput(), new File(['a'], 'a.txt'));
    await expect.element(page.getByRole('listitem')).toBeInTheDocument();

    await page.getByRole('button', { name: 'send' }).click();
    await expect
      .element(page.getByRole('status', { name: '回数' }))
      .toHaveTextContent('1');

    await expect.element(number()).toHaveValue('1');
    await expect.element(number()).toHaveAttribute('aria-valuenow', '1');
    await expect.element(slider()).toHaveAttribute('aria-valuenow', '10');
    await expect.element(page.getByRole('listitem')).not.toBeInTheDocument();
  });

  it('アプリの onReset が Activity で隠した欄も、既定値に戻る', async () => {
    await render(<HidesOnReset />);
    await userEvent.fill(page.getByRole('combobox'), 'バナナ');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(submitted('n')).toStrictEqual(['banana']);

    await reset();
    await page.getByRole('button', { name: 'show' }).click();

    await expect.element(page.getByRole('combobox')).toHaveValue('りんご');
    expect(submitted('n')).toStrictEqual(['apple']);
  });

  it('続けて 2 回 reset されても、1 回ごとに 1 度だけ知らせる', async () => {
    const changes: Array<number | null> = [];
    await render(
      <Form>
        <NumberField
          aria-label="個数"
          defaultValue={1}
          name="n"
          onChange={(value) => {
            changes.push(value);
          }}
        />
      </Form>,
    );
    const form = document.querySelector('form');

    form?.reset();
    form?.reset();
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(changes).toStrictEqual([1, 1]);
  });
});

describe('アプリが伝播を止めた reset', () => {
  it('NumberField は既定値に戻る', async () => {
    await render(
      <Form onReset={stop}>
        <NumberField aria-label="個数" defaultValue={1} name="n" />
      </Form>,
    );
    await press(number(), '{ArrowUp}{ArrowUp}');

    await reset();

    await expect.element(number()).toHaveValue('1');
    await expect.element(number()).toHaveAttribute('aria-valuenow', '1');
  });

  it('Combobox は既定値に戻り、そのことを input としては知らせない', async () => {
    await render(
      <Form onReset={stop}>
        <Combobox
          aria-label="果物"
          defaultValue="apple"
          name="n"
          options={[
            { value: 'apple', label: 'りんご' },
            { value: 'banana', label: 'バナナ' },
          ]}
        />
      </Form>,
    );
    await userEvent.fill(page.getByRole('combobox'), 'バナナ');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(submitted('n')).toStrictEqual(['banana']);
    let inputEvents = 0;
    document.querySelector('form')?.addEventListener('input', () => {
      inputEvents += 1;
    });

    await reset();

    await expect.element(page.getByRole('combobox')).toHaveValue('りんご');
    expect(submitted('n')).toStrictEqual(['apple']);
    expect(inputEvents).toBe(0);
  });
});
