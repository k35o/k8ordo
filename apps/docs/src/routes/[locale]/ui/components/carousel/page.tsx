import { text } from '@k8ordo/i18n';
import { Carousel } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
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
    <ComponentPage
      description={pages.Carousel.description()}
      importCode="import { Carousel } from '@k8ordo/ui';"
      name="Carousel"
      story="components-data-display-carousel--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'スライドの幅',
          en: 'Slide size',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`slideSize`は、1枚がトラックに占める幅です。`full`は1枚で、`lg`は次の1枚が少しのぞく幅です。`md`は2枚、`sm`は3枚です。等分すると細くなりすぎる狭いトラックでは、`md`は20rem、`sm`は16remを下限にして次の1枚をのぞかせます。複数枚が見えているときは「現在の1枚」が決まらないので、位置は出しません。',
              en: '`slideSize` is how much of the track one slide takes: `full` is one, `lg` lets the next one peek in, `md` is two and `sm` is three. On a track too narrow to share, `md` keeps at least 20rem and `sm` 16rem, and the next one peeks in. With several in view there is no single current slide, so no position is shown.',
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
      </ComponentExample>
    </ComponentPage>
  );
}
