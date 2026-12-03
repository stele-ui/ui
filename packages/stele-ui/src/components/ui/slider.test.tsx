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
      <SliderLabel>Volume</SliderLabel>
      <SliderValueLabel />
      <SliderTrack>
        <SliderFill />
        <SliderThumb index={0} />
      </SliderTrack>
      <SliderDescription>Impact on the sound of notifications</SliderDescription>
    </Slider>
  );
}

describe("Slider", () => {
  it("Resends the slider with an accessible name and current value", () => {
    render(() => <SliderExample />);

    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("data-slot", "slider-thumb");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("50")).toHaveAttribute("data-slot", "slider-value");
    expect(screen.getByText("Impact on the sound of notifications")).toHaveAttribute(
      "data-slot",
      "slider-description",
    );
  });

  it("changes the value of keyboard arrows", () => {
    const onChange = vi.fn();
    render(() => <SliderExample onChange={onChange} />);

    const thumb = screen.getByRole("slider", { name: "Volume" });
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

  it("not available in disabled state", () => {
    const onChange = vi.fn();
    render(() => <SliderExample onChange={onChange} disabled />);

    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("data-disabled");

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Draws two runners for range", () => {
    render(() => (
      <Slider defaultValue={[20, 80]} minValue={0} maxValue={100}>
        <SliderLabel>Price</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
          <SliderThumb index={1} />
        </SliderTrack>
      </Slider>
    ));

    expect(screen.getAllByRole("slider")).toHaveLength(2);
  });

  it("stretching the fill over the thickness of the oxen", () => {
    render(() => <SliderExample />);

    // Kobalte only gives an online style to the filler edges `h-full`
    // The height is taken from the contents, i.e. zero, and the fill is not visible.
    const fill = document.querySelector("[data-slot=slider-fill]");
    expect(fill?.className).toContain("data-[orientation=horizontal]:h-full");
  });

  it("Doesn’t cut a jelly racing", () => {
    render(() => <SliderExample />);

    // The runner is positioned completely from the jolt, so it lives inside:
    // `overflow-hidden` On a yellow one, I would cut it to the thickness of the line.
    const track = document.querySelector("[data-slot=slider-track]");
    expect(track?.className).not.toContain("overflow-hidden");
    expect(track?.className).toContain("relative");
  });

  it("Equalizes the wolves in both lines", () => {
    render(() => <SliderExample />);

    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb.className).toContain("data-[orientation=horizontal]:top-1/2");
    expect(thumb.className).toContain("data-[orientation=vertical]:left-1/2");
  });

  it("muffled the shut-down slider to the root", () => {
    render(() => (
      <Slider defaultValue={[70]} disabled data-testid="slider">
        <SliderLabel>Volume</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
      </Slider>
    ));

    // The sign of the Kobalte state is an attribute `data-disabled`,
    // Not `disabled`, so `disabled:opacity-50` It doesn’t work on a runner.
    const slider = screen.getByTestId("slider");
    expect(slider).toHaveAttribute("data-disabled");
    expect(slider.className).toContain("data-disabled:opacity-50");
  });

  it("allows you to re-identify classes and throws attributes", () => {
    render(() => (
      <Slider defaultValue={[10]} class="custom-class" data-testid="slider" aria-label="Level" />
    ));

    const slider = screen.getByTestId("slider");
    expect(slider.className).toContain("custom-class");
    expect(slider).toHaveAttribute("data-slot", "slider");
  });

  it("Shows data-invalid and rendezvous SliderErrorMessage either in-valid or inside Field invalid", () => {
    const { unmount } = render(() => (
      <Slider defaultValue={[10]} invalid data-testid="slider">
        <SliderLabel>Limite</SliderLabel>
        <SliderTrack>
          <SliderFill />
          <SliderThumb index={0} />
        </SliderTrack>
        <SliderErrorMessage>Overdue</SliderErrorMessage>
      </Slider>
    ));

    expect(screen.getByTestId("slider")).toHaveAttribute("data-invalid");
    expect(screen.getByRole("slider", { name: "Limite" })).toHaveAttribute("data-invalid");
    expect(screen.getByText("Overdue")).toHaveAttribute(
      "data-slot",
      "slider-error",
    );
    unmount();

    render(() => (
      <Field invalid>
        <Slider defaultValue={[20]} data-testid="field-slider">
          <SliderLabel>Quota</SliderLabel>
          <SliderTrack>
            <SliderFill />
            <SliderThumb index={0} />
          </SliderTrack>
          <SliderErrorMessage>A quota error</SliderErrorMessage>
        </Slider>
      </Field>
    ));

    expect(screen.getByTestId("field-slider")).toHaveAttribute("data-invalid");
    expect(screen.getByText("A quota error")).toHaveAttribute("data-slot", "slider-error");
  });
});
