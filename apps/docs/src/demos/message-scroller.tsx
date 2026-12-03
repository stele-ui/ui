import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import {
  Bubble,
  BubbleContent,
  Button,
  Marker,
  Message,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageScroller,
  MessageTime,
  TypingIndicator,
} from "@stele-ui/ui";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  author: string;
  time: string;
  text: string;
};

/**
 * The tape must be longer than the spinning areas, otherwise “adhesion“ to the bottom,
 * The new meter and the downloading of history are not shown at all.
 */
const seed: ChatMessage[] = [
  {
    id: 1,
    role: "user",
    author: "You",
    time: "12:01",
    text: "What time will the Stele UI 0.2 release be released?",
  },
  {
    id: 2,
    role: "assistant",
    author: "Stele 4",
    time: "12:01",
    text: "To be held on Friday: The dialogue components are closed and all groups are checked out.",
  },
  {
    id: 3,
    role: "user",
    author: "You",
    time: "12:02",
    text: "What’s going to come on the release?",
  },
  {
    id: 4,
    role: "assistant",
    author: "Stele 4",
    time: "12:02",
    text: "Message line, replica bubbles, attachments, stream tags and questionnaire for clarification questions.",
  },
  {
    id: 5,
    role: "user",
    author: "You",
    time: "12:03",
    text: "And the documentation?",
  },
  {
    id: 6,
    role: "assistant",
    author: "Stele 4",
    time: "12:03",
    text: "Page for every component, live example, and English version — without them, we don’t release.",
  },
];

const answers = [
  "The group AI will first come out: tape, messages, attachments. Then documentation and examples for each part, and publication after greening all groups.",
  "I’ll open the component page, show you the markings and run the tests: types, tests, currents, contrasts, and demo. If anything goes apart, I’ll come back with a specific frame.",
  "I’ll get a short list of the corrections: what was wrong, what happened, and what kind of footage they confirmed it, without a general rating, “it’s okay.“",
];

export default function MessageScrollerDemo() {
  const [messages, setMessages] = createSignal<ChatMessage[]>(seed);
  const [busy, setBusy] = createSignal(false);
  const [older, setOlder] = createSignal(0);
  const [nextId, setNextId] = createSignal(seed.length + 1);
  let timer: number | undefined;

  onCleanup(() => window.clearInterval(timer));

  /** The answer is printed in the words: The tape follows the text while we are downstairs. */
  const stream = (id: number, text: string) => {
    const words = text.split(" ");
    let index = 0;
    setBusy(true);
    timer = window.setInterval(() => {
      index += 1;
      setMessages((list) =>
        list.map((message) =>
          message.id === id ? { ...message, text: words.slice(0, index).join(" ") } : message,
        ),
      );
      if (index >= words.length) {
        window.clearInterval(timer);
        timer = undefined;
        setBusy(false);
      }
    }, 110);
  };

  const ask = () => {
    if (busy()) return;
    const id = nextId();
    setNextId(id + 2);
    setMessages((list) => [
      ...list,
      { id, role: "user", author: "You", time: "12:05", text: "What’s ready?" },
      { id: id + 1, role: "assistant", author: "Stele 4", time: "12:05", text: "" },
    ]);
    stream(id + 1, answers[id % answers.length] ?? answers[0]!);
  };

  /** History is being loaded up: reading is not “jumping“. */
  const loadOlder = () =>
    new Promise<void>((resolve) => {
      window.setTimeout(() => {
        const batch = older() + 1;
        setOlder(batch);
        setMessages((list) => [
          {
            id: -batch,
            role: "assistant",
            author: "Stele 4",
            time: "11:58",
            text: `Mail archive, page ${batch}:: Discussed the grouping of components.`,
          },
          ...list,
        ]);
        resolve();
      }, 400);
    });

  // The tape opens on the last message, let’s show it at once.
  onMount(() => ask());

  return (
    <div class="flex w-full max-w-xl flex-col gap-3">
      <MessageScroller
        aria-label="AI & Conversation"
        class="h-[26rem] rounded-md border border-border bg-background"
        busy={busy()}
        onLoadMore={loadOlder}
      >
        <Marker label="Commencement of dialogue">Commencement of dialogue</Marker>

        <For each={messages()}>
          {(message) => (
            <Message role={message.role}>
              <MessageAvatar>{message.role === "user" ? "YO" : "ST"}</MessageAvatar>
              <MessageContent>
                <MessageHeader>
                  <MessageAuthor>{message.author}</MessageAuthor>
                  <MessageTime>{message.time}</MessageTime>
                </MessageHeader>
                <Show when={message.text} fallback={<TypingIndicator />}>
                  <Bubble>
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                </Show>
              </MessageContent>
            </Message>
          )}
        </For>
      </MessageScroller>

      <div class="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={ask} disabled={busy()}>
          Send Question
        </Button>
        <span class="text-sm text-muted-foreground">
          Turn the tape up and send the question: Read position stays in place and button
          The number of new messages will show below.
        </span>
      </div>
    </div>
  );
}
