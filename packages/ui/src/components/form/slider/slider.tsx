'use client';

import { clsx } from 'clsx';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import type { CSSProperties, FC, InputHTMLAttributes, Ref } from 'react';
import { useFormStatus } from 'react-dom';

import { chain } from '../../../helpers/chain';
import { mergeRefs } from '../../../helpers/merge-refs';
import { useControllableState } from '../../../hooks/controllable-state';
import { ignoreStepKeys } from '../../_internal/ignore-changes';
import { rangeInputClass } from './range-input-class';

import highContrast from '../../_internal/high-contrast.module.css';
import styles from './slider.module.css';

type BaseProps = {
  invalid?: boolean;
  step?: number | 'any';
  max?: number;
  min?: number;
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
  | 'step'
  | 'max'
  | 'min'
>;

type ControlledProps = {
  value: number;
  onChange: (value: number) => void;
  defaultValue?: never;
};

type UncontrolledProps = {
  // 送信に失敗した値を prepareForm が描き直すときは文字列で渡る
  defaultValue?: number | string;
  value?: never;
  onChange?: (value: number) => void;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

const toNumber = (value: number | string | undefined, fallback: number) => {
  const number =
    value === undefined || value === '' ? Number.NaN : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

export const Slider: FC<Props> = ({
  invalid = false,
  disabled = false,
  // HTML は range に required を許さず、range は常に値を持つ。FormControl の束や
  // prepareForm を広げても属性として描かないように受けて捨てる
  required: _required,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  ref,
  step = 1,
  max = 100,
  min = 0,
  ...rest
}) => {
  const initialValue = toNumber(defaultValue, min);
  const isControlled = value !== undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  // 非制御の値は DOM に持たせ、state は塗りの幅を描くためだけに追う。React の
  // 制御下に置くと value 属性が現在の値に同期され続け、form の reset が戻る先
  // （描画時の既定値）も、変更済みかどうかの基準も失われる
  const [currentValue, handleChange, syncUncontrolled] = useControllableState({
    value,
    defaultValue: initialValue,
    onChange,
  });
  const { pending } = useFormStatus();
  const disabledResolved = disabled || pending;

  const handleReset = useEffectEvent(() => {
    if (!isControlled) {
      handleChange(initialValue);
    }
  });

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) {
      return undefined;
    }
    const listener = () => {
      handleReset();
    };
    form.addEventListener('reset', listener);
    return () => {
      form.removeEventListener('reset', listener);
    };
  }, []);

  // 再読み込みで Firefox が戻したつまみや、スクリプトが動く前に動かしたつまみは
  // DOM にだけあり、React は hydrate で書き直さず onChange も出さない
  const takeUpShownThumb = useEffectEvent(() => {
    const shown = Number(inputRef.current?.value ?? currentValue);
    if (shown !== currentValue) {
      syncUncontrolled(shown);
    }
  });

  useLayoutEffect(() => {
    takeUpShownThumb();
  }, []);

  // max === min（0除算）のときだけ 1 にフォールバックする。
  // Math.max(max - min, 1) だとスパンが 1 未満（例: 0〜0.4）のとき
  // range が 1 に丸められ、塗りの幅だけがネイティブのつまみ位置とズレる。
  const range = max > min ? max - min : 1;
  const progress = ((currentValue - min) / range) * 100;
  const clampedProgress = `${Math.min(Math.max(progress, 0), 100)}%`;

  return (
    <div
      className={clsx(styles.root, disabledResolved && styles.disabled)}
      style={{ '--slider-progress': clampedProgress } as CSSProperties}
    >
      <span aria-hidden className={clsx(styles.track, highContrast.edge)}>
        <span
          aria-hidden
          className={clsx(styles.fill, invalid && styles.fillInvalid)}
        />
      </span>
      <input
        {...rest}
        {...(isControlled
          ? { value: currentValue }
          : { defaultValue: initialValue })}
        aria-disabled={pending || undefined}
        aria-invalid={invalid}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={currentValue}
        className={clsx(rangeInputClass(invalid), pending && styles.pending)}
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => {
          handleChange(Number(event.target.value));
        }}
        onKeyDown={chain(onKeyDown, pending ? ignoreStepKeys : undefined)}
        ref={mergedRef}
        step={step}
        type="range"
      />
    </div>
  );
};
