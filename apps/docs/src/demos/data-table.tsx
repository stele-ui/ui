import { Badge, DataTable, type DataTableColumn } from "@stele-ui/ui";

type Model = {
  id: string;
  name: string;
  votes: number;
  license: string;
  status: "stable" | "beta";
};

const DATA: Model[] = [
  { id: "1", name: "stele-ui", votes: 1204, license: "MIT", status: "stable" },
  { id: "2", name: "Color Studio", votes: 860, license: "Private", status: "stable" },
  { id: "3", name: "kobalte", votes: 742, license: "MIT", status: "stable" },
  { id: "4", name: "corvu", votes: 318, license: "MIT", status: "beta" },
  { id: "5", name: "solid-table", votes: 254, license: "MIT", status: "beta" },
  { id: "6", name: "embla", votes: 198, license: "MIT", status: "stable" },
];

const COLUMNS: DataTableColumn<Model>[] = [
  { accessorKey: "name", header: "Model" },
  {
    accessorKey: "votes",
    header: "Voices",
    cell: (info) => <span class="mono">{info.getValue() as number}</span>,
  },
  { accessorKey: "license", header: "Licensing" },
  {
    accessorKey: "status",
    header: "Status",
    cell: (info) =>
      info.getValue() === "stable" ? (
        <Badge variant="success">Stable</Badge>
      ) : (
        <Badge variant="warning">Beta</Badge>
      ),
  },
];

export default function DataTableDemo() {
  return (
    // There is no website hat in the doc’s top above the table: `top-header` Inside
    // The spinning area would cover the first line, pressing the cap to the top.
    <DataTable
      class="[&_th]:top-0"
      data={DATA}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      getRowLabel={(row) => `model ${row.name}`}
      selectable
      pageSize={3}
      caption="Model aggregate: clicking, row selection and pagination"
    />
  );
}
