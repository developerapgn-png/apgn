function lastTenDigits(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

export function displayPhones(phones: string[]) {
  const primary = phones.find((phone) => lastTenDigits(phone) === "9911896000");
  const fourth = phones.find((phone) => lastTenDigits(phone) === "8860586000");
  const middle = phones.filter((phone) => phone !== primary && phone !== fourth);
  const ordered = [...(primary ? [primary] : []), ...middle];

  if (fourth) {
    if (ordered.length >= 3) ordered.splice(3, 0, fourth);
    else ordered.push(fourth);
  }

  return ordered;
}
