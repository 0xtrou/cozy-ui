var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowUpGlyph } from "./glyphs";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="cz-table-wrap">
      <table data-slot="table" className={cn("cz-table", className)} {...props} />
    </div>
  );
}
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("cz-table__header", className)} {...props} />;
}
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("cz-table__body", className)} {...props} />;
}
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn("cz-table__footer", className)} {...props} />;
}
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn("cz-table__row", className)} {...props} />;
}
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th data-slot="table-head" className={cn("cz-table__head", className)} {...props} />;
}
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("cz-table__cell", className)} {...props} />;
}
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("cz-table__caption", className)} {...props} />;
}

/** A header button that shows and cycles sort direction. Put it inside a TableHead. */
function TableSortButton({
  direction = "none",
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & { direction?: "asc" | "desc" | "none" }) {
  return (
    <button type="button" data-dir={direction} className={cn("cz-table__sort", className)} {...props}>
      {children}
      <ArrowUpGlyph />
    </button>
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption, TableSortButton };
`;export{e as default};