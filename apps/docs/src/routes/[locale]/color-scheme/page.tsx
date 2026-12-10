import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { SchemeDemo } from '../../../demos/color-scheme/scheme-demo';

const DEFINE = `import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme({
  defaultPreference: 'system',
});`;

const BEFORE = `function SchemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('scheme');
    const system = matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(saved === null ? system : saved === 'dark');
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  const toggle = () => {
    localStorage.setItem('scheme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  return <button onClick={toggle}>{dark ? 'Light' : 'Dark'}</button>;
}`;

const AFTER = `function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  const next = scheme === 'dark' ? 'light' : 'dark';
  return (
    <button onClick={() => update({ preference: next })}>
      {scheme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}`;

const demoCode = (preference: string) =>
  codeLines(
    `const [{ scheme }, update] = useColorScheme();\nupdate({ preference: ${preference} });`,
  );

export default async function ColorSchemePage() {
  const comparedWithTheCode = text({
    ja: 'これまでのコードと比べる',
    en: 'Compared with the code before',
  });
  const codes = {
    system: await demoCode('undefined'),
    light: await demoCode("'light'"),
    dark: await demoCode("'dark'"),
  };
  return (
    <PackageLanding
      demo={<SchemeDemo codes={codes} />}
      install="pnpm add @k8ordo/color-scheme @k8ordo/state @k8ordo/field"
      name="@k8ordo/color-scheme"
      start="/:locale/color-scheme/get-started"
      tagline={text({
        ja: 'ユーザーが選んだ配色を保存し、ページを開いた瞬間からその配色で表示します。',
        en: 'Keeps the color scheme a visitor chose, and shows it from the first paint.',
      })}
    >
      <LandingSection
        body={text({
          ja: '何も選ばれていないときの配色は、定義に1回だけ書きます。',
          en: 'The scheme for when nothing is chosen is written once, in the definition.',
        })}
        title={text({
          ja: '配色の定義',
          en: 'The scheme definition',
        })}
      >
        <CodeCard
          code={DEFINE}
          lang="ts"
          notes={{
            defineColorScheme: text({
              ja: 'スクリプトとプロバイダが受け取る、配色の定義',
              en: 'The definition the script and the provider both take',
            }),
            defaultPreference: text({
              ja: '何も選ばれていないときの配色。systemはOSの設定に従う',
              en: 'The scheme while nothing is chosen; system follows the OS',
            }),
          }}
          title="src/color-scheme.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '保存した配色を表示の後で読むと、ダークを選んでも一瞬ライトが見えます。',
          en: 'When the saved choice is read after the first paint, even someone who chose dark sees light for a moment.',
        })}
        title={comparedWithTheCode}
      >
        <CodeToggle
          defaultId="after"
          label={comparedWithTheCode}
          options={[
            {
              id: 'before',
              label: text({ ja: 'これまで', en: 'Before' }),
              content: <CodeCard code={BEFORE} lang="tsx" />,
            },
            {
              id: 'after',
              label: '@k8ordo/color-scheme',
              content: <CodeCard code={AFTER} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
    </PackageLanding>
  );
}
