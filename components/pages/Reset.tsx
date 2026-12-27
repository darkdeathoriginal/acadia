"use client";
import {
  ChangePasswordReqT,
  ForgotPasswordReqT,
  ForgotPasswordRes,
  ForgotPasswordResT,
  GetCaptchaReqT,
  GetCaptchaRes,
  GetCaptchaResT,
  SendOtpReqT,
  SendOtpRes,
  SendOtpResT,
  VerifyCaptchaReqT,
  VerifyCaptchaRes,
  VerifyCaptchaResT,
  VerifyOtpReqT,
  VerifyOtpRes,
  VerifyOtpResT,
} from "@/lib/contracts/reset";
import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import AuthFrame from "../AuthFrame";
import Button, { IconButton } from "../ui/Button";
import { TextField } from "../ui/Field";
import Notice from "../ui/Notice";

/* =======================
   STEP SCHEMAS
======================= */

const emailSchema = z.object({ email: z.string().email("Invalid email") });

const captchaSchema = z.object({
  captcha: z.string().min(1, "Captcha is required"),
});

const otpSchema = z.object({
  otp: z.string().min(1, "OTP is required"),
});

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(8, "Confirm Password must be at least 8 characters"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

/* =======================
   TYPES
======================= */

type State = "email" | "captcha" | "otp" | "reset" | "success";

const schemaByState: Record<State, z.ZodTypeAny> = {
  email: emailSchema,
  captcha: captchaSchema,
  otp: otpSchema,
  reset: resetSchema,
  success: z.object({}),
};

const titles: Record<State, string> = {
  email: "Reset your password",
  captcha: "Confirm you’re human",
  otp: "Check your messages",
  reset: "Choose a new password",
  success: "Password updated",
};

const descriptions: Record<State, string> = {
  email: "Enter the email you use for Academia.",
  captcha: "Type the characters shown in the image.",
  otp: "Enter the one-time code we just sent you.",
  reset: "Use at least 8 characters.",
  success: "You can now sign in with your new password.",
};

/* =======================
   COMPONENT
======================= */

export default function Reset() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [state, setState] = useState<State>("email");

  // Resend OTP state
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  // Refresh captcha state
  const [refreshingCaptcha, setRefreshingCaptcha] = useState(false);

  const identifierRef = useRef<string>("");
  const tokenRef = useRef<string>("");
  const cookieRef = useRef<string>("");
  const captchaRef = useRef<{ image: string; digest: string }>({
    image: "",
    digest: "",
  });
  const jwtRef = useRef<string>("");
  const e_emailRef = useRef<string>("");
  const emailRef = useRef<string>("");

  const router = useRouter();

  const form = useForm<any>({
    resolver: zodResolver(schemaByState[state]),
    // Errors must clear while typing: clearing one on blur moves the button
    // out from under the tap that caused the blur.
    mode: "onTouched",
    shouldFocusError: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  /* =======================
     RESEND COOLDOWN TIMER
  ======================= */

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const id = setInterval(() => {
      setResendCooldown((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    return () => clearInterval(id);
  }, [resendCooldown]);

  /* =======================
     API HELPERS
  ======================= */

  const sendOtp = async () => {
    const sendOtpReq: SendOtpReqT = {
      cookie: cookieRef.current,
      jwt: jwtRef.current,
      e_email: e_emailRef.current,
      email: emailRef.current,
      identifier: identifierRef.current,
    };

    await typedFetch<SendOtpReqT, SendOtpResT>(
      "/api/send-otp",
      sendOtpReq,
      SendOtpRes,
    );
  };

  const resendOtp = async () => {
    if (resendCooldown > 0 || resending) return;

    setErr(null);
    setResending(true);

    try {
      await sendOtp();
      setResendCooldown(60);
    } catch (e: any) {
      setErr(e.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  const refreshCaptcha = async () => {
    if (refreshingCaptcha) return;

    setErr(null);
    setRefreshingCaptcha(true);

    try {
      const req: GetCaptchaReqT = { cookie: cookieRef.current };

      const resp = await typedFetch<GetCaptchaReqT, GetCaptchaResT>(
        "/api/get-captcha",
        req,
        GetCaptchaRes,
      );

      captchaRef.current = resp;
    } catch (e: any) {
      setErr(e.message || "Failed to refresh captcha");
    } finally {
      setRefreshingCaptcha(false);
    }
  };

  /* =======================
     SUBMIT HANDLER
  ======================= */

  const onSubmit = async (data: any) => {
    setErr(null);
    setLoading(true);

    try {
      if (state === "email") {
        emailRef.current = data.email;

        const req: ForgotPasswordReqT = { email: data.email };

        const resp = await typedFetch<ForgotPasswordReqT, ForgotPasswordResT>(
          "/api/forgot-password",
          req,
          ForgotPasswordRes,
        );

        identifierRef.current = resp.identifier;
        captchaRef.current = resp.captcha;
        tokenRef.current = resp.token;
        cookieRef.current = resp.cookie;

        setState("captcha");
      }

      if (state === "captcha") {
        const req: VerifyCaptchaReqT = {
          cookie: cookieRef.current,
          cdigest: captchaRef.current.digest,
          email: emailRef.current,
          captcha: data.captcha,
          token: tokenRef.current,
        };

        try {
          const resp = await typedFetch<VerifyCaptchaReqT, VerifyCaptchaResT>(
            "/api/verify-captcha",
            req,
            VerifyCaptchaRes,
          );
          jwtRef.current = resp.jwt;
          e_emailRef.current = resp.e_email;
        } catch (err) {
          await refreshCaptcha();
          throw err;
        }

        await sendOtp();
        setResendCooldown(60);
        setState("otp");
      }

      if (state === "otp") {
        const req: VerifyOtpReqT = {
          cookie: cookieRef.current,
          identifier: identifierRef.current,
          jwt: jwtRef.current,
          e_email: e_emailRef.current,
          otp: data.otp,
        };

        await typedFetch<VerifyOtpReqT, VerifyOtpResT>(
          "/api/verify-otp",
          req,
          VerifyOtpRes,
        );

        setState("reset");
      }

      if (state === "reset") {
        const req: ChangePasswordReqT = {
          cookie: cookieRef.current,
          new_password: data.password,
          identifier: identifierRef.current,
          jwt: jwtRef.current,
        };

        await typedFetch<ChangePasswordReqT, { success: true }>(
          "/api/change-password",
          req,
          z.object({ success: z.literal(true) }),
        );

        setState("success");
      }
    } catch (e: any) {
      setErr(e.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  /* =======================
     RENDER
  ======================= */

  const field = (name: string) => ({
    ...register(name),
    disabled: loading,
    error: errors?.[name] && String(errors[name]?.message),
  });

  if (state === "success") {
    return (
      <AuthFrame title={titles.success} description={descriptions.success}>
        <Button className="w-full" onClick={() => router.push("/login")}>
          Go to sign in
        </Button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title={titles[state]} description={descriptions[state]}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
        {err && <Notice tone="error">{err}</Notice>}

        {state === "email" && (
          <TextField
            key="email"
            label="Email"
            type="email"
            autoComplete="email"
            {...field("email")}
          />
        )}

        {state === "captcha" && (
          <>
            <div className="flex items-center gap-2">
              {/* Always white: captchas are drawn for a light background */}
              <div className="flex h-24 grow items-center justify-center rounded-control border border-fg-3/60 bg-white">
                <Image
                  src={captchaRef.current.image}
                  alt="Security captcha"
                  width={240}
                  height={80}
                  className={`max-h-full object-contain transition-opacity ${
                    refreshingCaptcha ? "opacity-20" : ""
                  }`}
                />
              </div>
              <IconButton
                label="Refresh captcha"
                disabled={refreshingCaptcha}
                onClick={refreshCaptcha}
              >
                <RefreshCw
                  size={20}
                  className={refreshingCaptcha ? "animate-spin" : ""}
                />
              </IconButton>
            </div>
            <TextField
              key="captcha"
              label="Captcha"
              autoComplete="off"
              {...field("captcha")}
            />
          </>
        )}

        {state === "otp" && (
          <>
            <TextField
              key="otp"
              label="One-time code"
              inputMode="numeric"
              autoComplete="one-time-code"
              {...field("otp")}
            />
            <p className="flex justify-between text-small text-fg-2">
              Didn’t get it?
              <button
                type="button"
                disabled={resendCooldown > 0 || resending}
                onClick={resendOtp}
                className="font-medium text-accent hover:underline disabled:text-fg-3 disabled:no-underline"
              >
                {resending
                  ? "Resending..."
                  : resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend code"}
              </button>
            </p>
          </>
        )}

        {state === "reset" && (
          <>
            <TextField
              key="password"
              label="New password"
              type="password"
              autoComplete="new-password"
              {...field("password")}
            />
            <TextField
              key="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              {...field("confirmPassword")}
            />
          </>
        )}

        <Button type="submit" loading={loading}>
          Continue
        </Button>
      </form>
    </AuthFrame>
  );
}

/* =======================
   TYPED FETCH
======================= */

async function typedFetch<Req, Res>(
  url: string,
  body: Req,
  resSchema: z.ZodType<Res>,
): Promise<Res> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  const json = text ? JSON.parse(text) : undefined;

  if (!res.ok) {
    throw new Error(json?.error || "Request failed");
  }

  return resSchema.parse(json);
}
