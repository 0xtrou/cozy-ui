var e=`import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Barn } from "@/docs/art";

export default function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar size="sm"><AvatarFallback>M</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>Ox</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>Cat</AvatarFallback></Avatar>
      <Avatar size="lg"><Barn className="size-full p-2" role="img" aria-label="Barn" /></Avatar>
    </div>
  );
}
`;export{e as default};