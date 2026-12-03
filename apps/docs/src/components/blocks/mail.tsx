import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";
import { Archive, ArchiveRestore, ArrowLeft, ChevronDown, Inbox, Search, Send } from "lucide-solid";
import { Avatar, Badge, Button, cn, Input } from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

const folders = [
  { id: "inbox", icon: Inbox, label: { ru: "Входящие", canonical: "Inbox", en: "Inbox" } },
  { id: "sent", icon: Send, label: { ru: "Отправленные", canonical: "Sent", en: "Sent" } },
  { id: "archive", icon: Archive, label: { ru: "Архив", canonical: "Archive", en: "Archive" } },
] as const;
type Folder = typeof folders[number]["id"];

const messages = [
  {
    id: 1, folder: "inbox", sender: "Nina Ortiz", date: 29, time: "10:42", unread: false,
    subject: { ru: "План запуска на октябрь", canonical: "October launch plan", en: "October launch plan" },
    body: {
      ru: "Привет! Собрала план запуска. Во вторник проверим тексты и настройки рассылки, в четверг откроем доступ первой группе пользователей.\n\nПосмотри, пожалуйста, сроки в плане. Если всё сходится, обсудим оставшиеся вопросы на созвоне в понедельник.\n\nНина",
      canonical: "I’ve got a launch plan, we’ll check the text and the distribution settings on Tuesday, and we’ll open the first user group on Thursday.\n\If it all fits, we’ll discuss the remaining questions on Monday.\n\n Nina",
      en: "Hi! I’ve put the launch plan together. On Tuesday we’ll review the copy and email settings. On Thursday we’ll open access to the first group of users.\n\nCould you check the dates? If everything lines up, we can cover the remaining questions on Monday’s call.\n\nNina",
    },
  },
  {
    id: 2, folder: "inbox", sender: "Maya Chen", date: 29, time: "09:18", unread: true,
    subject: { ru: "Смета на съёмку", canonical: "Production estimate", en: "Production estimate" },
    body: {
      ru: "Присылаю обновлённую смету: студия подтвердила пятницу, а аренда света уже включена. Дай знать до завтра, если добавить второй комплект фонов.",
      canonical: "Here’s the updated estimate. The studio confirmed Friday, and lighting rental is included. Let me know by tomorrow if we should add a second backdrop.",
      en: "Here’s the updated estimate. The studio confirmed Friday, and lighting rental is included. Let me know by tomorrow if we should add a second backdrop.",
    },
  },
  {
    id: 3, folder: "inbox", sender: "Leo Martin", date: 28, time: "16:04", unread: true,
    subject: { ru: "Превью страницы готово", canonical: "The page preview is ready", en: "The page preview is ready" },
    body: {
      ru: "Собрал превью страницы. Посмотри, пожалуйста, как складывается сетка на телефоне. Комментарии соберу утром и внесу правки.",
      canonical: "I’ve built the page preview. Could you check how the grid stacks on your phone? I’ll collect feedback in the morning and make the updates.",
      en: "I’ve built the page preview. Could you check how the grid stacks on your phone? I’ll collect feedback in the morning and make the updates.",
    },
  },
  {
    id: 4, folder: "sent", sender: "Omar Ali", date: 28, time: "14:30", unread: false,
    subject: { ru: "Итоги встречи с командой", canonical: "Team meeting recap", en: "Team meeting recap" },
    body: {
      ru: "Спасибо за встречу. На этой неделе завершаем макеты и согласуем сроки с поддержкой. Сводку отправлю в пятницу.",
      canonical: "Thanks for meeting. This week we’ll finish the layouts and confirm the timeline with support. I’ll share a recap on Friday.",
      en: "Thanks for meeting. This week we’ll finish the layouts and confirm the timeline with support. I’ll share a recap on Friday.",
    },
  },
  {
    id: 5, folder: "archive", sender: "Studio North", date: 18, time: "11:24", unread: false,
    subject: { ru: "Августовский отчёт", canonical: "August report", en: "August report" },
    body: {
      ru: "Августовский отчёт закрыт. Команда согласовала расходы и перенесла остаток бюджета на следующий месяц.",
      canonical: "The August report is closed. The team approved the expenses and carried the remaining budget into next month.",
      en: "The August report is closed. The team approved the expenses and carried the remaining budget into next month.",
    },
  },
] satisfies { id: number; folder: Folder; sender: string; date: number; time: string; unread: boolean; subject: Record<Locale, string>; body: Record<Locale, string> }[];

