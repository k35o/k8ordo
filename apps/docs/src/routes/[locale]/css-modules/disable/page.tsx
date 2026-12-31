import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const LOGO = `.logo {
  /* css-modules-disable-next-line tokens/color --
     the brand mark is always white */
  color: #fff;
}`;

const CALENDAR = `/* css-modules-disable pure/global --
   the date picker renders its own markup */

.calendar :global(.rdp-day) {
  display: grid;
}`;

const STALE = `.logo {
  /* css-modules-disable-next-line tokens/color --
     the brand mark is always white */
  color: var(--color-fg-base);
}`;

const STALE_REPORT = `src/logo.module.css:2:3 error invalid-disable: tokens/color is disabled,
but nothing on the next line reports it`;

export default function CssModulesDisablePage() {
  return (
    <LearnPage
      introduction={text({
        ja: '理由があってルールに従えない行を、コメントで無効にします。',
        en: 'Disable a rule with a comment where a line has a reason to break it.',
      })}
      path="/:locale/css-modules/disable"
    >
      <LearnSection
        id="next-line"
        title={text({ ja: '次の行だけ無効にする', en: 'For the next line' })}
      >
        <CodeCard
          code={LOGO}
          lang="css"
          marks={[2, 3]}
          title="src/logo.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'ルールの名前のあとに、`--`に続けて理由を書きます。理由の無いコメントはエラーになります。',
              en: 'Name the rules, then give the reason after `--`. A comment without a reason is reported.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="file"
        title={text({
          ja: 'ファイル全体で無効にする',
          en: 'For the whole file',
        })}
      >
        <CodeCard
          code={CALENDAR}
          lang="css"
          marks={[1, 2]}
          title="src/calendar.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'ファイルの先頭に書きます。`usage/unanalyzable`は、ソースではなくスタイルシートのこの形で無効にします。',
              en: 'It goes at the top of the file. `usage/unanalyzable` is disabled this way too, in the stylesheet rather than in the source.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="stale"
        title={text({
          ja: '要らなくなったコメント',
          en: 'Comments left behind',
        })}
      >
        <CodeCard
          code={STALE}
          lang="css"
          marks={[2, 3]}
          title="src/logo.module.css"
        />
        <CodeCard code={STALE_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '値を直してコメントだけが残ると、コメントがエラーになります。ルールの名前の書き間違いも、同じように見つけます。',
              en: 'When the value is fixed and the comment stays, the comment is reported. So is a misspelt rule name.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
