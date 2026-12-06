var e=`import { useState } from "react";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";

export default function PaginationDemo() {
  const [page, setPage] = useState(2);
  const go = (p: number) => (e: React.MouseEvent) => { e.preventDefault(); setPage(Math.min(10, Math.max(1, p))); };
  const shown = [page - 1, page, page + 1].filter((p) => p >= 1 && p <= 10);
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href="#" onClick={go(page - 1)} aria-disabled={page === 1} /></PaginationItem>
        {shown[0] > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        {shown.map((p) => (
          <PaginationItem key={p}><PaginationLink href="#" isActive={p === page} onClick={go(p)}>{p}</PaginationLink></PaginationItem>
        ))}
        {shown[shown.length - 1] < 10 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        <PaginationItem><PaginationNext href="#" onClick={go(page + 1)} aria-disabled={page === 10} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
`;export{e as default};