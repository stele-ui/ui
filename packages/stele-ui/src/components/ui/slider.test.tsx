import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Slider,
  SliderDescription,
  SliderErrorMessage,
  SliderFill,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
} from "./slider";
import { Field } from "./field";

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

  it("растягивает заливку по толщине жёлоба", () => {
    render(() => <SliderExample />);

    // Kobalte задаёт инлайновым стилем только края заливки. Без `h-full`
    // высота берётся из содержимого, то есть ноль, и заливки не видно.
    const fill = document.querySelector("[data-slot=slider-fill]");
    expect(fill?.className).toContain("data-[orientation=horizontal]:h-full");
  });

  it("не обрезает бегунок жёлобом", () => {
    render(() => <SliderExample />);

    // Бегунок позиционируется абсолютно от жёлоба, значит живёт внутри него:
    // `overflow-hidden` на жёлобе срезал бы его до толщины линии.
    const track = document.querySelector("[data-slot=slider-track]");
    expect(track?.className).not.toContain("overflow-hidden");
    expect(track?.className).toContain("relative");
  });

  it("выравнивает бегунок по толщине жёлоба в обеих раскладках", () => {
    render(() => <SliderExample />);

    const thumb = screen.getByRole("slider", { name: "Громкость" });
    expect(thumb.className).toContain("data-[orientation=horizontal]:top-1/2");
    expect(thumb.className).toContain("data-[orientation=vertical]:left-1/2");
  });

  it("приглушает выключенный ползунок на корне", () => {
    render(() => (
      <Slider defaultValue={[70]} disabled data-testid="slider">
        <SliderLabel>Громкость</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
      </Slider>
    ));

    // Признак выключенного состояния Kobalte ставит атрибутом `data-disabled`,
    // а не `disabled`, поэтому `disabled:opacity-50` на бегунке не срабатывает.
    const slider = screen.getByTestId("slider");
    expect(slider).toHaveAttribute("data-disabled");
    expect(slider.className).toContain("data-[disabled]:opacity-50");
  });

  it("позволяет переопределить классы и пробрасывает атрибуты", () => {
    render(() => (
      <Slider defaultValue={[10]} class="custom-class" data-testid="slider" aria-label="Уровень" />
    ));

    const slider = screen.getByTestId("slider");
    expect(slider.className).toContain("custom-class");
    expect(slider).toHaveAttribute("data-slot", "slider");
  });

  it("выставляет data-invalid и рендерит SliderErrorMessage при invalid или внутри Field invalid", () => {
    const { unmount } = render(() => (
      <Slider defaultValue={[10]} invalid data-testid="slider">
        <SliderLabel>Лимит</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderErrorMessage>Превышен допустимый порог</SliderErrorMessage>
      </Slider>
    ));

    expect(screen.getByTestId("slider")).toHaveAttribute("data-invalid");
    expect(screen.getByRole("slider", { name: "Лимит" })).toHaveAttribute("data-invalid");
    expect(screen.getByText("Превышен допустимый порог")).toHaveAttribute(
      "data-slot",
      "slider-error",
    );
    unmount();

    render(() => (
      <Field invalid>
        <Slider defaultValue={[20]} data-testid="field-slider">
          <SliderLabel>Квота</SliderLabel>
          <SliderTrack>
            <SliderFill />
            <SliderThumb index={0} />
          </SliderTrack>
          <SliderErrorMessage>Ошибка квоты</SliderErrorMessage>
        </Slider>
      </Field>
    ));

    expect(screen.getByTestId("field-slider")).toHaveAttribute("data-invalid");
    expect(screen.getByText("Ошибка квоты")).toHaveAttribute("data-slot", "slider-error");
  });
});
