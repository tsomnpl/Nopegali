import QRCode from "qrcode";

export async function tableQrDataUrl(token: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return QRCode.toDataURL(`${base}/table/${token}`, { margin: 1, width: 240 });
}
