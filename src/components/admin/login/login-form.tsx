"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { apiSend } from "@/lib/api-client";
import { loginFormSchema, type LoginFormValues } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await apiSend("/api/auth/login", "POST", values);
      router.push("/admin");
      router.refresh();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error ? error.message : "Sign in failed. Try again.",
      });
    }
  };

  return (
    <div className="rounded-[20px] border border-line bg-paper px-8 py-9 shadow-sm">
      <div className="mb-8 text-center">
        <Image
          src="/images/logo-without-background.png"
          alt="Gypsuma"
          width={866}
          height={288}
          priority
          className="mx-auto h-11 w-auto"
        />
        <div className="mt-2 text-[10.5px] uppercase tracking-[0.28em] text-stone">
          Admin Panel
        </div>
        <h1 className="mt-6 font-display text-[30px] font-semibold text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-[14.5px] text-stone">
          Use your admin credentials to manage the store.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <TextField
          {...register("email")}
          label="Email"
          type="email"
          autoComplete="email"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          fullWidth
        />
        <TextField
          {...register("password")}
          label="Password"
          type="password"
          autoComplete="current-password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          fullWidth
        />

        {errors.root?.message && (
          <p className="text-sm text-[#A97F2C]">{errors.root.message}</p>
        )}

        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={isSubmitting}
          sx={{ mt: 1, py: 1.4, fontSize: 14.5 }}
          fullWidth
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
