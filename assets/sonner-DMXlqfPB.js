var e=`import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import { InfoGlyph, RainGlyph, RiceGlyph, CloseGlyph, SpinnerGlyph } from "./glyphs";

/** shadcn Toaster: unstyled sonner wearing the cz-toast skin. Warnings use the rain glyph, never red. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      gap={10}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "cz-toast",
          success: "cz-toast--success",
          info: "cz-toast--info",
          warning: "cz-toast--warning",
          error: "cz-toast--error",
        },
      }}
      icons={{
        success: <RiceGlyph style={{ color: "var(--cz-success)" }} />,
        info: <InfoGlyph style={{ color: "var(--cz-outline)" }} />,
        warning: <RainGlyph style={{ color: "var(--cz-info)" }} />,
        error: <CloseGlyph style={{ color: "var(--cz-danger)" }} />,
        loading: <SpinnerGlyph style={{ color: "var(--cz-outline)" }} />,
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
`;export{e as default};