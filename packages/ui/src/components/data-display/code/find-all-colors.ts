type ColorMatch = { color: string; start: number; end: number };

const extractFunctionContent = (
  source: string,
  funcName: string,
): ColorMatch[] => {
  // 前に識別子の文字が続くものを除くのは、oklab( の中の lab( や
  // background-color( の中の color( を、別の色の関数として拾わないため
  const funcPattern = new RegExp(`(?<![\\w-])${funcName}\\s*\\(`, 'giu');
  const matches: ColorMatch[] = [];
  let match = funcPattern.exec(source);

  while (match !== null) {
    const startIndex = match.index + match[0].length - 1;
    let depth = 0;
    let endIndex = -1;

    for (let i = startIndex; i < source.length; i++) {
      if (source[i] === '(') {
        depth++;
      } else if (source[i] === ')') {
        depth--;
        if (depth === 0) {
          endIndex = i;
          break;
        }
      }
    }

    if (endIndex !== -1) {
      const content = source.slice(startIndex + 1, endIndex);
      const fullColor = `${funcName.toLowerCase()}(${content})`;
      matches.push({
        color: fullColor,
        start: match.index,
        end: endIndex + 1,
      });
    }
    match = funcPattern.exec(source);
  }

  return matches;
};

/**
 * テキスト文字列内のすべての色の値とその位置を見つけます。
 *
 * @param text - 色の値を検索するテキスト
 * @returns 色の値、開始位置、終了位置を含む色オブジェクトの配列
 */
