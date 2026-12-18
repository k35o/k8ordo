'use client';

import { clsx } from 'clsx';
import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  ChangeEvent,
  FC,
  InputHTMLAttributes,
  KeyboardEvent,
  Ref,
} from 'react';
import { useFormStatus } from 'react-dom';

import { mergeRefs } from '../../../helpers/merge-refs';
import { getMessages } from '../../../i18n/current';
import { commitInputValue } from '../../../internal/commit-input-value';
import { hexToHsl, hslToHex, parseHex } from '../../../internal/hex-color';
import type { Hsl } from '../../../internal/hex-color';
import { rangeInputClass } from '../slider/range-input-class';

import focusRing from '../../_internal/focus-ring.module.css';
import highContrast from '../../_internal/high-contrast.module.css';
import styles from './color-picker.module.css';

export type ColorPickerSwatch = Readonly<{
  /** `#rrggbb` */
  value: string;
  /** 見本のボタンの名前（色の名前） */
  label: string;
}>;

type BaseProps = {
  invalid?: boolean;
  swatches?: readonly ColorPickerSwatch[];
  ref?: Ref<HTMLInputElement>;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'className'
  | 'style'
  | 'value'
  | 'onChange'
  | 'defaultValue'
  | 'children'
>;

type ControlledProps = {
  /** `#rrggbb`。空の欄は `''` */
  value: string;
  onChange: (value: string) => void;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: string;
  value?: never;
  onChange?: (value: string) => void;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

// 色が無いあいだのつまみの位置。灰色なので、彩度を上げると色相が見える
const EMPTY: Hsl = { h: 0, s: 0, l: 50 };

const TRACK = {
  hue: styles.hueTrack,
  saturation: styles.saturationTrack,
  lightness: styles.lightnessTrack,
} as const;

const Channel: FC<{
  label: string;
  value: number;
  max: number;
  unit: string;
  track: keyof typeof TRACK;
  disabled: boolean;
  onChange: (value: number) => void;
}> = ({ label, value, max, unit, track, disabled, onChange }) => {
  const id = useId();
  return (
    <>
      <label className={styles.channelLabel} htmlFor={id}>
        {label}
      </label>
      <div className={clsx(styles.channel, disabled && styles.channelDisabled)}>
        <span
          aria-hidden
          className={clsx(
            styles.track,
            TRACK[track],
            highContrast.edge,
            highContrast.ownColors,
          )}
        />
        {/* 色は文字の欄が持ち、その欄は再読み込みで戻らない。つまみだけ戻ると別の色を指す */}
        <input
          aria-valuetext={`${String(value)}${unit}`}
          autoComplete="off"
          className={rangeInputClass(false)}
          disabled={disabled}
          id={id}
          max={max}
          min={0}
          onChange={(event) => {
            onChange(Number(event.currentTarget.value));
          }}
          step={1}
          type="range"
          value={value}
        />
      </div>
    </>
  );
};

export const ColorPicker: FC<Props> = ({
  invalid = false,
  swatches,
  value,
  defaultValue,
  onChange,
  disabled = false,
  readOnly = false,
  onBlur,
  onKeyDown,
  ref,
  ...rest
}) => {
  const messages = getMessages();
  const isControlled = value !== undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const initial = parseHex((isControlled ? value : defaultValue) ?? '', {
    shorthand: true,
  });
  // つまみの位置は 16 進から毎回導かずに持つ。灰色には色相が無く、導き直すと
  // 彩度を 0 にしたとたんに色相のつまみが端へ飛ぶ
  const [hsl, setHsl] = useState(() =>
    initial === null ? EMPTY : hexToHsl(initial),
  );
  // 描いている色。打ちかけの文字列のあいだは直前の色のまま
  const [shown, setShown] = useState(initial);
  // 打ちかけの文字列を React が持つのは制御モードだけ。非制御では DOM に持たせる。
  // React の制御下に置くと value 属性が現在の文字列に同期され続け、form の reset
  // が戻る先も、変更済みかどうかの基準も失われる
  const [draft, setDraft] = useState(value ?? '');
  const { pending } = useFormStatus();
  const locked = disabled || readOnly || pending;

  // 親が value を変えたとき、または onChange を採らずに据え置いたときに追いつく
  if (isControlled && parseHex(value, { shorthand: true }) !== shown) {
    const next = parseHex(value, { shorthand: true });
    setShown(next);
    setDraft(value);
    if (next !== null) {
      setHsl(hexToHsl(next, hsl.h));
    }
  }

  const handleRestored = useEffectEvent(() => {
    const input = inputRef.current;
    if (isControlled || input === null) {
      return;
    }
    const restored = parseHex(input.value, { shorthand: true });
    setShown(restored);
    setHsl(restored === null ? EMPTY : hexToHsl(restored, hsl.h));
  });

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) {
      return undefined;
    }
    // reset はブラウザが値を戻す前に飛ぶので、戻り切った値を読む
    const listener = () => {
      setTimeout(() => {
        handleRestored();
      }, 0);
    };
    form.addEventListener('reset', listener);
    return () => {
      form.removeEventListener('reset', listener);
    };
  }, []);

  const apply = (nextHsl: Hsl, hex = hslToHex(nextHsl)) => {
    setHsl(nextHsl);
    const input = inputRef.current;
    if (hex === shown || input === null) {
      return;
    }
    setShown(hex);
    if (isControlled) {
      setDraft(hex);
    }
    commitInputValue(input, hex);
    onChange?.(hex);
  };

  const handleType = (event: ChangeEvent<HTMLInputElement>) => {
    if (isControlled) {
      setDraft(event.currentTarget.value);
    }
    const text = event.currentTarget.value.trim();
    const hex = parseHex(text);
    // 打ちかけのあいだは知らせない。空にしたことは知らせる
    if ((hex === null && text !== '') || hex === shown) {
      return;
    }
    setShown(hex);
    if (hex !== null) {
      setHsl(hexToHsl(hex, hsl.h));
    }
    onChange?.(hex ?? '');
  };

  // 打った `0D9488` や `#f80` は、離れるときに `#rrggbb` へそろえる。Enter の
  // 送信はそろえる前に値を読むので、そこでもそろえる
  const normalize = (input: HTMLInputElement) => {
    const hex = parseHex(input.value, { shorthand: true });
    if (hex === null || input.readOnly) {
      return;
    }
    if (isControlled) {
      setDraft(hex);
    }
    commitInputValue(input, hex);
    if (hex !== shown) {
      setShown(hex);
      setHsl(hexToHsl(hex, hsl.h));
      onChange?.(hex);
    }
  };

  return (
    <div className={clsx('writing-h', styles.root)}>
      <div className={styles.row}>
        <span className={styles.well}>
          {/* color の input は常に何かの色を持ち「まだ色が無い」を描けないので、
              透明にして見本の上に重ね、見た目は下の span に任せる。ボタンから
              showPicker() で開かないのは、iOS の Safari が color に対応しないため */}
          {/* つまみと同じく、文字の欄が持つ色を映すだけなので戻させない */}
          <input
            aria-label={messages.colorPickerOpen}
            autoComplete="off"
            className={styles.picker}
            disabled={locked}
            onChange={(event) => {
              const hex = parseHex(event.currentTarget.value);
              if (hex !== null) {
                apply(hexToHsl(hex, hsl.h), hex);
              }
            }}
            /* oxlint-disable-next-line k8ordo/no-limited-availability --
               Android の Firefox は決まった色からしか選ばせないが、
               横の文字の欄とつまみで任意の色を選べる */
            type="color"
            value={shown ?? hslToHex(hsl)}
          />
          <span
            aria-hidden
            className={clsx(
              styles.preview,
              highContrast.ownColors,
              shown === null && styles.previewEmpty,
            )}
            data-color={shown ?? undefined}
          />
        </span>
        <input
          autoComplete="off"
          maxLength={7}
          pattern="#[0-9a-fA-F]{6}"
          spellCheck={false}
          {...rest}
          {...(isControlled
            ? { value: draft }
            : { defaultValue: defaultValue ?? '' })}
          aria-invalid={invalid}
          className={clsx(styles.field, focusRing.ring)}
          disabled={disabled}
          onBlur={(event) => {
            normalize(event.currentTarget);
            onBlur?.(event);
          }}
          onChange={handleType}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
              normalize(event.currentTarget);
            }
            onKeyDown?.(event);
          }}
          readOnly={readOnly || pending}
          ref={mergedRef}
          type="text"
        />
      </div>
      <div
        className={styles.channels}
        data-hue={hsl.h}
        data-lightness={hsl.l}
        data-saturation={hsl.s}
      >
        <Channel
          disabled={locked}
          label={messages.colorPickerHue}
          max={359}
          onChange={(h) => {
            apply({ ...hsl, h });
          }}
          track="hue"
          unit="°"
          value={hsl.h}
        />
        <Channel
          disabled={locked}
          label={messages.colorPickerSaturation}
          max={100}
          onChange={(s) => {
            apply({ ...hsl, s });
          }}
          track="saturation"
          unit="%"
          value={hsl.s}
        />
        <Channel
          disabled={locked}
          label={messages.colorPickerLightness}
          max={100}
          onChange={(l) => {
            apply({ ...hsl, l });
          }}
          track="lightness"
          unit="%"
          value={hsl.l}
        />
      </div>
      {swatches === undefined || swatches.length === 0 ? null : (
        <div
          aria-label={messages.colorPickerSwatches}
          className={styles.swatches}
          role="group"
        >
          {swatches.map((swatch) => {
            const hex = parseHex(swatch.value);
            return hex === null ? null : (
              <button
                aria-label={swatch.label}
                aria-pressed={hex === shown}
                className={clsx(
                  styles.swatch,
                  highContrast.ownColors,
                  focusRing.ringNoBorder,
                )}
                data-color={hex}
                disabled={locked}
                key={swatch.value}
                onClick={() => {
                  apply(hexToHsl(hex, hsl.h), hex);
                }}
                type="button"
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
