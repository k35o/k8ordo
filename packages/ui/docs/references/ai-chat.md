# @k8ordo/ui AI chat components

Components for building an AI chat UI: the conversation log, messages and their actions, the input box with attachments, reasoning display, tool-invocation display with approval, attachments, and sources. Import them from their dedicated subpaths rather than from the root.

## Importing

```tsx
// Core components (no extra dependencies)
import {
  Attachment,
  Conversation,
  Message,
  PromptInput,
  Reasoning,
  Source,
  Suggestion,
  ToolInvocation,
} from '@k8ordo/ui/ai';
// Streaming-aware Markdown rendering (optional peer: streamdown)
import { Response } from '@k8ordo/ui/ai/response';
```

The types are exported from `@k8ordo/ui/ai` too:

- `ChatStatus`: `'ready' | 'submitted' | 'streaming' | 'error'` (compatible with the AI SDK's `status`)
- `ToolState`: `'input-streaming' | 'input-available' | 'approval-requested' | 'approval-responded' | 'output-available' | 'output-error' | 'output-denied'` (1:1 with the AI SDK v7 tool states)
- `ToolApproval`: `{ id: string; approved?: boolean; reason?: string; requestReason?: string; isAutomatic?: boolean }` (the shape of the AI SDK's `part.approval`, so the part's own object can be passed as is)
- `ToolApprovalResponse`: `{ id: string; approved: boolean }` (what `ToolInvocation` answers with)
- `MessageFeedback`: `'positive' | 'negative'`

### Setting up the optional peers

`@k8ordo/ui/ai` itself needs nothing more. `@k8ordo/ui/ai/response` needs streamdown:

```bash
pnpm add streamdown
```

`Response` styles what streamdown renders itself, through the
`data-streamdown` attribute streamdown puts on every element, so it needs no
Tailwind. Load streamdown's own stylesheet only when you turn on its `animated`
option, which keeps its keyframes there:

```tsx
import 'streamdown/styles.css';
```

The `useChat` used in the examples below comes from the AI SDK's React bindings (`pnpm add @ai-sdk/react`).

The "default" shown for `label`, `sendLabel`, and similar props below is the built-in English dictionary's. The text actually used follows `@k8ordo/i18n`'s current locale, and is Japanese without a locale set (see [Wording](wording.md)). Passing the prop directly wins over the dictionary.

## The whole picture

`Conversation` (the log), `Message` (a bubble), and `PromptInput` (the input box) form the skeleton. `Response`, `Reasoning`, `ToolInvocation`, `Attachment`, `Source`, and the message actions can be added later — [With the AI SDK](#with-the-ai-sdk) shows all of them together.

```tsx
'use client';
import { useChat } from '@ai-sdk/react';
import { Avatar } from '@k8ordo/ui';
import { Conversation, Message, PromptInput } from '@k8ordo/ui/ai';
import { BotMessageIcon } from '@k8ordo/ui/icons';
import type { UIMessage } from 'ai';

const textOf = (m: UIMessage) =>
  m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('');

export function Chat() {
  const { messages, sendMessage, status, stop } = useChat();

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        flexDirection: 'column',
        gap: 'calc(var(--spacing) * 3)',
      }}
    >
      <Conversation.Root>
        <Conversation.Messages isStreaming={status === 'streaming'}>
          {messages.map((m) => (
            <Message.Root
              avatar={
                m.role === 'user' ? undefined : (
                  <Avatar
                    color="primary"
                    icon={<BotMessageIcon />}
                    name="AI"
                    size="sm"
                  />
                )
              }
              from={m.role === 'user' ? 'user' : 'assistant'}
              key={m.id}
            >
              <Message.Content>{textOf(m)}</Message.Content>
            </Message.Root>
          ))}
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>

      <PromptInput.Root
        onStop={stop}
        onSubmit={(text) => sendMessage({ text })}
        status={status}
      >
        <PromptInput.Textarea placeholder="Type a message" />
        <PromptInput.Submit />
      </PromptInput.Root>
    </div>
  );
}
```

## Conversation

The scrolling region for the conversation log, as a compound component. It opens at the bottom, already in the server-rendered page, and follows new messages while you stay there. Once you scroll away from the bottom, a `ScrollButton` appears.

```tsx
import { Conversation } from '@k8ordo/ui/ai';

<Conversation.Root>
  <Conversation.Messages isStreaming={isStreaming}>
    {/* Message.Root ... */}
  </Conversation.Messages>
  <Conversation.ScrollButton />
</Conversation.Root>;
```

Props (Conversation.Messages):

- `label`: string (default: `'Chat'`, used as the aria-label)
- `isStreaming`: boolean (reflected in `aria-busy`)

Props (Conversation.ScrollButton):

- `label`: string (default: `'Scroll to latest message'`)

## Message

A single message. `from="user"` renders as a right-aligned bubble; `from="assistant"` renders as running text. `avatar` sits beside the message, and the children stack in a column next to it — attachments, the content, sources, and the actions each get their own row.

```tsx
import { Message } from '@k8ordo/ui/ai';

<Message.Root from="user">
  <Message.Content>Hello</Message.Content>
</Message.Root>

<Message.Root avatar={<Avatar icon={<BotMessageIcon />} name="AI" size="sm" />} from="assistant">
  <Message.Content isStreaming>Text still streaming…</Message.Content>
</Message.Root>
```

Props (Message.Root):

- `from`: `'user'` | `'assistant'` (required)
- `avatar`: ReactNode (shown beside the message: left for the assistant, right for the user)
- plus the other `div` attributes (`className` and `style` excluded)

Props (Message.Content):

- `isStreaming`: boolean (shows the streaming cursor when true)
- plus the other `div` attributes (`className` and `style` excluded)

### Message actions

`Message.Actions` is the row of icon buttons under a message. `Copy`, `Regenerate`, and `Feedback` carry their own icons and dictionary labels; `Action` is the generic one for anything else. Each shows its label as a tooltip.

```tsx
<Message.Root avatar={avatar} from="assistant">
  <Message.Content>{text}</Message.Content>
  <Message.Actions>
    <Message.Copy value={text} />
    <Message.Regenerate
      disabled={status === 'submitted' || status === 'streaming'}
      action={() => regenerate({ messageId: message.id })}
    />
    <Message.Feedback
      changeAction={(value) => saveFeedback(message.id, value)}
    />
    <Message.Action action={() => share(message.id)} label="Share">
      <LinkIcon size="sm" />
    </Message.Action>
  </Message.Actions>
</Message.Root>
```

- `Copy` is an icon-only, `sm` [`CopyButton`](components.md#copybutton): it writes `value` to the clipboard, shows a check icon — or an error icon when the clipboard refuses — for two seconds, and announces "Copied" or "Could not copy" through a `status` region. Nothing is thrown either way.
- `Regenerate` and `Action` take `action`, which runs in a transition: a returned promise keeps the button busy (`aria-busy`, `aria-disabled`, presses ignored) until it settles, so `() => regenerate(...)` does not need its own pending state. The button keeps focus meanwhile.
- `Feedback` is a pair of toggle buttons (`aria-pressed`). Pressing the pressed one again clears it, so `changeAction` receives `''`. The rating shows at once; while a returned promise is pending, the pressed button shows a spinner and ignores presses, and the other one is disabled.

Props (Message.Actions):

- `label`: string (default: `'Message actions'`, used as the group's aria-label)

Props (Message.Action):

- `label`: string (required; the accessible name and the tooltip)
- `action`: `() => void | Promise<void>`
- `disabled`: boolean
- `children`: ReactNode (the icon, `size="sm"`)

Props (Message.Copy):

- `value`: string (required; the text to copy)
- `label`: string (default: `'Copy'`)

Props (Message.Regenerate):

- `action`: `() => void | Promise<void>` (required)
- `label`: string (default: `'Regenerate'`)
- `disabled`: boolean

Props (Message.Feedback):

- `value` / `defaultValue` / `changeAction`: `MessageFeedback | ''`, controlled or uncontrolled, never both (`changeAction` is `(value: MessageFeedback | '') => void | Promise<void>`, called in a transition; `''` is no feedback)

## PromptInput

The submit form. Enter sends; Shift+Enter inserts a newline; the Enter that commits an IME conversion does not send. While `status` is `'submitted'` or `'streaming'`, `Submit` turns into a stop button. The body is trimmed, and a message with neither text nor attachments is never sent: `Submit` then takes `aria-disabled`, and keeps focus after a press has sent the message.

Uncontrolled, the text in the box is the text sent, including a draft Firefox puts back when the page reloads and words typed before the page hydrated. A controlled `value` does not hear those until the next keystroke, since React calls no `onChange` for them; pick them up through `PromptInput.Textarea`'s `ref`, as the Forms section of [components](components.md#forms) shows.

```tsx
import { PromptInput } from '@k8ordo/ui/ai';

<PromptInput.Root
  status={status}
  onSubmit={(message) => send(message)}
  onStop={stop}
>
  <PromptInput.Textarea placeholder="Type a message" />
  <PromptInput.Submit />
</PromptInput.Root>;
```

### Attachments

Pass `accept` to take files. It turns on all three ways in — the `Attach` button's file picker, dropping files onto the input, and pasting them into the textarea — and filters every one of them by the same rule as `<input accept>` (the browser applies it only to the picker). A dropped folder is not added, nor is anything inside it, as on `FileField.Dropzone`. Without `accept` the input takes text only: `Attach` renders nothing, a pasted file is not taken, and a file dragged over the input shows the not-allowed cursor — the drop is still cancelled, so the browser never opens the file and leaves the chat.

`PromptInput.Attachments` lists the files waiting to be sent, image thumbnails included, each with a remove button that is drawn 20px across and takes a pointer over 24 × 24 CSS px. `onSubmit` receives them as a `FileList` in its second argument, which the AI SDK's `sendMessage` takes as is. A file that is not added is named under the input in a `role="status"` region rendered empty from the start, so a screen reader announces it: the built-in `fileRefusedFolder` wording lists the dropped folders, `fileRefusedType` the files `accept` does not match, and `fileRefusedLimit` those past `maxFiles`. The next pick, drop or paste of files replaces it, and one that adds everything it brought, or a submit, empties it. The list empties after each submit, and a message with attachments but no text can be sent — pass `{ files }` alone then, since `sendMessage` turns `text: ''` into an empty text part that some providers reject.

```tsx
<PromptInput.Root
  accept="image/*,application/pdf"
  maxFiles={4}
  onStop={stop}
  onSubmit={(text, files) =>
    sendMessage(text === '' ? { files } : { text, files })
  }
  status={status}
>
  <PromptInput.Attachments />
  <PromptInput.Attach />
  <PromptInput.Textarea placeholder="Type a message" />
  <PromptInput.Submit />
</PromptInput.Root>
```

Put `Attachments` first: it takes a row of its own above the textarea. Choose `accept` from what your model reads — the AI SDK turns `image/*` and `text/*` into model input by itself, and other types need handling on your server.

Props (PromptInput.Root):

- `status`: ChatStatus (default: `'ready'`)
- `value` / `defaultValue` / `onChange`: controlled or uncontrolled, never both (`onChange` is `(value: string) => void`)
- `onSubmit`: `(message: string, files: FileList) => void` (the trimmed body, and the attachments — an empty `FileList` when there are none)
- `onStop`: `() => void` (when the stop button is pressed mid-send)
- `accept`: string (the file types to take, in `<input accept>` syntax; omit to take no files)
- `maxFiles`: number (files beyond it are dropped, first come first kept; `1` also makes the picker single-select)

Props (PromptInput.Attachments):

- `label`: string (default: `'Attachments'`, used as the list's aria-label)

Props (PromptInput.Attach):

- `label`: string (default: `'Attach files'`)

Props (PromptInput.Textarea):

- `placeholder`: string, plus the other textarea attributes

Props (PromptInput.Submit):

- `sendLabel`: string (default: `'Send'`)
- `stopLabel`: string (default: `'Stop'`)

## Attachment

Files attached to a sent message. An image (`image/*`, or the bare `image` the AI SDK allows) shows as a thumbnail with `filename` as its alt text; anything else shows as a chip with its name and media type.

```tsx
import { Attachment } from '@k8ordo/ui/ai';

<Message.Root from="user">
  <Attachment.List>
    {files.map((file) => (
      <Attachment.Item
        filename={file.filename}
        key={file.url}
        mediaType={file.mediaType}
        url={file.url}
      />
    ))}
  </Attachment.List>
  <Message.Content>{text}</Message.Content>
</Message.Root>;
```

Props (Attachment.List):

- `label`: string (default: `'Attachments'`, used as the list's aria-label)

Props (Attachment.Item):

- `url`: string (required; a hosted URL or a data URL)
- `mediaType`: string (required)
- `filename`: string (without it an image's alt text is "Attached image" and a file chip shows the media type)

An image `url` is loaded as soon as the item renders, with no click in between. Pass URLs your own server produced or vouches for — a data URL, or your storage — rather than an arbitrary URL a model or tool wrote, which could point anywhere (a tracking pixel, an internal address). The AI SDK already turns files a provider generates into data URLs.

## Source

The sources a response cites. An item with an `http(s)` `href` is a link that opens in a new tab, labelled by `title` or else the host name; anything else — a document source, or a URL with another scheme — is plain text. The URL comes from the model, so a `javascript:` URL never becomes a link.

```tsx
import { Source } from '@k8ordo/ui/ai';

<Source.List>
  <Source.Item href="https://ordo.k8o.me/ui/ai/chat" title="AI chat" />
  <Source.Item title="Internal design doc v3" />
</Source.List>;
```

Props (Source.List):

- `label`: string (default: `'Sources'`, used as the list's aria-label)

Props (Source.Item):

- `href`: string (the source's URL)
- `title`: string (the source's title; falls back to the host name)

## Reasoning

A collapsible view of the model's reasoning, drawn as a `<details>`, so it opens before hydration and without JavaScript. While streaming, the label reads "Thinking…".

```tsx
import { Reasoning } from '@k8ordo/ui/ai';

<Reasoning isStreaming={isThinking}>{reasoningText}</Reasoning>;
```

Props:

- `isStreaming`: boolean
- `isOpen` / `defaultOpen` / `onChange`: open state, controlled or uncontrolled, never both (`onChange` is `(isOpen: boolean) => void`)

## Response

A streaming-aware Markdown renderer. It renders half-finished Markdown — an unclosed code block, say — without breaking. Requires the optional peer `streamdown` (see [setup](#setting-up-the-optional-peers)).

```tsx
import { Response } from '@k8ordo/ui/ai/response';

<Message.Content>
  <Response isStreaming={isStreaming}>{markdown}</Response>
</Message.Content>;
```

Props:

- `children`: string (the Markdown, required)
- `isStreaming`: boolean (`true` only while this text is still arriving)
- Every other streamdown prop (`translations`, `controls`, `linkSafety`, `plugins`, `components`, `urlTransform`, `dir`, …) passes straight through. The library owns `className` and `mode`, sets `isAnimating` and `parseIncompleteMarkdown` from `isStreaming`, and owns `portal`: the confirmation dialog and a table's full screen open inside the `Response`, where its styles reach them

While `isStreaming`, Markdown left open, such as a `**` without its closing pair, is drawn as if it were closed; the copy, download, and full-screen buttons are disabled; and a long code block or table keeps its end in view. When it turns `false`, the text is drawn as written, in the same elements, so a selection in it survives the end of the reply.

A finished reply is not parsed again while the next one arrives. Define `components` outside the component that draws the reply: a function created on every render makes streamdown parse every finished reply again.

The wording comes from the i18n dictionary of the current locale, so strings such as `responseCopyCode` and `responseDownloadTable` follow the rest of the components. Pass `translations` to change individual strings (prop > dictionary > streamdown's own default).

The library **defaults `linkSafety` to off**. With streamdown's own default (on), links render as `<button>` rather than `<a>`, which loses ⌘-click, middle-click, copying the link address, and the link role for assistive technology. Turn it on explicitly if you want the confirmation dialog:

```tsx
<Response linkSafety={{ enabled: true }}>{markdown}</Response>
```

Dangerous schemes such as `javascript:` are neutralized by rehype-harden regardless of `linkSafety`, so they never become live links even with the default.

## Suggestion

Suggested prompts shown as chips. Clicking one passes its `value` to `onAction`, the name every pressable item in the library uses.

```tsx
import { Suggestion } from '@k8ordo/ui/ai';

<Suggestion.List>
  <Suggestion.Item onAction={send} value="Tell me about IME support" />
  <Suggestion.Item onAction={send} value="streaming">
    How does streaming display work?
  </Suggestion.Item>
</Suggestion.List>;
```

Props (Suggestion.List):

- `label`: string (default: `'Suggestions'`, used as the aria-label)

Props (Suggestion.Item):

- `value`: string (required; also serves as the visible text when children is omitted)
- `onAction`: `(value: string) => void`

## ToolInvocation

A collapsible view of a tool call, drawn as a `<details>` like `Reasoning`. The icon switches between spinner, success, error, and denied according to `state` (approval responded and input streaming count as in-progress and show the spinner).

```tsx
import { ToolInvocation } from '@k8ordo/ui/ai';

<ToolInvocation
  name="search_web"
  state="output-available"
  input={{ query: 'k8ordo UI' }}
  output="Search results…"
/>;
```

### Approval

When `state` is `'approval-requested'`, the tool is waiting for the user. Pass the part's `approval` and an `onApprovalResponse`, and a question with Deny / Allow buttons appears below the header — outside the collapsible panel, so it is visible without expanding the call; the input stays one click away in the panel. Pressing one calls `onApprovalResponse({ id: approval.id, approved })`, which is exactly what the AI SDK's `addToolApprovalResponse` takes. Until a returned promise settles, both buttons are `aria-disabled` and ignore presses; they are not natively `disabled`, so the pressed one keeps focus while the answer is sent. Once the state moves on, the question disappears; if it held focus, focus moves to the tool's header instead of falling to `body`.

```tsx
<ToolInvocation
  name={part.name}
  state={part.state}
  input={part.input}
  approval={part.approval}
  onApprovalResponse={addToolApprovalResponse}
/>
```

- The question is `approval.requestReason` when the server gave one, "Allow this tool to run?" otherwise.
- An automatic decision (`approval.isAutomatic`) shows no question and no buttons; there is nothing for the user to answer.
- Without `onApprovalResponse`, the question shows but the buttons do not.
- In `'output-denied'`, the panel explains the denial with `approval.reason`, falling back to the default wording.

With the AI SDK, send the answer back automatically with `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses` on `useChat`; otherwise nothing happens after the user answers.

Props:

- `name`: string (required, the tool name)
- `state`: ToolState (required)
- `input`: unknown (anything other than a string is shown as JSON)
- `output`: ReactNode (a string is shown in a `pre`; an element renders as-is)
- `errorText`: string (shown when `state="output-error"`; falls back to the default wording)
- `approval`: ToolApproval (the approval being asked for or answered; its `reason` explains an `output-denied` call)
- `onApprovalResponse`: `(response: ToolApprovalResponse) => void | PromiseLike<void>` (called with the approval `id` and the user's answer)
- `isOpen` / `defaultOpen` / `onChange`: open state, controlled or uncontrolled, never both

## With the AI SDK

The types `@k8ordo/ui/ai` exports (`ChatStatus`, `ToolState`, `ToolApproval`, `ToolApprovalResponse`) take the AI SDK's own shapes, so the SDK's values pass to the components as they are, and `@k8ordo/ui` does not depend on the SDK. What is left is turning a `UIMessage`'s parts into rows of components. `examples/ui-integrations` in the repository does it with `mapMessageParts` (`src/ai-sdk/map-parts.ts`, about a hundred lines with no React): copy it into your application. It turns `UIMessage.parts` into a `MappedPart[]` that is easy to render:

```ts
type MappedPart =
  | { kind: 'text'; text: string }
  | { kind: 'reasoning'; text: string }
  | {
      kind: 'tool';
      name: string;
      toolCallId: string;
      state: ToolState;
      input?: unknown;
      output?: unknown;
      errorText?: string | undefined;
      approval?: ToolApproval | undefined; // the part's own approval object, id included
      part: ToolUIPart | DynamicToolUIPart; // the AI SDK part itself, for MCPAppRenderer
    }
  | {
      kind: 'file';
      url: string;
      mediaType: string;
      filename?: string | undefined;
    }
  | {
      kind: 'source'; // both source-url and source-document
      id: string;
      url?: string; // source-url only
      title?: string | undefined;
      mediaType?: string; // source-document only
      filename?: string | undefined; // source-document only
    }
  | { kind: 'data'; name: string; id?: string | undefined; data: unknown }; // `data-weather` → name 'weather'
```

Order is preserved. `step-start`, `custom`, and `reasoning-file` parts are skipped.

Render each part as its own row under `Message.Root` — the children stack in a column. Files and sources read better as one list each, so pull them out with `filter` and skip them in the loop. Set `isStreaming` on `Response` only for the text still arriving: the last text part of the last message, while `chat.status` is `'streaming'`.

```tsx
'use client';
import { useChat } from '@ai-sdk/react';
import { Avatar } from '@k8ordo/ui';
import {
  Attachment,
  Message,
  Reasoning,
  Source,
  ToolInvocation,
} from '@k8ordo/ui/ai';
import { Response } from '@k8ordo/ui/ai/response';
import { BotMessageIcon } from '@k8ordo/ui/icons';
import { lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai';
import type { UIMessage } from 'ai';

// copied from examples/ui-integrations: the AI SDK glue
import { mapMessageParts } from './ai-sdk/map-parts';

type Chat = ReturnType<typeof useChat>;

function ChatMessage({ message, chat }: { message: UIMessage; chat: Chat }) {
  const parts = mapMessageParts(message);
  const files = parts.filter((part) => part.kind === 'file');
  const sources = parts.filter((part) => part.kind === 'source');
  const text = parts
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .join('');
  const lastTextIndex = parts.findLastIndex((part) => part.kind === 'text');
  const isStreaming =
    chat.status === 'streaming' && message === chat.messages.at(-1);
  const isUser = message.role === 'user';

  return (
    <Message.Root
      avatar={
        isUser ? undefined : (
          <Avatar icon={<BotMessageIcon />} name="AI" size="sm" />
        )
      }
      from={isUser ? 'user' : 'assistant'}
    >
      {files.length > 0 && (
        <Attachment.List>
          {files.map((file) => (
            <Attachment.Item
              filename={file.filename}
              key={file.url}
              mediaType={file.mediaType}
              url={file.url}
            />
          ))}
        </Attachment.List>
      )}
      {parts.map((part, i) => {
        const key = `${message.id}-${i}`;
        if (part.kind === 'text') {
          return (
            <Message.Content key={key}>
              <Response isStreaming={isStreaming && i === lastTextIndex}>
                {part.text}
              </Response>
            </Message.Content>
          );
        }
        if (part.kind === 'reasoning') {
          return <Reasoning key={key}>{part.text}</Reasoning>;
        }
        if (part.kind === 'tool') {
          return (
            <ToolInvocation
              approval={part.approval}
              errorText={part.errorText}
              input={part.input}
              key={part.toolCallId}
              name={part.name}
              onApprovalResponse={chat.addToolApprovalResponse}
              // output is unknown, so convert it to a ReactNode first
              output={
                part.output === undefined
                  ? undefined
                  : JSON.stringify(part.output, null, 2)
              }
              state={part.state}
            />
          );
        }
        return null;
      })}
      {sources.length > 0 && (
        <Source.List>
          {sources.map((source) => (
            <Source.Item
              href={source.url}
              key={source.id}
              title={source.title}
            />
          ))}
        </Source.List>
      )}
      {!isUser && text !== '' && (
        <Message.Actions>
          <Message.Copy value={text} />
          <Message.Regenerate
            disabled={
              chat.status === 'submitted' || chat.status === 'streaming'
            }
            action={() => chat.regenerate({ messageId: message.id })}
          />
          <Message.Feedback />
        </Message.Actions>
      )}
    </Message.Root>
  );
}

export function Chat() {
  const chat = useChat({
    // sends the answers back as soon as every pending approval has one
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  });
  // … Conversation.Root / chat.messages.map((message) => <ChatMessage … />) / PromptInput
}
```

`examples/ui-integrations` in the repository runs this against the real `useChat`, with a scripted transport in place of a model.

### MCP Apps

A tool from an MCP server can come with an App ([MCP Apps](https://github.com/modelcontextprotocol/ext-apps)): a `ui://` HTML resource the host draws in a sandboxed iframe. The AI SDK puts it in the tool part's `toolMetadata.app` when the tools come from `@ai-sdk/mcp`'s `createMCPClient` with `mcpAppClientCapabilities`, and draws it with `MCPAppRenderer` from `@ai-sdk/react`. Hand it `part.part` from `mapMessageParts`, in place of `ToolInvocation`, inside `Message.Root`:

```tsx
import { MCPAppRenderer } from '@ai-sdk/react';

if (part.kind === 'tool' && part.part.toolMetadata?.app !== undefined) {
  return (
    <MCPAppRenderer
      key={part.toolCallId}
      part={part.part}
      sandbox={{ url: sandboxUrl }} // a page of yours, on another origin
      loadResource={loadResource} // reads the ui:// resource on your server
      hostContext={{ theme: 'light' }}
      handlers={{
        sendMessage: (params) => {
          /* chat.sendMessage(...) */
        },
      }}
    />
  );
}
```

`examples/ui-integrations` keeps the whole of it under test: the sandbox page, the chat that sizes the App and opens it fullscreen, and an MCP server whose App draws A2UI screens with `@k8ordo/ui`, following the host's light or dark.

## Combining with generative UI

With the AI SDK, generative UI in a chat is a tool whose part you draw: the model calls a tool such as `show_ui` with the screen as its input, and the chat draws the tool part with the glue of the format you use, copied from `examples/ui-integrations` (see the [generative UI reference](generative-ui.md)). The part's `input` grows while the call streams in (`state: 'input-streaming'`), so the screen can appear as it arrives. A part in `output-error` is a call your server refused: take its screen away.

What the user does on the screen goes back as their next message. Send it as a `data` part, so that the chat shows a short line while the model reads the whole action:

```tsx
'use client';
import { Message } from '@k8ordo/ui/ai';

// in the loop over mapMessageParts(message)
if (part.kind === 'tool' && part.name === 'show_ui') {
  return part.state === 'output-error' ? null : (
    <Screen input={part.input} key={part.toolCallId} /> // your format's glue
  );
}
if (part.kind === 'data' && part.name === 'action') {
  return (
    <Message.Content key={key}>{(part.data as Action).text}</Message.Content>
  );
}

// when the user presses something on a screen
void chat.sendMessage({ parts: [{ type: 'data-action', data: action }] });
```

On the server, `convertToModelMessages` turns the part into text for the model through `convertDataPart`, with the action and the state of the screen:

```ts
const result = streamText({
  model,
  tools,
  messages: await convertToModelMessages(messages, {
    tools,
    convertDataPart: (part) =>
      part.type === 'data-action'
        ? { type: 'text', text: `The user acted: ${JSON.stringify(part.data)}` }
        : undefined,
  }),
});
```

`examples/ui-integrations` keeps such a chat under test: Claude shows screens written in A2UI with `show_ui`, answers a press by changing the screen in place with `update_ui`, and receives what every screen holds with each request.
