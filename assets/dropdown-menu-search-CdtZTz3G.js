var e=`import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSearch,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const towns = {
  North: ["Hà Nội", "Hải Phòng", "Hạ Long", "Sa Pa", "Ninh Bình", "Lào Cai"],
  Central: ["Huế", "Đà Nẵng", "Hội An", "Quy Nhơn", "Nha Trang", "Đà Lạt"],
  South: ["Hồ Chí Minh", "Cần Thơ", "Vũng Tàu", "Phú Quốc", "Bến Tre", "Châu Đốc"],
};

export default function DropdownMenuSearchDemo() {
  const [town, setTown] = useState("Hội An");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">Market town: {town}</Button></DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        <DropdownMenuSearch placeholder="Search towns… try “da lat”" emptyText="No town by that name" />
        <DropdownMenuRadioGroup value={town} onValueChange={setTown}>
          {Object.entries(towns).map(([region, list], i) => (
            <div key={region}>
              {i > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel>{region}</DropdownMenuLabel>
              {list.map((t) => <DropdownMenuRadioItem key={t} value={t} keywords={[region]}>{t}</DropdownMenuRadioItem>)}
            </div>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`;export{e as default};