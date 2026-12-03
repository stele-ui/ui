import { Chart, Stat } from "@stele-ui/ui";

export default function StatDemo() {
  return (
    <div class="grid gap-6 md:grid-cols-3">
      <Stat label="Визиты" value={12480} delta={4.2} deltaLabel="за неделю" />
      <Stat label="Время ответа" value="118 мс" delta={-6.5} deltaLabel="к прошлой неделе" />
      <Stat
        label="Отказы"
        value="1,8 %"
        delta={0.3}
        deltaLabel="за сутки"
        tone="muted"
        hint="Рост не значим: выборка мала"
      />
      <Stat label="Установки" value={312} delta={12} deltaLabel="за месяц" class="md:col-span-2">
        <Chart
          data={[
            { label: "Фев", value: 180 },
            { label: "Мар", value: 224 },
            { label: "Апр", value: 312 },
          ]}
          type="bar"
          height={96}
          tone="muted"
          label="Установки по месяцам"
        />
      </Stat>
    </div>
  );
}
