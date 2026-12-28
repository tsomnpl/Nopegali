const TOGO_PREFIX = "228";

function internationalDigits(phone: string | null | undefined) {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^00/, "");
  return digits.length === 8 ? TOGO_PREFIX + digits : digits;
}

export function whatsappLink(phone: string | null | undefined, text: string) {
  const digits = internationalDigits(phone);
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}
