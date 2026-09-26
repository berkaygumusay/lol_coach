import { DESIGN_VARIANTS, type DesignVariant } from "@/src/presentation/design";

const LABELS: Record<DesignVariant, string> = {
  linear: "Çalışma Alanı",
  revolut: "Kişisel Panel",
  hybrid: "Rift Hibrit",
};

export function DesignSwitcher({ value, onChange }: { value: DesignVariant; onChange: (next: DesignVariant) => void }) {
  return (
    <fieldset className="design-switcher">
      <legend>Görünüm</legend>
      <div className="design-switcher-options">
        {DESIGN_VARIANTS.map((design) => (
          <label className={`design-switcher-option${value === design ? " design-switcher-option-active" : ""}`} key={design}>
            <input
              type="radio"
              name="design-variant"
              value={design}
              checked={value === design}
              onChange={() => onChange(design)}
            />
            <span>{LABELS[design]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
