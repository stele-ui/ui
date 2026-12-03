import { createSignal, For } from "solid-js";
import { Attachment } from "@stele-ui/ui";

/**
 * The miniatur is a demo has no net, but the advantage must be real -
 * other `object-cover` and the squared trim remains unverified.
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

      {/* Upload: A step lane and aria-busy instead of a signature in the text. */}
      <Attachment
        name="design-system.zip"
        type="application/zip"
        size={12_582_912}
        state="uploading"
        progress={64}
      />

      {/* The error is read by word and icon, not just by color of the frame. */}
      <Attachment name="broken.png" type="image/png" state="error" />

      {/* Narrow column: file name is cut off, not stretched out. */}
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
