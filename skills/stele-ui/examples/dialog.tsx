/**
 * Steel UI is an example: a validation dialog.
 *
 * Controlled state (`open` / `onOpenChange`): so dialogue can be opened
 * from any place, not just a trigger click `Button`.
 * `DialogContent` He’s the one who’s picking up the portal and substrate, and `DialogClose` Closes
 * The dialogue and the focus on the trigger.
 */

import { createSignal } from "solid-js";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@stele-ui/ui";

export function DeleteProjectDialog() {
  const [open, setOpen] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  async function confirmDelete() {
    setBusy(true);
    // There would be a request for an API, a delay just to show the state.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setBusy(false);
    setOpen(false);
  }

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Remove Project
      </Button>

      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Do you want to delete the “Stele“ project?</DialogTitle>
            <DialogDescription>
              The setup, assembly history and team access will be removed along with the project.
              Re-establish data after removal cannot be restored.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose variant="ghost" disabled={busy()}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={busy()}
              aria-busy={busy() ? "true" : undefined}
            >
              {busy() ? "Remove..." : "Remove Forever"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
