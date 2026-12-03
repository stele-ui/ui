import { createSignal } from "solid-js";
import {
  Slider,
  SliderDescription,
  SliderFill,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
} from "@stele-ui/ui";

export default function SliderDemo() {
  const [volume, setVolume] = createSignal([40]);
  const [price, setPrice] = createSignal([20, 80]);

  return (
    <div class="flex w-full max-w-md flex-col gap-8">
      <Slider value={volume()} onChange={setVolume} minValue={0} maxValue={100} step={5}>
        {/* Подпись и значение — одной строкой: так бегунок читается как один контрол. */}
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Громкость уведомлений</SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderDescription>Шаг — 5 %. Значение сохраняется в профиле.</SliderDescription>
      </Slider>

      <Slider value={price()} onChange={setPrice} minValue={0} maxValue={100}>
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Цена, тыс. ₽</SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
          <SliderThumb index={1} />
        </SliderTrack>
        <SliderDescription>Заливка показывает выбранный коридор, а не весь диапазон.</SliderDescription>
      </Slider>

      <Slider defaultValue={[70]} disabled>
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Заблокированный параметр</SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderDescription>Меняет администратор — поле недоступно.</SliderDescription>
      </Slider>

      <div class="flex items-start gap-8">
        <Slider defaultValue={[60]} orientation="vertical" aria-label="Высота панели">
          <SliderTrack>
            <SliderFill />
            <SliderThumb index={0} />
          </SliderTrack>
        </Slider>
        <p class="max-w-64 text-sm text-muted-foreground">
          Вертикальный режим: ось меняется вместе с раскладкой, клавиши-стрелки остаются те же.
        </p>
      </div>
    </div>
  );
}
