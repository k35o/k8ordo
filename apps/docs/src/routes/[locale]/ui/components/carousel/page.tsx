import { text } from '@k8ordo/i18n';
import { Anchor, Carousel, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/carousel.module.css';

const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;

const SeasonSlides = () =>
  SEASONS.map((season) => (
    <Carousel.Slide key={season} label={season}>
      <div className={styles.slide}>
        <p className={styles.season}>{season}</p>
      </div>
    </Carousel.Slide>
  ));

export default function CarouselPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Carousel" />
      <div className={page.stack}>
        <Heading level="h1">Carousel</Heading>
        <p className={page.lead}>
          <Rich>{pages.Carousel.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-carousel--default`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{importTitle()}</Rich>
        </Heading>
        <CodeBlock code="import { Carousel } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: 'トラックはスクロール領域です。ボタンのほかに、トラックパッドやスワイプでも送れます。トラックにフォーカスを置けば、矢印キーでも送れます。1枚ずつ見せるときは、「2 / 4」のように位置を示します。',
                en: 'The track is a scroll container. Besides the buttons, a trackpad or a swipe moves it, and so do the arrow keys once the track has focus. When one slide shows at a time, the position is shown as “2 / 4”.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Carousel.Root label="Seasons">
  {seasons.map((season) => (
    <Carousel.Slide key={season} label={season}>
      <SeasonCard season={season} />
    </Carousel.Slide>
  ))}
</Carousel.Root>`}
          >
            <div className={styles.frame}>
              <Carousel.Root label="Seasons">
                <SeasonSlides />
              </Carousel.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'スライドの幅', en: 'Slide size' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`slideSize`は、1枚がトラックに占める幅です。`full`は1枚で、`lg`は次の1枚が少しのぞく幅です。`md`は2枚、`sm`は3枚です。複数枚が見えているときは「今の1枚」が決まらないので、位置は出しません。',
                en: '`slideSize` is how much of the track one slide takes: `full` is one, `lg` lets the next one peek in, `md` is two and `sm` is three. With several in view there is no single current slide, so no position is shown.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Carousel.Root label="Seasons" slideSize="md">
  …
</Carousel.Root>`}
          >
            <div className={styles.frame}>
              <Carousel.Root label="Seasons" slideSize="md">
                <SeasonSlides />
              </Carousel.Root>
            </div>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Carousel.Root</Heading>
        <PropsTable
          inherits={inheritsOf('Carousel.Root')}
          items={propsOf('Carousel.Root')}
          messagesNote
        />
        <Heading level="h3">Carousel.Slide</Heading>
        <PropsTable
          inherits={inheritsOf('Carousel.Slide')}
          items={propsOf('Carousel.Slide')}
          messagesNote
        />
      </section>
    </div>
  );
}
