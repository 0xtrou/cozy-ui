var e=`import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { CURRENCIES, START_WALLET } from "./economy-data";

export default function Demo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const add = (id: string, n: number) => setWallet((w) => ({ ...w, [id]: Math.max(0, w[id] + n) }));

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <CurrencyBar
        wallet={wallet}
        currencies={CURRENCIES}
        caps={{ energy: 60 }}
        onAdd={(id) => toast(\`Open the \${CURRENCIES[id].label} shop\`)}
        addable={["coin", "gem"]}
        highlight={highlight}
        onHighlightEnd={() => setHighlight(null)}
      />
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="reward" size="sm" onClick={() => add("coin", 120)}>Earn 120 coins</Button>
        <Button variant="outline" size="sm" onClick={() => add("coin", -60)}>Spend 60 coins</Button>
        <Button variant="secondary" size="sm" onClick={() => add("gem", 5)}>Find 5 gems</Button>
        <Button variant="outline" size="sm" onClick={() => add("energy", -10)}>Use 10 energy</Button>
        <Button variant="destructive" size="sm" onClick={() => { setHighlight("coin"); toast("Not enough coins"); }}>Buy something too expensive</Button>
      </div>
    </div>
  );
}
`;export{e as default};