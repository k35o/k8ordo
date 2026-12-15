'use client';

import { clsx } from 'clsx';
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type {
  ChangeEvent,
  CSSProperties,
  FC,
  HTMLAttributes,
  Ref,
} from 'react';
import { useFormStatus } from 'react-dom';

import { getMessages } from '../../../i18n/current';
import { ignoreStepKeys } from '../../_internal/ignore-changes';
import { useRequiredName } from '../../_internal/required-name';
import { rangeInputClass } from '../slider/range-input-class';

import highContrast from '../../_internal/high-contrast.module.css';
import styles from './range-slider.module.css';

type BaseProps = {
  min?: number;
  max?: number;
  step?: number;
  /** 下側・上側のつまみがそれぞれ送る名前。 */
  name?: readonly [string, string];
  invalid?: boolean;
  disabled?: boolean;
  /**
   * FormControl の props をそのまま広げられるように受け取り、どの要素にも
   * 属性として書かない。HTML は range に required を許さず、range は常に値を持つ。
   * `aria-labelledby` で名前を受けたときは、その後ろに組み込みの必須の文言を
   * 足し、グループと各つまみの名前で必須を伝える。
   */
  required?: boolean;
  ref?: Ref<HTMLDivElement>;
} & Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'children' | 'defaultValue' | 'onChange' | 'role'
>;

type ControlledProps = {
  value: readonly [number, number];
  onChange: (value: [number, number]) => void;
  defaultValue?: never;
};

type UncontrolledProps = {
  defaultValue?: readonly [number, number];
  value?: never;
  onChange?: (value: [number, number]) => void;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

const ratioOf = (value: number, min: number, max: number): number => {
  const span = max > min ? max - min : 1;
  return Math.min(Math.max((value - min) / span, 0), 1);
};

export const RangeSlider: FC<Props> = ({
  min = 0,
  max = 100,
  step = 1,
  name,
  value,
  defaultValue,
  onChange,
  invalid = false,
  disabled = false,
  required = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}) => {
  const messages = getMessages();
  const id = useId();
  const named = useRequiredName(ariaLabelledBy, required);
  const { pending } = useFormStatus();
  const disabledResolved = disabled || pending;
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);

  const isControlled = value !== undefined;
  // 非制御のつまみは defaultValue で描き、値は DOM に持たせる。こうすると
  // フォームの reset と変更の有無（value と defaultValue の比較）がネイティブの
  // まま効く。ここに持つのは塗りを描くための写しだけ
  const [shown, setShown] = useState<readonly [number, number]>(
    defaultValue ?? [min, max],
  );
  const [start, end] = value ?? shown;

  useEffect(() => {
    const form = startRef.current?.form;
    if (isControlled || form === null || form === undefined) {
      return undefined;
    }
    const handleReset = () => {
      // reset イベントの時点ではまだ値が戻っていない
      setTimeout(() => {
        const startInput = startRef.current;
        const endInput = endRef.current;
        if (startInput !== null && endInput !== null) {
          setShown([Number(startInput.value), Number(endInput.value)]);
        }
      }, 0);
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
    };
  }, [isControlled]);

  // 再読み込みで Firefox が戻したつまみや、スクリプトが動く前に動かしたつまみは
  // DOM にだけあり、React は hydrate で書き直さず onChange も出さない
  const takeUpShownThumbs = useEffectEvent(() => {
    const startInput = startRef.current;
    const endInput = endRef.current;
    if (isControlled || startInput === null || endInput === null) {
      return;
    }
    setShown([Number(startInput.value), Number(endInput.value)]);
  });

  useLayoutEffect(() => {
    takeUpShownThumbs();
  }, []);

  // つまみは互いを越えない。制御モードでは React が値を戻すので、DOM に
  // 書き戻すのは非制御のときだけ
  const commit =
    (edge: 'start' | 'end') => (event: ChangeEvent<HTMLInputElement>) => {
      const typed = Number(event.target.value);
      const next =
        edge === 'start' ? Math.min(typed, end) : Math.max(typed, start);
      if (!isControlled && next !== typed) {
        event.target.value = String(next);
      }
      const pair: [number, number] =
        edge === 'start' ? [next, end] : [start, next];
      if (!isControlled) {
        setShown(pair);
      }
      onChange?.(pair);
    };

  const groupNameId = `${id}-name`;
  const startNameId = `${id}-start`;
  const endNameId = `${id}-end`;
  const groupName =
    named.labelledby ?? (ariaLabel === undefined ? undefined : groupNameId);
  const thumbName = (own: string) =>
    groupName === undefined ? own : `${groupName} ${own}`;
  // 両端が重なって上側の端にあるとき、上に重なった方が動けなくならないよう、
  // 中点より右にある下側のつまみを前に出す
  const startOnTop = start > min + (max - min) / 2;

  const thumbClass = (onTop: boolean) =>
    clsx(
      rangeInputClass(invalid),
      styles.thumb,
      !pending && styles.interactive,
      onTop && styles.onTop,
    );
  const thumbValue = (edge: 0 | 1) =>
    isControlled
      ? { value: edge === 0 ? start : end }
      : { defaultValue: (defaultValue ?? [min, max])[edge] };

  return (
    <div
      {...rest}
      aria-label={ariaLabel}
      aria-labelledby={named.labelledby}
      className={clsx(styles.root, disabledResolved && styles.disabled)}
      ref={ref}
      role="group"
      style={
        {
          '--range-start': `${String(ratioOf(start, min, max) * 100)}%`,
          '--range-end': `${String(ratioOf(end, min, max) * 100)}%`,
        } as CSSProperties
      }
    >
      {ariaLabel !== undefined && ariaLabelledBy === undefined ? (
        <span hidden id={groupNameId}>
          {ariaLabel}
        </span>
      ) : null}
      <span hidden id={startNameId}>
        {messages.rangeSliderStart}
      </span>
      <span hidden id={endNameId}>
        {messages.rangeSliderEnd}
      </span>
      {named.wording}
      <span aria-hidden className={clsx(styles.track, highContrast.edge)}>
        <span
          aria-hidden
          className={clsx(styles.fill, invalid && styles.fillInvalid)}
        />
      </span>
      <input
        {...thumbValue(0)}
        aria-describedby={ariaDescribedBy}
        aria-disabled={pending || undefined}
        aria-invalid={invalid}
        aria-labelledby={thumbName(startNameId)}
        aria-valuemax={end}
        className={thumbClass(startOnTop)}
        disabled={disabled}
        max={max}
        min={min}
        name={name?.[0]}
        onChange={commit('start')}
        onKeyDown={pending ? ignoreStepKeys : undefined}
        ref={startRef}
        step={step}
        style={{ '--thumb-at': ratioOf(start, min, max) } as CSSProperties}
        type="range"
      />
      <input
        {...thumbValue(1)}
        aria-describedby={ariaDescribedBy}
        aria-disabled={pending || undefined}
        aria-invalid={invalid}
        aria-labelledby={thumbName(endNameId)}
        aria-valuemin={start}
        className={thumbClass(!startOnTop)}
        disabled={disabled}
        max={max}
        min={min}
        name={name?.[1]}
        onChange={commit('end')}
        onKeyDown={pending ? ignoreStepKeys : undefined}
        ref={endRef}
        step={step}
        style={{ '--thumb-at': ratioOf(end, min, max) } as CSSProperties}
        type="range"
      />
    </div>
  );
};
