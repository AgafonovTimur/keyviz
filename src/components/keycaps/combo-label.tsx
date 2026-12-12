import { keymaps } from "@/lib/keymaps";
import { useKeyStyle } from "@/stores/key_style";
import { KeyEvent } from "@/types/event";

// label of one keycap that holds a whole combination, e.g. "Ctrl + C"
export const ComboLabel = ({ keys }: { keys: KeyEvent[] }) => {
  const text = useKeyStyle((state) => state.text);
  const modifier = useKeyStyle((state) => state.modifier);
  const color = keys[keys.length - 1].isModifier() && modifier.highlight ? modifier.textColor : text.color;

  return (
    <div
      className="w-full h-full flex items-center justify-center whitespace-nowrap"
      style={{ color, lineHeight: 1.2, fontSize: text.size, textTransform: text.caps }}
    >
      {keys.map((key) => {
        const display = keymaps[key.name];
        return text.variant === "text" ? display.label : display.shortLabel ?? display.label;
      }).join(" + ")}
    </div>
  );
};
