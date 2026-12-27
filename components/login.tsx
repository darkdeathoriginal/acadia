"use client";

import cookie from "js-cookie";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import z from "zod";

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Minimum 8 characters")
      .max(250, "Maximum 250 characters")
      .regex(/[A-Z]/, "Must contain uppercase")
      .regex(/[a-z]/, "Must contain lowercase")
      .regex(/[0-9]/, "Must contain a number")
      .regex(/[^A-Za-z0-9]/, "Must contain a special character"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function Login() {
  const userName = useRef("");
  const pass = useRef("");

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoutRequired, setLogoutRequired] = useState(false);
  const [passwordResetRequired, setPasswordResetRequired] = useState(false);
  const [passwordResetSuccess, setPasswordResetSuccess] = useState(false);

  const [partialCookie, setPartialCookie] = useState("");
  const [hrefData, setHrefData] = useState("");

  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/today";

  // Redirect if already logged in
  useEffect(() => {
    const token = cookie.get("token");
    if (token) router.replace(redirect);
  }, [router, redirect]);

  const handleResetPassword = async (data: FormData) => {
    setErr("");
    try {
      setLoading(true);
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          combinedToken: partialCookie,
          newPassword: data.password,
          href: hrefData,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to reset password");
      }
      setPasswordResetRequired(false);
      setPasswordResetSuccess(true);
    } catch (e: any) {
      setErr(e.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };
  /* ---------------- LOGIN ---------------- */

  const handleLogin = async () => {
    setErr("");
    try {
      setLoading(true);

      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userName.current.trim(),
          pass: pass.current.trim(),
        }),
      });

      const data = await res.json();

      if (data.error) throw new Error(data.error);

      if (data.message === "LOGIN_BLOCKED") {
        setPartialCookie(data.token);
        setLogoutRequired(true);
        return;
      }

      if (data.message.match("password")) {
        setPasswordResetRequired(true);
        setPartialCookie(data.token);
        setHrefData(data.message);
        return;
      }

      const hostname = window.location.hostname;

      const options: any = {
        expires: 30,
        path: "/",
      };

      // Only set domain if it's acadia.works
      if (hostname.includes("acadia.works")) {
        options.domain = ".acadia.works";
      }

      cookie.set("token", data.token, options);
      router.push(redirect);
    } catch (e: any) {
      setErr(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* ------------- LOGOUT OTHERS ------------- */

  const handleLogoutOthers = async () => {
    setErr("");
    try {
      setLoading(true);

      const res = await fetch("/api/logout-others", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partialCookie }),
      });

      const data = await res.json();

      if (data.error) throw new Error(data.error);

      const hostname = window.location.hostname;

      const options: any = {
        expires: 30,
        path: "/",
      };

      // Only set domain if it's acadia.works
      if (hostname.includes("acadia.works")) {
        options.domain = ".acadia.works";
      }

      cookie.set("token", data.token, options);
      router.push(redirect);
    } catch (e: any) {
      setErr(e.message || "Failed to logout other sessions");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */

  if (logoutRequired) {
    return (
      <AuthFrame
        title="Too many devices"
        description="You’re signed in on more than two devices. Log out of the others to continue."
      >
        <div className="flex flex-col gap-5">
          {err && <Notice tone="error">{err}</Notice>}
          <Button loading={loading} onClick={handleLogoutOthers}>
            Log out other devices
          </Button>
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => {
              setLogoutRequired(false);
              setErr("");
            }}
          >
            Cancel
          </Button>
        </div>
      </AuthFrame>
    );
  }

  if (passwordResetSuccess) {
    return (
      <AuthFrame
        title="Password updated"
        description="You can now sign in with your new password."
      >
        <Button
          className="w-full"
          onClick={() => {
            setPasswordResetSuccess(false);
            setErr("");
          }}
        >
          Back to sign in
        </Button>
      </AuthFrame>
    );
  }

  if (passwordResetRequired) {
    return (
      <AuthFrame
        title="Set a new password"
        description="Academia needs you to change your password before you can sign in."
      >
        <ResetPasswordForm
          handleResetPassword={handleResetPassword}
          loading={loading}
          err={err}
        />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title="Sign in" description="Use your Academia account.">
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin();
        }}
      >
        {err && <Notice tone="error">{err}</Notice>}

        <TextField
          label="Email or NetID"
          disabled={loading}
          required
          autoComplete="username"
          autoCapitalize="none"
          onChange={(e) => (userName.current = e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          disabled={loading}
          required
          autoComplete="current-password"
          onChange={(e) => (pass.current = e.target.value)}
        />

        <Button type="submit" loading={loading}>
          Sign in
        </Button>
        <Link
          href="/forgot-password"
          className="self-start font-medium text-accent hover:underline"
        >
          Forgot your password?
        </Link>
      </form>
    </AuthFrame>
  );
}

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import AuthFrame from "./AuthFrame";
import Button from "./ui/Button";
import { TextField } from "./ui/Field";
import Notice from "./ui/Notice";

type FormData = {
  password: string;
  confirmPassword: string;
};

function ResetPasswordForm({ handleResetPassword, loading, err }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = (data: FormData) => {
    handleResetPassword(data);
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
      {err && <Notice tone="error">{err}</Notice>}
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        disabled={loading}
        error={errors.password?.message}
        {...register("password")}
      />
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        disabled={loading}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" loading={loading}>
        Reset password
      </Button>
    </form>
  );
}
