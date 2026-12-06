var e=`import { Gallery } from "@/components/ui/gallery";
import { COLLECTION } from "./game-data";

export default function GalleryDemo() {
  return (
    <Gallery
      className="w-full"
      title="Collection"
      entries={COLLECTION}
      groups={[{ id: "crops", label: "Crops" }, { id: "fish", label: "Fish" }, { id: "decor", label: "Decor" }, { id: "treasure", label: "Treasure" }]}
      search
      cardSize={120}
      artScale={0.7}
    />
  );
}
`;export{e as default};