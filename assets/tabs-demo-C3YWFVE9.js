var e=`import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TabsDemo() {
  return (
    <Tabs defaultValue="fields" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="fields">Fields</TabsTrigger>
        <TabsTrigger value="orchard">Orchard</TabsTrigger>
        <TabsTrigger value="barn">Barn</TabsTrigger>
        <TabsTrigger value="tools">Tools</TabsTrigger>
      </TabsList>
      <TabsContent value="fields">Rice and vegetable plots: plant, wait, harvest.</TabsContent>
      <TabsContent value="orchard">Banana grove and luffa trellis.</TabsContent>
      <TabsContent value="barn">Chicken coop and fish pond.</TabsContent>
      <TabsContent value="tools">Pedal thresher and rice mill.</TabsContent>
    </Tabs>
  );
}
`;export{e as default};