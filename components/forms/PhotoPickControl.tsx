"use client";

export default function PhotoPickControl({
  id,
  accept,
  multiple = true,
  disabled = false,
  label,
  onChange,
}: {
  id?: string;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const buttonLabel = label || (multiple ? "Choose photographs" : "Choose photograph");

  return (
    <label
      className={`btn btn-dark relative inline-flex cursor-pointer overflow-hidden ${
        disabled ? "pointer-events-none is-busy opacity-60" : ""
      }`}
    >
      {disabled ? <span className="admin-btn-spinner" aria-hidden /> : null}
      <span>{buttonLabel}</span>
      <input
        id={id}
        className="absolute inset-0 cursor-pointer opacity-0"
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={buttonLabel}
        onChange={onChange}
      />
    </label>
  );
}
