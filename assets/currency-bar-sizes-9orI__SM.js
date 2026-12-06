var e=`import { CurrencyBar } from "@/components/ui/currency-bar";
import { CURRENCIES } from "./economy-data";

const WALLET = { coin: 1_250_000, gem: 4_820, energy: 60 };

export default function Sizes() {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <CurrencyBar currencies={CURRENCIES} size="sm" caps={{ energy: 60 }} wallet={WALLET} />
      <CurrencyBar currencies={CURRENCIES} size="md" compact wallet={WALLET} />
      <CurrencyBar currencies={CURRENCIES} size="lg" compact wallet={WALLET} show={["gem", "coin"]} />
      <CurrencyBar currencies={CURRENCIES} orientation="vertical" size="sm" wallet={WALLET} />
    </div>
  );
}
`;export{e as default};