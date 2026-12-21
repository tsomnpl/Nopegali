import { prisma } from "./db";
import { parseJson } from "./format";

export type HoursDay = { day: string; open: string | null; close: string | null };
export type PaymentFlags = {
  payAtRestaurant: boolean;
  cashOnDelivery: boolean;
  tmoney: boolean;
  flooz: boolean;
  card: boolean;
  note?: string;
};

export async function getSettings() {
  const settings = await prisma.restaurantSettings.findUnique({
    where: { id: "default" },
  });
  if (!settings) {
    throw new Error("Paramètres restaurant introuvables. Lancez le seed.");
  }
  return {
    ...settings,
    phones: parseJson<string[]>(settings.phonesJson, []),
    hours: parseJson<{ note?: string; days: HoursDay[] }>(settings.hoursJson, {
      days: [],
    }),
    payments: parseJson<PaymentFlags>(settings.paymentsJson, {
      payAtRestaurant: true,
      cashOnDelivery: false,
      tmoney: false,
      flooz: false,
      card: false,
    }),
  };
}
