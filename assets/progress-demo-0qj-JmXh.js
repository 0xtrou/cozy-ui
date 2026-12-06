var e=`import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = useState(18);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 12 : Math.min(100, v + 22))), 1200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="grid w-full max-w-sm gap-1">
      <span className="text-sm">Experience · {value}%</span>
      <Progress value={value} aria-label="Experience" />
    </div>
  );
}
`;export{e as default};