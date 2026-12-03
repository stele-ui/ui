import { Chart, type ChartPoint } from "@stele-ui/ui";

const VISITS: ChartPoint[] = [
  { label: "Mon", value: 1240 },
  { label: "Tue", value: 1580 },
  { label: "Wed", value: 1420 },
  { label: "Thu", value: 1860 },
  { label: "Fri", value: 2100 },
  { label: "Sat", value: 980 },
  { label: "Sun", value: 860 },
];

const ERRORS: ChartPoint[] = [
  { label: "10:00", value: 3 },
  { label: "11:00", value: 5 },
  { label: "12:00", value: 2 },
  { label: "13:00", value: 8 },
  { label: "14:00", value: 4 },
];

const PREVIOUS_VISITS: ChartPoint[] = [
  { label: "Mon", value: 1100 },
  { label: "Tue", value: 1390 },
  { label: "Wed", value: 1670 },
  { label: "Thu", value: 1540 },
  { label: "Fri", value: 1740 },
  { label: "Sat", value: 1150 },
  { label: "Sun", value: 940 },
];

export default function ChartDemo() {
  return (
    <div class="grid gap-6 md:grid-cols-2">
      <Chart
        class="md:col-span-2"
        data={VISITS}
        seriesLabel="This week"
        comparison={{ label: "Last week", data: PREVIOUS_VISITS }}
        label="Comparison of visits by day of week"
        height={220}
      />
      <Chart data={VISITS} type="area" label="Visits per week" />
      <Chart data={ERRORS} type="bar" tone="muted" label="Errors per hour" height={180} />
    </div>
  );
}
