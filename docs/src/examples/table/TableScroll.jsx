import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "narasphere-ui";

const rows = Array.from({ length: 30 }, (_, i) => ({
  id: 1001 + i,
  name: `Customer ${i + 1}`,
  city: ["Jakarta", "Bandung", "Surabaya", "Medan"][i % 4],
  note: "A longer note that makes the table wider than its box on a phone",
}));

// className lands on the box: a height on it makes the rows scroll while the
// header stays. A table wider than the box scrolls sideways inside it.
export default function TableScroll() {
  return (
    <Table className="max-h-64 max-w-xl" aria-label="Customers">
      <TableHead>
        <TableRow>
          <TableHeader>ID</TableHeader>
          <TableHeader>Name</TableHeader>
          <TableHeader>City</TableHeader>
          <TableHeader>Note</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell>{r.id}</TableCell>
            <TableCell>{r.name}</TableCell>
            <TableCell>{r.city}</TableCell>
            <TableCell className="whitespace-nowrap">{r.note}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
