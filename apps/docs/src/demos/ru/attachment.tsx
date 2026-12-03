import { createSignal, For } from "solid-js";
import { Attachment } from "@stele-ui/ui";

/**
 * Миниатюра-заглушка: у демо нет сети, но превью должно быть настоящим —
 * иначе `object-cover` и обрезка квадратом остаются непроверенными.
 */
const THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='120'%3E%3Crect width='160' height='120' fill='%23d4d4d8'/%3E%3Crect x='16' y='16' width='72' height='48' fill='%23a1a1aa'/%3E%3Crect x='16' y='76' width='128' height='8' fill='%23a1a1aa'/%3E%3Crect x='16' y='92' width='96' height='8' fill='%23a1a1aa'/%3E%3C/svg%3E";

export default function AttachmentDemo() {
  const [files, setFiles] = createSignal([
    { name: "interface.png", type: "image/png", size: 248_320, src: THUMBNAIL },
    { name: "brief.pdf", type: "application/pdf", size: 1_468_006 },
    { name: "interview.mp3", type: "audio/mpeg", size: 5_242_880 },
  ]);

  const remove = (name: string) => setFiles((list) => list.filter((file) => file.name !== name));

  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      <For each={files()}>
        {(file) => <Attachment {...file} onRemove={() => remove(file.name)} />}
      </For>

      {/* Идёт загрузка: полоса прогресса и aria-busy вместо подписи в тексте. */}
      <Attachment
        name="design-system.zip"
        type="application/zip"
        size={12_582_912}
        state="uploading"
        progress={64}
      />

      {/* Ошибка читается словом и иконкой, а не только цветом рамки. */}
      <Attachment name="broken.png" type="image/png" state="error" />

      {/* Узкая колонка: имя файла обрезается, а не растягивает карточку. */}
      <div class="flex w-56 flex-col gap-2">
        <Attachment
          name="architecture-decision-record-2026-11-final-revision.pdf"
          type="application/pdf"
          size={4_823_040}
          onRemove={() => undefined}
        />
      </div>
    </div>
  );
}
