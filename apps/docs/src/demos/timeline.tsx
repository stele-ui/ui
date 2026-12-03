import { For } from "solid-js";
import { Timeline, TimelineItem } from "@stele-ui/ui";

const EVENTS = [
  {
    date: "12 March 2026",
    datetime: "2026-03-12",
    title: "Relay 0.0",
    text: "First public release: Core, Forms and Data.",
    tone: "success" as const,
  },
  {
    date: "2 April 2026",
    datetime: "2026-04-02",
    title: "Tokens frozen",
    text: "The.css is converted to “only over the lead mode“.",
  },
  {
    date: "18 April 2026",
    datetime: "2026-04-18",
    title: "Checking the contrast",
    text: "The status colours do not pass AA on a bright topic, the right palette.",
    tone: "warning" as const,
  },
  {
    date: "1 May 2026",
    datetime: "2026-05-01",
    title: "Relay 0.2.0",
    text: "Graphs, carousel and data table.",
    tone: "success" as const,
  },
];

export default function TimelineDemo() {
  return (
    <Timeline aria-label="Project history">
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
