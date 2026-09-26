import type { DesignPageModel } from "@/src/components/designs/types";
import { PersonalPanelDesign } from "@/src/components/designs/PersonalPanelDesign";

export function DesignRenderer({ model }: { model: DesignPageModel }) {
  return <PersonalPanelDesign model={model} />;
}
