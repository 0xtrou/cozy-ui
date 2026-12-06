var e=`import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Rice paddy · level 2</CardTitle>
        <CardDescription>The ears are filling out. Ready to harvest in 12 minutes.</CardDescription>
        <CardAction><Badge variant="success">Growing</Badge></CardAction>
      </CardHeader>
      <CardContent>
        <Progress value={64} tone="success" aria-label="Growth" />
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm">Fertilise</Button>
        <Button size="sm">Upgrade</Button>
      </CardFooter>
    </Card>
  );
}
`;export{e as default};