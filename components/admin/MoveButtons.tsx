import { IconButton } from "@/components/ui";
import { ChevronDown, ChevronUp } from "@/components/ui/icons";

/** Up and down buttons for a list whose order the staff set by hand. */
export function MoveButtons({
  name,
  first,
  last,
  disabled = false,
  onMove,
}: {
  name: string;
  first: boolean;
  last: boolean;
  disabled?: boolean;
  onMove: (delta: -1 | 1) => void;
}) {
  return (
    <>
      <IconButton size="sm" label={`Move ${name} up`} icon={<ChevronUp />} disabled={disabled || first} onClick={() => onMove(-1)} />
      <IconButton size="sm" label={`Move ${name} down`} icon={<ChevronDown />} disabled={disabled || last} onClick={() => onMove(1)} />
    </>
  );
}
