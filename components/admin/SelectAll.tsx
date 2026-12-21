"use client";

export default function SelectAll({ formId }: { formId: string }) {
  return (
    <input
      type="checkbox"
      aria-label="Select all"
      onChange={(event) => {
        document
          .querySelectorAll<HTMLInputElement>(`input[form="${formId}"][name="ids"]`)
          .forEach((box) => {
            box.checked = event.target.checked;
          });
      }}
    />
  );
}
