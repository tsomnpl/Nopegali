import { StaffShell } from "@/components/StaffShell";
import { saveSettingsAction } from "@/actions/admin";
import { getSettings } from "@/lib/settings";
import { requireStaffPage } from "@/lib/session";

export default async function AdminSettingsPage() {
  await requireStaffPage("/admin/parametres");
  const settings = await getSettings();
  const hours = settings.hours.days.map((d) => `${d.day}|${d.open ?? ""}|${d.close ?? ""}`).join("\n");
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Paramètres</h1>
      <form action={saveSettingsAction} className="card mt-6 grid gap-3">
        <input className="input" name="name" defaultValue={settings.name} />
        <input className="input" name="tagline" defaultValue={settings.tagline} />
        <input className="input" name="address" defaultValue={settings.address} />
        <input className="input" name="district" defaultValue={settings.district ?? ""} />
        <input className="input" name="city" defaultValue={settings.city} />
        <textarea className="textarea" name="phones" defaultValue={settings.phones.join("\n")} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="phonesVerified" defaultChecked={settings.phonesVerified} /> Téléphones confirmés
        </label>
        <input className="input" name="whatsapp" defaultValue={settings.whatsapp ?? ""} placeholder="WhatsApp" />
        <input className="input" name="instagram" defaultValue={settings.instagram ?? ""} />
        <input className="input" name="facebook" defaultValue={settings.facebook ?? ""} />
        <textarea className="textarea" name="hours" defaultValue={hours} />
        <textarea className="textarea" name="hoursNote" defaultValue={settings.hoursNote ?? ""} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="hoursVerified" defaultChecked={settings.hoursVerified} /> Horaires confirmés
        </label>
        <textarea className="textarea" name="aboutShort" defaultValue={settings.aboutShort} />
        <textarea className="textarea" name="history" defaultValue={settings.history} />
        <textarea className="textarea" name="valuesText" defaultValue={settings.valuesText} />
        <textarea className="textarea" name="philosophy" defaultValue={settings.philosophy} />
        <textarea className="textarea" name="deliveryNotes" defaultValue={settings.deliveryNotes ?? ""} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="demoMode" defaultChecked={settings.demoMode} /> Mode démonstration
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="deliveryEnabled" defaultChecked={settings.deliveryEnabled} /> Livraison activée
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="pickupEnabled" defaultChecked={settings.pickupEnabled} /> Retrait activé
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="dineInEnabled" defaultChecked={settings.dineInEnabled} /> Sur place activé
        </label>
        <button className="btn" type="submit">
          Enregistrer
        </button>
      </form>
    </StaffShell>
  );
}
