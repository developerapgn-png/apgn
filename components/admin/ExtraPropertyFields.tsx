"use client";

import { useState } from "react";
import type { ExtraField } from "@/lib/property-info";

export default function ExtraPropertyFields({ defaultValue }: { defaultValue: ExtraField[] }) {
  const [rows, setRows] = useState<ExtraField[]>(
    defaultValue.length ? defaultValue : [{ label: "", value: "" }],
  );

  return (
    <div className="grid gap-3">
      <input type="hidden" name="extra_fields" value={JSON.stringify(rows.filter((row) => row.label.trim() && row.value.trim()))} />
      {rows.map((row, index) => (
        <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <input
            className="field"
            placeholder="Label, for example Corner plot"
            value={row.label}
            onChange={(event) =>
              setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)))
            }
          />
          <input
            className="field"
            placeholder="Detail"
            value={row.value}
            onChange={(event) =>
              setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, value: event.target.value } : item)))
            }
          />
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setRows((current) => current.filter((_, itemIndex) => itemIndex !== index))}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-outline w-fit" onClick={() => setRows((current) => [...current, { label: "", value: "" }])}>
        Add another detail
      </button>
    </div>
  );
}
