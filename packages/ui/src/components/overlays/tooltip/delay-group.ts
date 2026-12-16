const SKIP_DELAY_MS = 300;

type DelayGroup = {
  opened: (tooltip: object) => void;
  closed: (tooltip: object) => void;
  isWarm: () => boolean;
};

const createDelayGroup = (now: () => number): DelayGroup => {
  const open = new Set<object>();
  let lastClosedAt = Number.NEGATIVE_INFINITY;
  return {
    opened: (tooltip) => {
      open.add(tooltip);
    },
    closed: (tooltip) => {
      if (open.delete(tooltip)) {
        lastClosedAt = now();
      }
    },
    isWarm: () => open.size > 0 || now() - lastClosedAt < SKIP_DELAY_MS,
  };
};

// Storybook が Date をモックするので、時刻は performance.now で測る
export const delayGroup: DelayGroup = createDelayGroup(() => performance.now());

if (import.meta.vitest) {
  const { expect, it } = import.meta.vitest;

  const groupAt = (time: { now: number }) => createDelayGroup(() => time.now);

  it('どの Tooltip も開いていなければ冷えている', () => {
    expect(groupAt({ now: 0 }).isWarm()).toBe(false);
  });

  it('開いている Tooltip があるあいだは温まっている', () => {
    const time = { now: 0 };
    const group = groupAt(time);
    group.opened({});

    time.now = 10_000;

    expect(group.isWarm()).toBe(true);
  });

  it('最後の Tooltip が閉じてから 300ms 未満は温まったまま', () => {
    const time = { now: 0 };
    const group = groupAt(time);
    const tooltip = {};
    group.opened(tooltip);
    time.now = 1000;
    group.closed(tooltip);

    time.now = 1299;

    expect(group.isWarm()).toBe(true);
  });

  it('最後の Tooltip が閉じて 300ms たつと冷める', () => {
    const time = { now: 0 };
    const group = groupAt(time);
    const tooltip = {};
    group.opened(tooltip);
    time.now = 1000;
    group.closed(tooltip);

    time.now = 1300;

    expect(group.isWarm()).toBe(false);
  });

  it('ほかの Tooltip が開いていれば、1 つ閉じても温まったまま', () => {
    const time = { now: 0 };
    const group = groupAt(time);
    const first = {};
    group.opened(first);
    group.opened({});
    group.closed(first);

    time.now = 10_000;

    expect(group.isWarm()).toBe(true);
  });

  it('開いていない Tooltip が閉じても温まらない', () => {
    const group = groupAt({ now: 0 });

    group.closed({});

    expect(group.isWarm()).toBe(false);
  });
}