export function MailBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const formatLocale = isRussian ? "ru-RU" : "en-US";
  const panes = props.layout === "panes";
  const reading = props.layout === "reading";
  const digest = props.layout === "digest";
  const [folder, setFolder] = createSignal<Folder>("inbox");
  const [query, setQuery] = createSignal("");
  const [selectedId, setSelectedId] = createSignal<number | undefined>(panes || digest ? 1 : undefined);
  const [locations, setLocations] = createSignal<Record<number, Folder>>({});
  const [read, setRead] = createSignal<number[]>([]);
  const [notice, setNotice] = createSignal("");
  const visible = createMemo(() => {
    const term = query().trim().toLowerCase();
    return messages.filter((message) =>
      (locations()[message.id] ?? message.folder) === folder() &&
      `${message.sender} ${message.subject[props.locale]}`.toLowerCase().includes(term),
    );
  });
  const selected = () => visible().find((message) => message.id === selectedId());
  const currentFolder = () => folders.find((item) => item.id === folder())!;
  const date = new Intl.DateTimeFormat(formatLocale, { day: "numeric", month: "short", timeZone: "UTC" });
  let messageList: HTMLDivElement | undefined;
  let readingTitle: HTMLHeadingElement | undefined;
  let backToList: HTMLButtonElement | undefined;

  const openMessage = (message: typeof messages[number]) => {
    setSelectedId(digest && selectedId() === message.id ? undefined : message.id);
    setNotice("");
    if (message.unread && !read().includes(message.id)) setRead((old) => [...old, message.id]);
    // In a narrow line, the letter is under the list and may be outside the screen.
    if (reading || (panes && window.matchMedia("(width < 48rem)").matches)) {
      queueMicrotask(() => (reading ? backToList : readingTitle)?.focus());
    }
  };

  const selectFolder = (next: Folder) => {
    setFolder(next);
    setQuery("");
    setSelectedId(undefined);
    setNotice("");
  };

  const closeMessage = (id: number) => {
    setSelectedId(undefined);
    queueMicrotask(() => messageList?.querySelector<HTMLButtonElement>(`[data-message-id="${id}"]`)?.focus());
  };

  const moveMessage = (id: number) => {
    const next = folder() === "archive" ? "inbox" : "archive";
    setLocations((old) => ({ ...old, [id]: next }));
    setSelectedId(undefined);
    setNotice(next === "archive" ? (isRussian ? "Письмо в архиве." : "Message archived.") : (isRussian ? "Письмо перенесено во входящие." : "Message moved to Inbox."));
    queueMicrotask(() => messageList?.focus());
  };

  const folderNavigation = () => (
    <nav
      class={cn(
        "flex flex-wrap content-start gap-1 border-b border-border bg-background p-2",
        panes && "md:col-span-2 lg:col-span-1 lg:flex-col lg:border-e lg:border-b-0 lg:p-3",
        !panes && "sm:px-5",
      )}
      aria-label={isRussian ? "Папки почты" : "Mail folders"}
    >
      <For each={folders}>
        {(item) => (
          <Button
            variant={item.id === folder() ? "secondary" : "ghost"}
            aria-pressed={item.id === folder()}
            class="justify-start px-2"
            onClick={() => selectFolder(item.id)}
          >
            <item.icon class="size-4" aria-hidden="true" />
            {item.label[props.locale]}
          </Button>
        )}
      </For>
    </nav>
  );

  const reader = (message: typeof messages[number]) => (
    <article id={`postline-message-${message.id}`} class={digest ? "min-w-0 border-t border-border bg-card p-3 sm:p-5" : "min-w-0 p-3 sm:p-5 lg:p-6"}>
      <Show when={reading}>
        <Button ref={backToList} size="sm" variant="ghost" class="mb-3" onClick={() => closeMessage(message.id)}>
          <ArrowLeft class="size-4" aria-hidden="true" />
          {isRussian ? "К списку писем" : "Back to messages"}
        </Button>
      </Show>
      <div class="flex flex-wrap items-start justify-between gap-3">
        <h3 ref={readingTitle} tabIndex={-1} class="scroll-mt-20 text-xl font-bold tracking-tight">
          {message.subject[props.locale]}
        </h3>
        <Show when={folder() !== "sent"}>
          <Button size="sm" onClick={() => moveMessage(message.id)}>
            {folder() === "archive" ? <ArchiveRestore class="size-4" aria-hidden="true" /> : <Archive class="size-4" aria-hidden="true" />}
            {folder() === "archive" ? (isRussian ? "Во входящие" : "Move to Inbox") : (isRussian ? "В архив" : "Archive")}
          </Button>
        </Show>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <Avatar alt={message.sender} aria-hidden="true" />
        <div>
          <p class="font-semibold">{message.sender}</p>
          <p class="text-sm text-muted-foreground">
            {folder() === "sent" ? (isRussian ? "Кому" : "To") : (isRussian ? "От кого" : "From")} · {date.format(new Date(Date.UTC(2026, 8, message.date)))} · {message.time}
          </p>
        </div>
      </div>
      <p class="mt-4 max-w-prose text-sm leading-relaxed whitespace-pre-line">{message.body[props.locale]}</p>
    </article>
  );

  const list = () => (
    <div
      ref={messageList}
      tabIndex={-1}
      aria-labelledby="postline-folder"
      class={cn("min-w-0", panes && "border-b border-border md:border-e md:border-b-0")}
    >
      <div class={cn(
        "gap-3 border-b border-border p-3 sm:p-4",
        panes ? "space-y-3" : "flex flex-wrap items-center justify-between",
      )}>
        <h3 id="postline-folder" class="text-lg font-bold">{currentFolder().label[props.locale]}</h3>
        <div class={cn("relative", !panes && "w-full sm:max-w-xs")}>
          <Search class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" class="ps-9" aria-label={isRussian ? "Поиск писем" : "Search messages"} placeholder={isRussian ? "Поиск писем…" : "Search messages…"} value={query()} onInput={(event) => setQuery(event.currentTarget.value)} />
        </div>
      </div>
      <Show when={visible().length > 0} fallback={
        <p class="p-4 text-sm text-muted-foreground" role="status">{query().trim() ? (isRussian ? "Письма не найдены." : "No matching messages.") : (isRussian ? "В папке пока нет писем." : "This folder is empty.")}</p>
      }>
        <ul class={digest ? "mx-auto grid max-w-3xl gap-2 p-3 sm:p-5" : "divide-y divide-border"}>
          <For each={visible()}>
            {(message) => {
              const isSelected = () => message.id === selectedId();
              return (
                <li class={digest ? "rounded-md border border-border bg-surface" : undefined}>
                  <button
                    type="button"
                    data-message-id={message.id}
                    aria-pressed={panes ? isSelected() : undefined}
                    aria-expanded={digest ? isSelected() : undefined}
                    aria-controls={digest && isSelected() ? `postline-message-${message.id}` : undefined}
                    class={cn(
                      "block w-full px-3 py-3 text-start hover:bg-accent aria-pressed:bg-secondary sm:px-4",
                      !panes && "sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-center sm:gap-4",
                    )}
                    onClick={() => openMessage(message)}
                  >
                    <span class="flex items-center justify-between gap-2 text-sm">
                      <span class="font-semibold">{message.sender}</span>
                      <span class={cn("mono text-muted-foreground", !panes && "sm:hidden")}>{message.time}</span>
                    </span>
                    <span class="mt-1 flex flex-wrap items-baseline gap-1.5 sm:mt-0">
                      <span class="font-medium">{message.subject[props.locale]}</span>
                      <Show when={message.unread && !read().includes(message.id)}>
                        <Badge variant="outline">{isRussian ? "Новое" : "Unread"}</Badge>
                      </Show>
                    </span>
                    <Show when={!panes}>
                      <span class="hidden items-center gap-2 sm:flex">
                        <span class="mono text-muted-foreground">{message.time}</span>
                        <Show when={digest}>
                          <ChevronDown class={cn("size-4", isSelected() && "rotate-180")} aria-hidden="true" />
                        </Show>
                      </span>
                    </Show>
                  </button>
                  <Show when={digest && isSelected()}>{reader(message)}</Show>
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );

  return (
    <>
      <BlockHeader brand="Postline" section={isRussian ? "Почтовый клиент" : "Mail client"}>
        <span class="text-sm text-muted-foreground">maya@example.com</span>
      </BlockHeader>
      <div class={cn(
        "min-h-[28rem] min-w-0",
        panes && "grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.55fr)]",
        digest && "bg-background",
      )}>
        {folderNavigation()}
        <Switch>
          <Match when={panes}>
            {list()}
            <Show when={selected()} keyed fallback={
              <div class="grid min-h-32 place-items-center p-4 text-center text-sm text-muted-foreground">
                {isRussian ? "Выберите письмо из списка." : "Select a message to read."}
              </div>
            }>{reader}</Show>
          </Match>
          <Match when={reading}>
            <Show when={selected()} keyed fallback={list()}>
              {(message) => <div class="mx-auto max-w-3xl">{reader(message)}</div>}
            </Show>
          </Match>
          <Match when={digest}>{list()}</Match>
        </Switch>
      </div>
      <p role="status" class="sr-only">{notice()}</p>
    </>
  );
}
