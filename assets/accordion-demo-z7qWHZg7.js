var e=`import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="grow" className="w-full max-w-md">
      <AccordionItem value="grow">
        <AccordionTrigger>How do crops grow while I’m away?</AccordionTrigger>
        <AccordionContent>They keep growing in real time. Ripe crops wait for you; nothing is lost.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="visit">
        <AccordionTrigger>Can friends visit my village?</AccordionTrigger>
        <AccordionContent>Yes. They can walk around, water a plot for you and leave a gift at the gate.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="rain">
        <AccordionTrigger>What happens when it rains?</AccordionTrigger>
        <AccordionContent>Bring drying rice inside. Fields love it: rain waters every plot at once.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
`;export{e as default};