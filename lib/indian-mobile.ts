export function normalizeIndianMobile(value: string) {
  let digits = String(value || "").replace(/\D/g, "");

  if (digits.startsWith("0091")) digits = digits.slice(4);
  else if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);

  while (digits.startsWith("0") && digits.length > 10) digits = digits.slice(1);
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);

  return digits.slice(0, 10);
}
