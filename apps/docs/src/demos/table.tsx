import { For } from "solid-js";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@stele-ui/ui";

const LIBRARIES = [
  { name: "SolidJS", category: "Framework", votes: "1 204", license: "MIT", status: "Activated" },
  { name: "Tailwind CSS", category: "Steeles", votes: "860", license: "MIT", status: "Activated" },
  { name: "Kobalte", category: "UI Primitives", votes: "742", license: "MIT", status: "On the audit" },
];

export default function TableDemo() {
  return (
    <div class="grid min-w-0 grid-cols-1 gap-6">
      <section>
        <h3 class="mb-2 text-sm font-semibold">Simple table</h3>
        <Table>
          <TableCaption>The March 2026 round of the libraries</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" class="top-0">Library</TableHead>
              <TableHead scope="col" class="top-0 text-right">Voices</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <For each={LIBRARIES}>
              {(library) => (
                <TableRow>
                  <TableCell>{library.name}</TableCell>
                  <TableCell class="mono text-right">{library.votes}</TableCell>
                </TableRow>
              )}
            </For>
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell class="mono text-right">2 806</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </section>

      <section>
        <h3 class="mb-2 text-sm font-semibold">Minimum table</h3>
        <Table class="[&_[data-slot=table-head]]:static [&_[data-slot=table-head]]:border-t-0 [&_[data-slot=table-head]]:bg-transparent [&_[data-slot=table-row]]:h-control-sm [&_[data-slot=table-cell]]:h-control-sm">
          <TableHeader>
            <TableRow>
              <TableHead scope="col" class="h-control-sm">Library</TableHead>
              <TableHead scope="col" class="h-control-sm">Licensing</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <For each={LIBRARIES}>
              {(library) => (
                <TableRow>
                  <TableCell>{library.name}</TableCell>
                  <TableCell>{library.license}</TableCell>
                </TableRow>
              )}
            </For>
          </TableBody>
        </Table>
      </section>

      <section>
        <h3 class="mb-2 text-sm font-semibold">Adaptation table</h3>
        <div
          role="region"
          aria-label="Details of libraries"
          tabIndex={0}
          class="max-w-full overflow-x-auto"
        >
          <Table class="min-w-xl">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" class="top-0">Library</TableHead>
                <TableHead scope="col" class="top-0">Category</TableHead>
                <TableHead scope="col" class="top-0 text-right">Voices</TableHead>
                <TableHead scope="col" class="top-0">Licensing</TableHead>
                <TableHead scope="col" class="top-0">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <For each={LIBRARIES}>
                {(library) => (
                  <TableRow>
                    <TableCell>{library.name}</TableCell>
                    <TableCell>{library.category}</TableCell>
                    <TableCell class="mono text-right">{library.votes}</TableCell>
                    <TableCell>{library.license}</TableCell>
                    <TableCell>{library.status}</TableCell>
                  </TableRow>
                )}
              </For>
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
