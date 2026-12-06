var e=`import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Barn, Sprout, Tools, Tree } from "@/docs/art";

const tabs = [
  { value: "fields", label: "Fields", Icon: Sprout },
  { value: "trees", label: "Trees", Icon: Tree },
  { value: "barn", label: "Barn", Icon: Barn },
  { value: "tools", label: "Tools", Icon: Tools },
];

export default function TabsWithIcons() {
  return (
    <Tabs defaultValue="fields" className="w-full max-w-lg">
      <TabsList>
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value}><t.Icon />{t.label}</TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="text-text-muted">{t.label}: 4 buildings available.</TabsContent>
      ))}
    </Tabs>
  );
}
`;export{e as default};