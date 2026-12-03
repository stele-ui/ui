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
        {/* Sign and meaning are one line: so the runner reads as one control. */}
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Volume of notifications</SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderDescription>The step is 5%, and the value is retained in the profile.</SliderDescription>
      </Slider>

      <Slider value={price()} onChange={setPrice} minValue={0} maxValue={100}>
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Price, thousands </SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
          <SliderThumb index={1} />
        </SliderTrack>
        <SliderDescription>The fill shows the chosen corridor, not the entire range.</SliderDescription>
      </Slider>

      <Slider defaultValue={[70]} disabled>
        <div class="flex items-center justify-between gap-2">
          <SliderLabel>Locked parameter</SliderLabel>
          <SliderValueLabel />
        </div>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderDescription>Changes the administrator, field is not available.</SliderDescription>
      </Slider>

      <div class="flex items-start gap-8">
        <Slider defaultValue={[60]} orientation="vertical" aria-label="Panel Height">
          <SliderTrack>
            <SliderFill />
            <SliderThumb index={0} />
          </SliderTrack>
        </Slider>
        <p class="max-w-64 text-sm text-muted-foreground">
          Vertical mode: the axis changes with the position, the keys-to-hand remains the same.
        </p>
      </div>
    </div>
  );
}
