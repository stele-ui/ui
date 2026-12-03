import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from "@stele-ui/ui";

export default function DialogDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Dialog>
        <DialogTrigger>Standard</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Project</DialogTitle>
            <DialogDescription>
              The name appears on the list of projects, in links, and in the history of the commites.
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-1.5">
            <label class="label-mono" for="dialog-project-name">
              Project name
            </label>
            <Input id="dialog-project-name" value="stele-ui" />
          </div>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <DialogClose variant="primary">Save</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger>Average</DialogTrigger>
        <DialogContent size="medium">
          <DialogHeader>
            <DialogTitle>Invite to the project</DialogTitle>
            <DialogDescription>
              A colleague will be invited to play the role chosen.
            </DialogDescription>
          </DialogHeader>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="grid gap-1.5">
              <span class="label-mono">Mail</span>
              <Input type="email" placeholder="name@example.com" />
            </label>
            <label class="grid gap-1.5">
              <span class="label-mono">Role</span>
              <select class="h-control-md rounded-md border border-input bg-card px-3 text-sm">
                <option>Editor</option>
                <option>Observer</option>
              </select>
            </label>
          </div>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <DialogClose variant="primary">Invite</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger>Broad</DialogTrigger>
        <DialogContent size="wide">
          <DialogHeader>
            <DialogTitle>Compare the version of the report</DialogTitle>
            <DialogDescription>Changes in two versions per week.</DialogDescription>
          </DialogHeader>
          <div class="grid gap-3 sm:grid-cols-2">
            <section class="grid gap-2 rounded-md border border-border bg-card p-4">
              <h3 class="font-bold">Previous version</h3>
              <p class="text-muted-foreground">12 completed tasks</p>
            </section>
            <section class="grid gap-2 rounded-md border border-border bg-card p-4">
              <h3 class="font-bold">Current version</h3>
              <p class="text-muted-foreground">18 completed tasks</p>
            </section>
          </div>
          <DialogFooter>
            <DialogClose>Close Comparison</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
