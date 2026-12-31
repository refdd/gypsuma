"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { mutate } from "swr";
import type { z } from "zod";
import { SETTINGS_KEY } from "@/hooks/use-settings";
import { apiSend } from "@/lib/api-client";
import { settingsBodySchema, type SettingsBody } from "@/lib/api-schemas";
import type { StoreSettings } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[20px] border border-line bg-paper p-6">
      <h2 className="font-display text-[22px] font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-[13.5px] text-stone">{hint}</p>}
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </section>
  );
}

const LANG_LABELS = { en: "English", ar: "Arabic (العربية)" } as const;

/** What the inputs hold (strings may be blank) vs. what the API receives. */
type SettingsInput = z.input<typeof settingsBodySchema>;

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const showToast = useToastStore((state) => state.showToast);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsInput, unknown, SettingsBody>({
    resolver: zodResolver(settingsBodySchema),
    defaultValues: settings,
  });

  const deliveryEnabled = useWatch({ control, name: "delivery.enabled" });
  const freeEnabled = useWatch({ control, name: "delivery.freeEnabled" });
  const enabledEn = useWatch({ control, name: "languages.enabled.en" });
  const enabledAr = useWatch({ control, name: "languages.enabled.ar" });

  const onSubmit = async (values: SettingsBody) => {
    try {
      const saved = await apiSend<StoreSettings>(
        "/api/settings",
        "PUT",
        values,
      );
      await mutate(SETTINGS_KEY, saved, { revalidate: false });
      showToast("Settings saved ✓");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  const numberField = (name: "delivery.fee" | "delivery.freeThreshold") =>
    register(name, {
      setValueAs: (v) => (v === "" || v === null ? 0 : Number(v)),
    });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-7 flex flex-col gap-5"
    >
      <Section
        title="Delivery"
        hint="Switch delivery off to pause new orders — the checkout shows a notice and the API refuses orders until it is back on."
      >
        <Controller
          control={control}
          name="delivery.enabled"
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              }
              label={
                field.value
                  ? "Delivery is open — accepting orders"
                  : "Delivery is paused — checkout closed"
              }
            />
          )}
        />
        <TextField
          label="Delivery fee (EGP)"
          type="number"
          disabled={!deliveryEnabled}
          error={Boolean(errors.delivery?.fee)}
          helperText={errors.delivery?.fee?.message}
          slotProps={{ htmlInput: { min: 0, step: 1 } }}
          sx={{ maxWidth: 360 }}
          {...numberField("delivery.fee")}
        />

        <div className="mt-2 border-t border-line pt-4">
          <Controller
            control={control}
            name="delivery.freeEnabled"
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Switch
                    checked={field.value}
                    disabled={!deliveryEnabled}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                }
                label={
                  field.value
                    ? "Free delivery over a minimum order — on"
                    : "Free delivery over a minimum order — off"
                }
              />
            )}
          />
          <TextField
            label="Free delivery from (EGP)"
            type="number"
            disabled={!deliveryEnabled || !freeEnabled}
            error={Boolean(errors.delivery?.freeThreshold)}
            helperText={
              errors.delivery?.freeThreshold?.message ??
              "Orders at or above this amount (after discount) ship free."
            }
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
            sx={{ mt: 2, maxWidth: 360 }}
            {...numberField("delivery.freeThreshold")}
          />
        </div>
      </Section>

      <Section
        title="Contact"
        hint="Shown in the footer, contact page, order emails and structured data."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Phone number"
            placeholder="+20 10 12088779"
            error={Boolean(errors.contact?.phone)}
            helperText={errors.contact?.phone?.message}
            slotProps={{ htmlInput: { dir: "ltr", inputMode: "tel" } }}
            {...register("contact.phone")}
          />
          <TextField
            label="WhatsApp number (orders & chats)"
            placeholder="+20 10 12088779"
            error={Boolean(errors.contact?.whatsapp)}
            helperText={
              errors.contact?.whatsapp?.message ??
              "Receives customer chats and order confirmations. Falls back to the phone number when empty."
            }
            slotProps={{ htmlInput: { dir: "ltr", inputMode: "tel" } }}
            {...register("contact.whatsapp")}
          />
        </div>
        <TextField
          label="Email address"
          placeholder="hello@gypsuma.com"
          error={Boolean(errors.contact?.email)}
          helperText={errors.contact?.email?.message}
          slotProps={{ htmlInput: { dir: "ltr", inputMode: "email" } }}
          {...register("contact.email")}
        />
      </Section>

      <Section
        title="WhatsApp ordering"
        hint="Adds an “Order on WhatsApp” button to product pages and the cart. It opens a chat with your WhatsApp number and the full order written out. Clicks are counted on the dashboard as potential orders."
      >
        <Controller
          control={control}
          name="ordering.whatsapp"
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              }
              label={
                field.value
                  ? "Order on WhatsApp — on"
                  : "Order on WhatsApp — off"
              }
            />
          )}
        />
      </Section>

      <Section
        title="Social links"
        hint="Leave a field empty to hide that network from the site."
      >
        {(["instagram", "facebook", "tiktok"] as const).map((key) => (
          <TextField
            key={key}
            label={
              key === "tiktok" ? "TikTok" : key[0].toUpperCase() + key.slice(1)
            }
            placeholder={`https://${key}.com/gypsuma`}
            error={Boolean(errors.social?.[key])}
            helperText={errors.social?.[key]?.message}
            slotProps={{ htmlInput: { dir: "ltr", inputMode: "url" } }}
            {...register(`social.${key}`)}
          />
        ))}
      </Section>

      <Section
        title="Languages"
        hint="Disable a language to run the storefront in one language only; the switch button disappears and visitors are moved to the default."
      >
        <div className="flex flex-wrap gap-6">
          {(["en", "ar"] as const).map((lang) => (
            <Controller
              key={lang}
              control={control}
              name={`languages.enabled.${lang}`}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={`${LANG_LABELS[lang]} enabled`}
                />
              )}
            />
          ))}
        </div>
        {errors.languages?.enabled && (
          <div className="text-[13px] text-rust">
            {errors.languages.enabled.message ??
              "At least one language must stay enabled."}
          </div>
        )}
        <Controller
          control={control}
          name="languages.default"
          render={({ field }) => (
            <TextField
              select
              label="Default language for new visitors"
              value={field.value}
              onChange={field.onChange}
              error={Boolean(errors.languages?.default)}
              helperText={errors.languages?.default?.message}
              sx={{ maxWidth: 360 }}
            >
              <MenuItem value="ar" disabled={!enabledAr}>
                {LANG_LABELS.ar}
              </MenuItem>
              <MenuItem value="en" disabled={!enabledEn}>
                {LANG_LABELS.en}
              </MenuItem>
            </TextField>
          )}
        />
      </Section>

      <div className="flex items-center justify-end gap-3">
        {isDirty && (
          <span className="text-[13px] text-stone">Unsaved changes</span>
        )}
        <Button
          type="submit"
          variant="contained"
          disableElevation
          disabled={isSubmitting}
          sx={{ px: 3.5, py: 1.4 }}
        >
          {isSubmitting ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
