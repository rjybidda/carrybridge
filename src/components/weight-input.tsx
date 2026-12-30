import { useState } from "react";
import { Input } from "@/components/ui/input";

/** Accepts kilograms or grams; `value` and `onChange` are always in kg. */
export function WeightInput({ id, value, onChange, optional = false }: {
  id: string;
  value: string;
  onChange: (kg: string) => void;
  optional?: boolean;
}) {
  const [unit, setUnit] = useState("kg");
  const grams = unit === "g";
  const shown = grams && value !== "" ? String(Math.round(Number(value) * 1000)) : value;

  return (
    <div className="flex gap-2">
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        required={!optional}
        min={grams ? 1 : 0.001}
        max={grams ? 40000 : 40}
        step={grams ? 1 : 0.001}
        placeholder={optional ? "Any" : grams ? "3600" : "3.5"}
        value={shown}
        onChange={(event) => {
          const text = event.target.value;
          onChange(grams && text !== "" ? String(Number(text) / 1000) : text);
        }}
        className="h-11 min-w-0 rounded-xl"
      />
      <select
        aria-label="Weight unit"
        value={unit}
        onChange={(event) => setUnit(event.target.value)}
        className="h-11 rounded-xl border border-input bg-background px-2 text-sm"
      >
        <option value="kg">kg</option>
        <option value="g">g</option>
      </select>
    </div>
  );
}
