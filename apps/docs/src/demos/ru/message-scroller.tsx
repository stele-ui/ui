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
 * Лента обязана быть длиннее области прокрутки — иначе «прилипание» к низу,
 * счётчик новых и подгрузка истории не показываются вообще.
 */
const seed: ChatMessage[] = [
  {
    id: 1,
    role: "user",
    author: "Вы",
    time: "12:01",
    text: "Во сколько выйдет релиз Stele UI 0.2?",
  },
  {
    id: 2,
    role: "assistant",
    author: "Stele 4",
    time: "12:01",
    text: "Планируем на пятницу: осталось закрыть компоненты диалога и прогнать приёмку по всем группам.",
  },
  {
    id: 3,
    role: "user",
    author: "Вы",
    time: "12:02",
    text: "Что войдёт в релиз?",
  },
  {
    id: 4,
    role: "assistant",
    author: "Stele 4",
    time: "12:02",
    text: "Лента сообщений, пузыри реплик, вложения, метки в потоке и анкета уточняющих вопросов.",
  },
  {
    id: 5,
    role: "user",
    author: "Вы",
    time: "12:03",
    text: "А документация?",
  },
  {
    id: 6,
    role: "assistant",
    author: "Stele 4",
    time: "12:03",
    text: "Страница на каждый компонент, живой пример и английская версия — без них релиз не выпускаем.",
  },
];

const answers = [
  "Сначала выйдет группа AI: лента, сообщения, вложения. Затем документация и примеры на каждую часть, а публикация — после зелёной приёмки на всех группах.",
  "Открою страницу компонента, покажу разметку и прогоню проверки: типы, тесты, токены, контраст и демо. Если что-то разъедется, вернусь с конкретным кадром.",
  "Соберу короткий список правок: что было не так, что стало и какие кадры это подтверждают. Без общей оценки «всё хорошо».",
];

export default function MessageScrollerDemo() {
  const [messages, setMessages] = createSignal<ChatMessage[]>(seed);
  const [busy, setBusy] = createSignal(false);
  const [older, setOlder] = createSignal(0);
  const [nextId, setNextId] = createSignal(seed.length + 1);
  let timer: number | undefined;

  onCleanup(() => window.clearInterval(timer));

  /** Ответ печатается по словам: лента следует за текстом, пока мы внизу. */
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
      { id, role: "user", author: "Вы", time: "12:05", text: "Что уже готово?" },
      { id: id + 1, role: "assistant", author: "Stele 4", time: "12:05", text: "" },
    ]);
    stream(id + 1, answers[id % answers.length] ?? answers[0]!);
  };

  /** История подгружается вверх: позиция чтения при этом не «прыгает». */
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
            text: `Архив переписки, страница ${batch}: обсуждали раскладку компонентов по группам.`,
          },
          ...list,
        ]);
        resolve();
      }, 400);
    });

  // Лента открывается на последнем сообщении — покажем это сразу.
  onMount(() => ask());

  return (
    <div class="flex w-full max-w-xl flex-col gap-3">
      <MessageScroller
        aria-label="Диалог с моделью"
        class="h-[26rem] rounded-md border border-border bg-background"
        busy={busy()}
        onLoadMore={loadOlder}
      >
        <Marker label="Начало диалога">Начало диалога</Marker>

        <For each={messages()}>
          {(message) => (
            <Message role={message.role}>
              <MessageAvatar>{message.role === "user" ? "ВЫ" : "ST"}</MessageAvatar>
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
          Отправить вопрос
        </Button>
        <span class="text-sm text-muted-foreground">
          Прокрутите ленту вверх и отправьте вопрос: позиция чтения останется на месте, а кнопка
          внизу покажет число новых сообщений.
        </span>
      </div>
    </div>
  );
}
