import { Info, TriangleAlert } from "lucide-solid";
import { Callout, CalloutDescription, CalloutIcon, CalloutTitle } from "@stele-ui/ui";

export default function CalloutDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-4">
      <p class="m-0 text-sm text-muted-foreground">
        Limite is considered active: archives and drafts do not enter it.
        So the counter in the hat may differ from the total number of lines in the table.
      </p>

      <Callout>
        <CalloutTitle>As considered limit</CalloutTitle>
        <CalloutDescription>
          Only active tasks over the past 30 days are considered
          If you were to be excluded, the meter would have grown indefinitely.
        </CalloutDescription>
      </Callout>

      <Callout variant="warning">
        <CalloutIcon>
          <TriangleAlert />
        </CalloutIcon>
        <CalloutTitle>Icon Box</CalloutTitle>
        <CalloutDescription>
          Iconcinct is not necessary here: default cut without or without it
          Interrupt the text flow.
        </CalloutDescription>
      </Callout>

      <Callout variant="success">
        <CalloutIcon>
          <Info />
        </CalloutIcon>
        <CalloutTitle>Export ready</CalloutTitle>
        <CalloutDescription>The file will appear in the download section within a minute.</CalloutDescription>
      </Callout>

      {/* Narrow column: the box remains a tight block — the title and text
          it’s a grid, not a indent from the page printing. */}
      <div class="grid w-full max-w-sm grid-cols-1 gap-4 sm:grid-cols-2">
        <Callout variant="destructive">
          <CalloutTitle>Disposal irreversible</CalloutTitle>
          <CalloutDescription>With the task, investment and the history of corrections will go away.</CalloutDescription>
        </Callout>

        <Callout>
          <CalloutIcon>
            <Info />
          </CalloutIcon>
          <CalloutTitle>Narrow column</CalloutTitle>
          <CalloutDescription>The title and explanation go close, without breaking the half-line.</CalloutDescription>
        </Callout>
      </div>
    </div>
  );
}
