import { Chart, type ChartPoint } from "@stele-ui/ui";

const VISITS: ChartPoint[] = [
  { label: "Пн", value: 1240 },
  { label: "Вт", value: 1580 },
  { label: "Ср", value: 1420 },
  { label: "Чт", value: 1860 },
  { label: "Пт", value: 2100 },
  { label: "Сб", value: 980 },
  { label: "Вс", value: 860 },
];

const ERRORS: ChartPoint[] = [
  { label: "10:00", value: 3 },
  { label: "11:00", value: 5 },
  { label: "12:00", value: 2 },
  { label: "13:00", value: 8 },
  { label: "14:00", value: 4 },
];

const PREVIOUS_VISITS: ChartPoint[] = [
  { label: "Пн", value: 1100 },
  { label: "Вт", value: 1390 },
  { label: "Ср", value: 1670 },
  { label: "Чт", value: 1540 },
  { label: "Пт", value: 1740 },
  { label: "Сб", value: 1150 },
  { label: "Вс", value: 940 },
];

export default function ChartDemo() {
  return (
    <div class="grid gap-6 md:grid-cols-2">
      <Chart
        class="md:col-span-2"
        data={VISITS}
        seriesLabel="Эта неделя"
        comparison={{ label: "Прошлая неделя", data: PREVIOUS_VISITS }}
        label="Сравнение визитов по дням недели"
        height={220}
      />
      <Chart data={VISITS} type="area" label="Визиты за неделю" />
      <Chart data={ERRORS} type="bar" tone="muted" label="Ошибки по часам" height={180} />
    </div>
  );
}
