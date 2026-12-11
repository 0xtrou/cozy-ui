var e=`import { DisplayText } from "@/components/ui/display-text";

export default function DisplayTextTones() {
  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="flex flex-wrap items-end justify-center gap-4">
        <DisplayText size="md">Surface</DisplayText>
        <DisplayText size="md" tone="reward">Reward</DisplayText>
        <DisplayText size="md" tone="primary">Primary</DisplayText>
        <DisplayText size="md" tone="success">Success</DisplayText>
        <DisplayText size="md" tone="info">Info</DisplayText>
      </div>
      <div className="flex flex-wrap items-end justify-center gap-4">
        <DisplayText size="md" tone="reward">md</DisplayText>
        <DisplayText size="lg" tone="reward">lg</DisplayText>
        <DisplayText size="xl" tone="reward">xl</DisplayText>
        <DisplayText tone="reward" style={{ fontSize: 24 }}>24 px</DisplayText>
      </div>
    </div>
  );
}
`;export{e as default};