import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFoot,
  TableHead,
  TableHeader,
  TableRow,
} from "narasphere-ui";

const items = [
  { name: "Standing desk", qty: 2, price: 349.5 },
  { name: "Monitor arm", qty: 4, price: 89 },
  { name: "Cable tray", qty: 10, price: 12.25 },
];

const money = (n) => `$${n.toFixed(2)}`;

// The pieces are the ones of HTML, so a screen reader reads a real table.
export default function TableBasic() {
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
  return (
    <Table className="max-w-xl" aria-label="Order lines">
      <TableCaption>Prices include tax.</TableCaption>
      <TableHead>
        <TableRow>
          <TableHeader>Item</TableHeader>
          <TableHeader align="end">Qty</TableHeader>
          <TableHeader align="end">Price</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.name}>
            <TableCell>{item.name}</TableCell>
            <TableCell align="end">{item.qty}</TableCell>
            <TableCell align="end">{money(item.price)}</TableCell>
          </TableRow>
        ))}
        <TableRow selected>
          <TableCell>Selected row</TableCell>
          <TableCell align="end">1</TableCell>
          <TableCell align="end">{money(20)}</TableCell>
        </TableRow>
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell align="end">{money(total + 20)}</TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  );
}
