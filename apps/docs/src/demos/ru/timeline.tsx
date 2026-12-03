import { For } from "solid-js";
import { Timeline, TimelineItem } from "@stele-ui/ui";

const EVENTS = [
  {
    date: "12 марта 2026",
    datetime: "2026-03-12",
    title: "Релиз 0.1.0",
    text: "Первый публичный выпуск: ядро, формы и данные.",
    tone: "success" as const,
  },
  {
    date: "2 апреля 2026",
    datetime: "2026-04-02",
    title: "Токены заморожены",
    text: "theme.css переведён в режим «только через лида».",
  },
  {
    date: "18 апреля 2026",
    datetime: "2026-04-18",
    title: "Проверка контраста",
    text: "Статусные цвета не проходят AA на светлой теме — правим палитру.",
    tone: "warning" as const,
  },
  {
    date: "1 мая 2026",
    datetime: "2026-05-01",
    title: "Релиз 0.2.0",
    text: "Графики, карусель и таблица данных.",
    tone: "success" as const,
  },
];

export default function TimelineDemo() {
  return (
    <Timeline aria-label="История проекта">
      <For each={EVENTS}>
        {(event) => (
          <TimelineItem
            date={event.date}
            datetime={event.datetime}
            title={event.title}
            tone={event.tone}
          >
            {event.text}
          </TimelineItem>
        )}
      </For>
    </Timeline>
  );
}
