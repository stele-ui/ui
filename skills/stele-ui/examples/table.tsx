/**
 * Steel UI is an example: Table.
 *
 * Primitives `Table*` - only markings and style: 44px cap on `bg-surface`,
 * Page 56px, hairline dividers, no zebras
 * Take it from `data-table` (clicking over) `@tanstack/solid-table`).
 *
 * The following is an example, replace it with your own.
 */

import { For } from "solid-js";
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@stele-ui/ui";

type Status = "queued" | "running" | "done" | "failed";

type Task = {
  id: string;
  title: string;
  owner: string;
  status: Status;
};

const tasks: Task[] = [
  { id: "STL-104", title: "Collect design-togens", owner: "anna", status: "done" },
  { id: "STL-105", title: "Check the contrast in the dark topic", owner: "ivan", status: "running" },
  { id: "STL-106", title: "Describe the API tables", owner: "petr", status: "queued" },
  { id: "STL-107", title: "Collect gh-pages", owner: "anna", status: "failed" },
];

const statusVariant: Record<Status, "success" | "warning" | "secondary" | "destructive"> = {
  done: "success",
  running: "warning",
  queued: "secondary",
  failed: "destructive",
};

const statusLabel: Record<Status, string> = {
  done: "Done",
  running: "Operational",
  queued: "In line",
  failed: "Error",
};

export function TasksTable() {
  return (
    <Table>
      <TableCaption>Team task list, demonstration data.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Objective</TableHead>
          <TableHead>The perpetrator</TableHead>
          <TableHead>Status</TableHead>
          <TableHead class="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <For each={tasks}>
          {(task) => (
            <TableRow>
              <TableCell>
                <span class="mono text-muted-foreground">{task.id}</span>
                <span class="ml-2">{task.title}</span>
              </TableCell>
              <TableCell class="mono">{task.owner}</TableCell>
              <TableCell>
                <Badge variant={statusVariant[task.status]}>{statusLabel[task.status]}</Badge>
              </TableCell>
              <TableCell class="text-right">
                <Button variant="ghost" size="sm">
                  Open
                </Button>
              </TableCell>
            </TableRow>
          )}
        </For>
      </TableBody>
    </Table>
  );
}
