var e=`import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const rows = [
  { plot: "Plot 1", crop: "Rice", status: "Ripe", coins: 120 },
  { plot: "Plot 2", crop: "Sweet potato", status: "Growing", coins: 260 },
  { plot: "Plot 3", crop: "Luffa gourd", status: "Growing", coins: 640 },
  { plot: "Plot 4", crop: "Bananas", status: "Ripe", coins: 380 },
];

export default function TableDemo() {
  return (
    <Table>
      <TableCaption>Today’s fields.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Plot</TableHead>
          <TableHead>Crop</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="is-num">Yield</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.plot}>
            <TableCell>{r.plot}</TableCell>
            <TableCell>{r.crop}</TableCell>
            <TableCell><Badge variant={r.status === "Ripe" ? "success" : "secondary"}>{r.status}</Badge></TableCell>
            <TableCell className="is-num">{r.coins} coins</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="is-num">{rows.reduce((s, r) => s + r.coins, 0).toLocaleString("en")} coins</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
`;export{e as default};