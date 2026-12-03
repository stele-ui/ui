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
  { name: "SolidJS", category: "Фреймворк", votes: "1 204", license: "MIT", status: "Активен" },
  { name: "Tailwind CSS", category: "Стили", votes: "860", license: "MIT", status: "Активен" },
  { name: "Kobalte", category: "UI-примитивы", votes: "742", license: "MIT", status: "На проверке" },
];

export default function TableDemo() {
  return (
    <div class="grid min-w-0 grid-cols-1 gap-6">
      <section>
        <h3 class="mb-2 text-sm font-semibold">Простая таблица</h3>
        <Table>
          <TableCaption>Голоса за библиотеки за март 2026 года</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" class="top-0">Библиотека</TableHead>
              <TableHead scope="col" class="top-0 text-right">Голоса</TableHead>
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
              <TableCell>Итого</TableCell>
              <TableCell class="mono text-right">2 806</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </section>

      <section>
        <h3 class="mb-2 text-sm font-semibold">Минимальная таблица</h3>
        <Table class="[&_[data-slot=table-head]]:static [&_[data-slot=table-head]]:border-t-0 [&_[data-slot=table-head]]:bg-transparent [&_[data-slot=table-row]]:h-control-sm [&_[data-slot=table-cell]]:h-control-sm">
          <TableHeader>
            <TableRow>
              <TableHead scope="col" class="h-control-sm">Библиотека</TableHead>
              <TableHead scope="col" class="h-control-sm">Лицензия</TableHead>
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
        <h3 class="mb-2 text-sm font-semibold">Адаптивная таблица</h3>
        <div
          role="region"
          aria-label="Подробности о библиотеках"
          tabIndex={0}
          class="max-w-full overflow-x-auto"
        >
          <Table class="min-w-xl">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" class="top-0">Библиотека</TableHead>
                <TableHead scope="col" class="top-0">Категория</TableHead>
                <TableHead scope="col" class="top-0 text-right">Голоса</TableHead>
                <TableHead scope="col" class="top-0">Лицензия</TableHead>
                <TableHead scope="col" class="top-0">Статус</TableHead>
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
