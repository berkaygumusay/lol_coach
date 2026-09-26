import type { DesignPageModel } from "@/src/components/designs/types";
import { WorkbenchDesign } from "@/src/components/designs/WorkbenchDesign";
import { PersonalPanelDesign } from "@/src/components/designs/PersonalPanelDesign";
import { RiftHybridDesign } from "@/src/components/designs/RiftHybridDesign";

export function DesignRenderer({ model }: { model: DesignPageModel }) {
  switch (model.chrome.design) {
    case "linear":
      return <WorkbenchDesign model={model} />;
    case "revolut":
      return <PersonalPanelDesign model={model} />;
    case "hybrid":
      return <RiftHybridDesign model={model} />;
  }
}
