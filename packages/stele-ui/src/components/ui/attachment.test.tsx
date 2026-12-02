import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Attachment, AttachmentMedia } from "./attachment";

describe("Attachment", () => {
  it("рендерит имя файла, размер и тип", () => {
    render(() => (
      <Attachment name="report.pdf" type="application/pdf" size={1468006} />
    ));

    const attachment = screen.getByText("report.pdf").closest("[data-slot=attachment]");
    expect(attachment).toHaveAttribute("data-state", "done");
    expect(screen.getByText("1,4 МБ · PDF")).toHaveAttribute("data-slot", "attachment-meta");
  });

  it("показывает прогресс загрузки и включает aria-busy", () => {
    render(() => (
      <Attachment name="video.mp4" type="video/mp4" size={2048} state="uploading" progress={42} />
    ));

    const attachment = screen.getByText("video.mp4").closest("[data-slot=attachment]");
    expect(attachment).toHaveAttribute("aria-busy", "true");

    const progress = screen.getByRole("progressbar", { name: "Загрузка файла video.mp4" });
    expect(progress).toHaveAttribute("aria-valuenow", "42");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
  });

  it("без значения прогресса полоса неопределённая и не выводит 0 %", () => {
    render(() => <Attachment name="archive.zip" state="uploading" />);
    const progress = screen.getByRole("progressbar", { name: "Загрузка файла archive.zip" });
    expect(progress).toHaveAttribute("data-slot", "attachment-progress");
    expect(progress).not.toHaveAttribute("aria-valuenow");
    expect(screen.queryByText("0 %")).not.toBeInTheDocument();
  });

  it("в состоянии ошибки показывает слово «Ошибка», а не только цвет", () => {
    render(() => <Attachment name="broken.png" type="image/png" state="error" />);
    expect(screen.getByText("Ошибка")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("удаляет вложение кнопкой с доступным именем", () => {
    const onRemove = vi.fn();
    render(() => <Attachment name="report.pdf" onRemove={onRemove} />);

    const remove = screen.getByRole("button", { name: "Удалить report.pdf" });
    expect(remove).toHaveAttribute("data-slot", "attachment-remove");
    remove.click();
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("показывает превью изображения", () => {
    render(() => (
      <Attachment name="photo.png" type="image/png" size={1024} src="/photo.png" />
    ));
    expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute("src", "/photo.png");
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    render(() => (
      <AttachmentMedia type="image/png" class="custom-class" data-testid="media" aria-label="PNG" />
    ));
    const media = screen.getByTestId("media");
    expect(media.className).toContain("custom-class");
    expect(media).toHaveAttribute("aria-label", "PNG");
    expect(media).toHaveAttribute("data-slot", "attachment-media");
  });
});
