import { Meter } from "@stele-ui/ui";

export default function MeterDemo() {
  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      {/* Чем меньше загрузка, тем лучше: оптимум ниже нижнего порога. */}
      <Meter label="Загрузка диска" unit="%" value={92} low={60} high={85} optimum={30} />

      {/* Чем больше свободной памяти, тем лучше: оптимум выше верхнего порога. */}
      <Meter
        label="Свободная память"
        unit="ГБ"
        value={6}
        min={0}
        max={32}
        low={8}
        high={24}
        optimum={28}
      />

      {/* Норма — внутри коридора, выход за пороги считается отклонением. */}
      <Meter
        label="Температура корпуса"
        unit="°C"
        value={54}
        min={0}
        max={100}
        low={40}
        high={75}
        optimum={55}
      />

      {/* Края шкалы: на нуле заполнения нет, на максимуме оно занимает весь
          трек. Статус при этом честный — пороги заданы. */}
      <div class="flex flex-col gap-6">
        <Meter
          label="Очередь на сборку"
          unit="задач"
          value={0}
          min={0}
          max={50}
          low={10}
          high={30}
          optimum={0}
        />
        <Meter label="Хранилище артефактов" unit="%" value={100} low={60} high={85} optimum={30} />
      </div>

      {/* Без порогов метр всегда показывает норму — это честный режим «просто значение». */}
      <Meter label="Уровень заряда" unit="%" value={64} />
    </div>
  );
}