export function findAllColors(text: string): ColorMatch[] {
  const results: ColorMatch[] = [];

  const colorFunctions = [
    'rgb',
    'rgba',
    'hsl',
    'hsla',
    'hwb',
    'lab',
    'lch',
    'oklab',
    'oklch',
    'color',
  ];
  for (const func of colorFunctions) {
    const matches = extractFunctionContent(text, func);
    results.push(...matches);
  }

  const hexPattern =
    /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?=\s|;|,|$|\)|\]|\})/gu;
  let hexMatch = hexPattern.exec(text);
  while (hexMatch !== null) {
    results.push({
      color: hexMatch[0],
      start: hexMatch.index,
      end: hexMatch.index + hexMatch[0].length,
    });

    hexMatch = hexPattern.exec(text);
  }

  const namedColors = [
    'red',
    'blue',
    'green',
    'yellow',
    'orange',
    'purple',
    'pink',
    'brown',
    'black',
    'white',
    'gray',
    'grey',
    'cyan',
    'magenta',
    'lime',
    'navy',
    'maroon',
    'olive',
    'teal',
    'silver',
    'gold',
    'indigo',
    'violet',
  ];

  const lowerText = text.toLowerCase();
  for (const color of namedColors) {
    let startIndex = 0;
    let index = lowerText.indexOf(color, startIndex);
    while (index !== -1) {
      const beforeChar = index > 0 ? (lowerText[index - 1] ?? ' ') : ' ';
      const afterChar =
        index + color.length < lowerText.length
          ? (lowerText[index + color.length] ?? ' ')
          : ' ';

      const isWordBoundary = !(
        /[\w-]/u.test(beforeChar) || /[\w-]/u.test(afterChar)
      );

      if (isWordBoundary) {
        results.push({
          color,
          start: index,
          end: index + color.length,
        });
      }

      startIndex = index + 1;
      index = lowerText.indexOf(color, startIndex);
    }
  }

  results.sort((a, b) => a.start - b.start);
  const filteredResults: Array<{
    color: string;
    start: number;
    end: number;
  }> = [];

  for (const result of results) {
    const hasOverlap = filteredResults.some(
      (existing) =>
        (result.start >= existing.start && result.start < existing.end) ||
        (result.end > existing.start && result.end <= existing.end) ||
        (result.start <= existing.start && result.end >= existing.end),
    );

    if (!hasOverlap) {
      filteredResults.push(result);
    }
  }

  return filteredResults;
}

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  describe('findAllColors', () => {
    describe('単一の色の場合', () => {
      it('HSL色を見つける', () => {
        const result = findAllColors('hsl(280, 70%, 50%)');
        expect(result).toEqual([
          { color: 'hsl(280, 70%, 50%)', start: 0, end: 18 },
        ]);
      });

      it('HEX色を見つける', () => {
        const result = findAllColors('#ff0080');
        expect(result).toEqual([{ color: '#ff0080', start: 0, end: 7 }]);
      });

      it('名前付き色を見つける', () => {
        const result = findAllColors('background-color: red;');
        expect(result).toEqual([{ color: 'red', start: 18, end: 21 }]);
      });
    });

    describe('複数の色の場合', () => {
      it('異なる形式の複数の色を見つける', () => {
        const result = findAllColors(
          'border: 1px solid #ff0080; background: hsl(280, 70%, 50%); color: white;',
        );
        expect(result).toEqual([
          { color: '#ff0080', start: 18, end: 25 },
          { color: 'hsl(280, 70%, 50%)', start: 39, end: 57 },
          { color: 'white', start: 66, end: 71 },
        ]);
      });

      it('gradient内の複数の色を見つける', () => {
        const result = findAllColors(
          'linear-gradient(45deg, #ff0080, hsl(280, 70%, 50%), rgba(255, 0, 128, 0.5))',
        );
        expect(result).toEqual([
          { color: '#ff0080', start: 23, end: 30 },
          { color: 'hsl(280, 70%, 50%)', start: 32, end: 50 },
          { color: 'rgba(255, 0, 128, 0.5)', start: 52, end: 74 },
        ]);
      });
    });

    describe('重複する色パターンの場合', () => {
      it('関数型色を名前付き色より優先する', () => {
        const result = findAllColors('rgb(255, 0, 0) red');
        expect(result).toEqual([
          { color: 'rgb(255, 0, 0)', start: 0, end: 14 },
          { color: 'red', start: 15, end: 18 },
        ]);
      });

      it('重複する領域では最初の色のみを保持する', () => {
        const result = findAllColors('background-color: red');
        expect(result).toEqual([{ color: 'red', start: 18, end: 21 }]);
      });
    });

    describe('複雑なCSS関数の場合', () => {
      it('calc式を含むHSL色を見つける', () => {
        const result = findAllColors('hsl(calc(var(--hue) + 50), 70%, 50%)');
        expect(result).toEqual([
          {
            color: 'hsl(calc(var(--hue) + 50), 70%, 50%)',
            start: 0,
            end: 36,
          },
        ]);
      });

      it('ネストした括弧を含む色を見つける', () => {
        const result = findAllColors(
          'hsl(calc(sign(var(--x)) * 80 + 200), 70%, 50%)',
        );
        expect(result).toEqual([
          {
            color: 'hsl(calc(sign(var(--x)) * 80 + 200), 70%, 50%)',
            start: 0,
            end: 46,
          },
        ]);
      });
    });

    describe('CSS Color 4 の書き方の場合', () => {
      it('oklch() を見つける', () => {
        const result = findAllColors('oklch(70% 0.15 200)');
        expect(result).toEqual([
          { color: 'oklch(70% 0.15 200)', start: 0, end: 19 },
        ]);
      });

      it('lab()、lch()、oklab()、hwb()、color() を見つける', () => {
        const result = findAllColors(
          'lab(60% 40 -30) lch(60% 50 120) oklab(0.7 0.1 -0.1) hwb(200 10% 20%) color(display-p3 1 0 0.5)',
        );
        expect(result).toEqual([
          { color: 'lab(60% 40 -30)', start: 0, end: 15 },
          { color: 'lch(60% 50 120)', start: 16, end: 31 },
          { color: 'oklab(0.7 0.1 -0.1)', start: 32, end: 51 },
          { color: 'hwb(200 10% 20%)', start: 52, end: 68 },
          { color: 'color(display-p3 1 0 0.5)', start: 69, end: 94 },
        ]);
      });

      it('不透明度を含む 4 桁と 8 桁の HEX 色を見つける', () => {
        const result = findAllColors('#f08c, #ff008080');
        expect(result).toEqual([
          { color: '#f08c', start: 0, end: 5 },
          { color: '#ff008080', start: 7, end: 16 },
        ]);
      });

      it('識別子の一部として続く関数名を色の関数として読まない', () => {
        const result = findAllColors('mylab(1 2 3) background-color(1)');
        expect(result).toEqual([]);
      });
    });

    describe('色が見つからない場合', () => {
      it('空の配列を返す', () => {
        const result = findAllColors('transform: translateX(100px);');
        expect(result).toEqual([]);
      });

      it('色でないテキストでは空の配列を返す', () => {
        const result = findAllColors('font-size: 16px; margin: 10px;');
        expect(result).toEqual([]);
      });
    });

    describe('エッジケース', () => {
      it('同じ色が複数回出現する場合', () => {
        const result = findAllColors('color: red; border-color: red;');
        expect(result).toEqual([
          { color: 'red', start: 7, end: 10 },
          { color: 'red', start: 26, end: 29 },
        ]);
      });

      it('文字列の境界での色検出', () => {
        const result = findAllColors('red');
        expect(result).toEqual([{ color: 'red', start: 0, end: 3 }]);
      });

      it('他の単語の一部として含まれる色名を検出しない', () => {
        const result = findAllColors('reduce');
        expect(result).toEqual([]);
      });

      it('他の単語の一部として含まれる色名を検出しない（複数パターン）', () => {
        const result = findAllColors('blueberry, greenfield, redirection');
        expect(result).toEqual([]);
      });

      it('CSSの識別子の一部として含まれる色名を検出しない', () => {
        const result = findAllColors('--teal-500 bg-red text_white');
        expect(result).toEqual([]);
      });

      it('単語の一部でない色名のみを検出する', () => {
        const result = findAllColors('reduce color: red; blueberry');
        expect(result).toEqual([{ color: 'red', start: 14, end: 17 }]);
      });
    });
  });
}
