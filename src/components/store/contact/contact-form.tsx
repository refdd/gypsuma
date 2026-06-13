"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/hooks/use-dictionary";
import { buildContactSchema, type ContactFormValues } from "@/lib/validation";
import { useToastStore } from "@/stores/toast-store";

export function ContactForm() {
  const { t } = useDictionary();
  const showToast = useToastStore((state) => state.showToast);

  const schema = useMemo(() => buildContactSchema(t), [t]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", message: "" },
  });

  const onSubmit = () => {
    showToast(t.msgSent);
    reset();
  };

  return (
    <div className="rounded-3xl border border-line bg-paper p-7.5">
      <div className="mb-4.5 font-display text-[22px] font-semibold">
        {t.formTitle}
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3.5"
        noValidate
      >
        <div>
          <Input placeholder={t.fullName} {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <Input placeholder={t.phone} inputMode="tel" {...register("phone")} />
          <FieldError message={errors.phone?.message} />
        </div>
        <div>
          <Textarea rows={5} placeholder={t.formMsg} {...register("message")} />
          <FieldError message={errors.message?.message} />
        </div>
        <Button type="submit" size="lg" className="w-full">
          {t.send}
        </Button>
      </form>
    </div>
  );
}
