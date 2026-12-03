import { FolderOpen, Inbox, Search } from "lucide-solid";
import { Button, Empty } from "@stele-ui/ui";

export default function EmptyDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-4">
      {/* Complete set of slots: icon, title, description, action. */}
      <Empty
        icon={<Inbox />}
        title="No application yet"
        description="Send the first application -- it will appear here with status and history."
        action={
          <>
            <Button variant="primary">Create Application</Button>
            <Button variant="ghost">Import from CSV</Button>
          </>
        }
      />

      {/* The default text is meaningful: the state explains itself without props. */}
      <Empty size="sm" />

      {/* The search result comes in on request after the drawing, so
          The block declares itself a screenr through `announce`. */}
      <Empty
        size="sm"
        announce
        icon={<Search />}
        title="Nothing found"
        description="Try to change the request or remove the filter by date."
        action={<Button size="sm">Disable Filters</Button>}
      />

      <Empty
        size="sm"
        icon={<FolderOpen />}
        title="Folder empty"
        description="Move the files here or choose them manually."
        action={<Button size="sm" variant="outline">Select Files</Button>}
      />
    </div>
  );
}
