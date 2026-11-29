import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Slider,
  SliderDescription,
  SliderFill,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
} from "./slider";

function SliderExample(props: { onChange?: (value: number[]) => void; disabled?: boolean } = {}) {
  return (
    <Slider
      defaultValue={[50]}
      minValue={0}
      maxValue={100}
      onChange={props.onChange}
      disabled={props.disabled}
    >
      <SliderLabel>Громкость</SliderLabel>
      <SliderValueLabel />
      <SliderTrack>
        <SliderFill />
        <SliderThumb index={0} />
      </SliderTrack>
      <SliderDescription>Влияет на звук уведомлений</SliderDescription>
    </Slider>
  );
}

describe("Slider", () => {
  it("рендерит ползунок с доступным именем и текущим значением", () => {
    render(() => <SliderExample />);

    const thumb = screen.getByRole("slider", { name: "Громкость" });
    expect(thumb).toHaveAttribute("data-slot", "slider-thumb");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("50")).toHaveAttribute("data-slot", "slider-value");
    expect(screen.getByText("Влияет на звук уведомлений")).toHaveAttribute(
      "data-slot",
      "slider-description",
    );
  });

  it("меняет значение стрелками с клавиатуры", () => {
    const onChange = vi.fn();
    render(() => <SliderExample onChange={onChange} />);

    const thumb = screen.getByRole("slider", { name: "Громкость" });
    thumb.focus();

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith([51]);

    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith([49]);

    fireEvent.keyDown(thumb, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith([0]);

    fireEvent.keyDown(thumb, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith([100]);
  });

  it("недоступен в состоянии disabled", () => {
    const onChange = vi.fn();
    render(() => <SliderExample onChange={onChange} disabled />);

    const thumb = screen.getByRole("slider", { name: "Громкость" });
    expect(thumb).toHaveAttribute("data-disabled");

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("рисует два бегунка для диапазона", () => {
    render(() => (
      <Slider defaultValue={[20, 80]} minValue={0} maxValue={100}>
        <SliderLabel>Цена</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
          <SliderThumb index={1} />
        </SliderTrack>
      </Slider>
    ));

    expect(screen.getAllByRole("slider")).toHaveLength(2);
  });

  it("позволяет переопределить классы и пробрасывает атрибуты", () => {
    render(() => (
      <Slider defaultValue={[10]} class="custom-class" data-testid="slider" aria-label="Уровень" />
    ));

    const slider = screen.getByTestId("slider");
    expect(slider.className).toContain("custom-class");
    expect(slider).toHaveAttribute("data-slot", "slider");
  });
});
