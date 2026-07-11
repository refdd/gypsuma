"use client";

import { useFormContext } from "react-hook-form";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDictionary } from "@/hooks/use-dictionary";
import type { OrderLocation } from "@/lib/types";
import type { CheckoutFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { LocationPicker } from "./location-picker";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-line bg-paper p-7.5">
      <div className="mb-4.5 font-display text-[22px] font-semibold">
        {title}
      </div>
      {children}
    </div>
  );
}

interface CheckoutFormProps {
  location: OrderLocation | null;
  onLocationChange: (location: OrderLocation | null) => void;
}

export function CheckoutForm({
  location,
  onLocationChange,
}: CheckoutFormProps) {
  const { t } = useDictionary();
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CheckoutFormValues>();
  const payment = watch("payment");

  const payOptions = [
    { id: "cod", label: t.payCodLabel, desc: t.payCodDesc },
    // { id: "card", label: t.payCardLabel, desc: t.payCardDesc },
  ] as const;

  return (
    <div className="flex flex-col gap-7.5">
      <Card title={t.contactInfo}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          <div>
            <Input placeholder={t.fullName} {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <Input
              placeholder={t.phone}
              inputMode="tel"
              {...register("phone")}
            />
            <FieldError message={errors.phone?.message} />
          </div>
          <div>
            <Input
              placeholder={t.emailOpt}
              inputMode="email"
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
        </div>
      </Card>

      <Card title={t.shippingInfo}>
        <div className="flex flex-col gap-3.5">
          <Select {...register("city")}>
            {t.cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
          <div>
            <Input placeholder={t.address} {...register("address")} />
            <FieldError message={errors.address?.message} />
          </div>
          <Input placeholder={t.notes} {...register("notes")} />
          <LocationPicker value={location} onChange={onLocationChange} />
        </div>
      </Card>

      <Card title={t.paymentTitle}>
        <div className="flex flex-col gap-3">
          {payOptions.map(({ id, label, desc }) => {
            const active = payment === id;
            return (
              <button
                type="button"
                key={id}
                onClick={() => setValue("payment", id)}
                className={cn(
                  "flex cursor-pointer items-center gap-3.5 rounded-2xl border-[1.5px] p-4.5 text-start transition-colors",
                  active
                    ? "border-ink bg-cream"
                    : "border-border-field bg-transparent",
                )}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-khaki">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      active ? "bg-ink" : "bg-transparent",
                    )}
                  />
                </span>
                <span className="flex-1">
                  <span className="block text-[15.5px] font-semibold">
                    {label}
                  </span>
                  <span className="mt-0.5 block text-[13.5px] text-stone">
                    {desc}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {payment === "card" && (
          <>
            <div className="mt-4.5 grid grid-cols-2 gap-3.5">
              <div className="col-span-full">
                <Input
                  placeholder={t.cardNum}
                  inputMode="numeric"
                  {...register("cardNumber")}
                />
                <FieldError message={errors.cardNumber?.message} />
              </div>
              <div>
                <Input placeholder="MM/YY" {...register("cardExpiry")} />
                <FieldError message={errors.cardExpiry?.message} />
              </div>
              <div>
                <Input
                  placeholder="CVV"
                  inputMode="numeric"
                  {...register("cardCvv")}
                />
                <FieldError message={errors.cardCvv?.message} />
              </div>
            </div>
            <div className="mt-2.5 text-[12.5px] text-taupe">{t.cardNote}</div>
          </>
        )}
      </Card>
    </div>
  );
}
