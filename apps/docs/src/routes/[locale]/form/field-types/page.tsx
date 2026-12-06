import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';
import * as m from '../../../../messages';

const t = m.formFieldTypes;

const OVERVIEW = `field.string()                     → no type (a text input)
field.email() / field.url()        → type="email" / type="url"
field.tel() / field.password()     → type="tel" / type="password"
field.date() / field.time()        → type="date" / type="time"
field.datetime()                   → type="datetime-local"
field.number() / field.integer()   → type="number"
field.boolean()                    → type="checkbox" value="true"
field.file()                       → type="file"
field.enum([…])                    → <select>
field.list(field.enum([…]))        → type="checkbox"
field.list(…) / field.object({…})  → repeated rows / nested fields`;

const TEXT = `handle: field.string({
  required: true,
  minLength: 3,
  maxLength: 20,
  pattern: '[a-z0-9_]+',
}),

// handle.props
// { name: 'handle', required: true,
//   minLength: 3, maxLength: 20, pattern: '[a-z0-9_]+' }`;

const TEXT_BLANK = `bio: field.string({ minLength: 1 }),
bio: field.string({ required: true }),`;

const DATES = `day: field.date({ required: true, min: '2026-01-01' }),
start: field.time(),
doors: field.datetime(),

// day.props → { name: 'day', type: 'date', required: true,
//               min: '2026-01-01' }`;

const NUMBERS = `seats: field.integer({ required: true, min: 1, max: 500 }),
price: field.number({ min: 0, step: 0.01 }),

// seats.props → { type: 'number', required: true, min: 1, max: 500, step: 1 }
// price.props → { type: 'number', min: 0, step: 0.01 }`;

const SELECT = `const { format } = form.fields;

<select {...format.props}>
  <option value="">Choose a format</option>
  <option value="talk">Talk</option>
  <option value="workshop">Workshop</option>
</select>`;

const RADIO = `const { format } = form.fields;

{['talk', 'workshop'].map((option) => (
  <label key={option}>
    <input
      defaultChecked={format.props.defaultValue === option}
      name={format.props.name}
      required={format.props.required}
      type="radio"
      value={option}
    />
    {option}
  </label>
))}`;

const CHECKBOX = `newsletter: field.boolean(),
terms: field.boolean({
  required: true,
  messages: { valueMissing: 'Agree to the terms to continue' },
}),`;

const STRINGBOOL = `inStock: field.boolean(),

// inStock.props → { name: 'inStock', type: 'checkbox', value: 'true' }`;

const GROUP = `const { tags } = form.fields;

{['react', 'css', 'a11y'].map((option) => (
  <label key={option}>
    <input
      defaultChecked={tags.props.defaultValue?.includes(option)}
      name={tags.props.name}
      type="checkbox"
      value={option}
    />
    {option}
  </label>
))}`;

const FILES = `slides: field.file({ required: true, accept: 'application/pdf' }),

// slides.props → { name: 'slides', type: 'file', required: true,
//                  accept: 'application/pdf' }`;

const PASSWORD = `password: field.password({ required: true, minLength: 8 }),`;

export default function FormFieldTypesPage() {
  return (
    <DocPage introduction={t.introduction} path="/:locale/form/field-types">
      <DocSection id="overview" title={t.overviewTitle}>
        <CodeBlock code={OVERVIEW} lang="ts" />
        <p>
          <Rich>{t.overview()}</Rich>
        </p>
        <p>
          <Rich>{t.overviewNoType()}</Rich>
        </p>
      </DocSection>

      <DocSection id="text" title={t.textTitle}>
        <CodeBlock code={TEXT} lang="ts" marks={{ 5: 'highlight' }} />
        <p>
          <Rich>{t.text()}</Rich>
        </p>
        <p>
          <Rich>{t.textPattern()}</Rich>
        </p>
        <p>
          <Rich>{t.textFormats()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.textPitfall()}</Rich>
          </p>
          <p>
            <Rich>{t.textPitfallFix()}</Rich>
          </p>
          <CodeBlock
            code={TEXT_BLANK}
            lang="ts"
            marks={{ 1: 'remove', 2: 'add' }}
          />
        </Pitfall>
      </DocSection>

      <DocSection id="dates" title={t.datesTitle}>
        <CodeBlock code={DATES} lang="ts" />
        <p>
          <Rich>{t.dates()}</Rich>
        </p>
        <p>
          <Rich>{t.datesConvert()}</Rich>
        </p>
      </DocSection>

      <DocSection id="numbers" title={t.numbersTitle}>
        <CodeBlock
          code={NUMBERS}
          lang="ts"
          marks={{ 4: 'highlight', 5: 'highlight' }}
        />
        <p>
          <Rich>{t.numbers()}</Rich>
        </p>
        <p>
          <Rich>{t.numbersStep()}</Rich>
        </p>
        <p>
          <Rich>{t.numbersEmpty()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.numbersPitfall()}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="select" title={t.selectTitle}>
        <CodeBlock code={SELECT} lang="tsx" marks={{ 4: 'highlight' }} />
        <p>
          <Rich>{t.select()}</Rich>
        </p>
        <p>
          <Rich>{t.selectOptional()}</Rich>
        </p>
        <DocSubsection id="radio" title={t.radioTitle}>
          <CodeBlock
            code={RADIO}
            lang="tsx"
            marks={{ 6: 'highlight', 7: 'highlight', 8: 'highlight' }}
          />
          <p>
            <Rich>{t.radio()}</Rich>
          </p>
          <p>
            <Rich>{t.radioUiBefore()}</Rich>
            <LocaleAnchor path="/:locale/ui/form">
              {m.nav.uiForm()}
            </LocaleAnchor>
            <Rich>{t.radioUiAfter()}</Rich>
          </p>
          <Pitfall>
            <p>
              <Rich>{t.radioPitfall()}</Rich>
            </p>
          </Pitfall>
        </DocSubsection>
      </DocSection>

      <DocSection id="checkbox" title={t.checkboxTitle}>
        <CodeBlock code={CHECKBOX} lang="ts" marks={{ 3: 'highlight' }} />
        <p>
          <Rich>{t.checkbox()}</Rich>
        </p>
        <p>
          <Rich>{t.checkboxConsent()}</Rich>
        </p>
        <DocSubsection id="stringbool" title={t.stringboolTitle}>
          <CodeBlock code={STRINGBOOL} lang="ts" marks={{ 3: 'highlight' }} />
          <p>
            <Rich>{t.stringbool()}</Rich>
          </p>
          <p>
            <Rich>{t.stringboolUnchecked()}</Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection id="checkbox-group" title={t.groupTitle}>
        <CodeBlock code={GROUP} lang="tsx" marks={{ 6: 'highlight' }} />
        <p>
          <Rich>{t.group()}</Rich>
        </p>
        <p>
          <Rich>{t.groupMin()}</Rich>
        </p>
      </DocSection>

      <DocSection id="files" title={t.filesTitle}>
        <CodeBlock code={FILES} lang="ts" marks={{ 1: 'highlight' }} />
        <p>
          <Rich>{t.files()}</Rich>
        </p>
        <p>
          <Rich>{t.filesServer()}</Rich>
        </p>
        <p>
          <Rich>{t.filesEcho()}</Rich>
        </p>
      </DocSection>

      <DocSection id="password" title={t.passwordTitle}>
        <CodeBlock code={PASSWORD} lang="ts" />
        <p>
          <Rich>{t.password()}</Rich>
        </p>
        <p>
          <Rich>{t.passwordEcho()}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
