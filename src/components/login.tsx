"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Toggle } from "@/components/toggle";
export function Login() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(true);
  const router = useRouter();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const form = new FormData(e.currentTarget);
      const data = { email: String(form.get("email") || ""), password: String(form.get("password") || ""), remember: form.get("remember") === "true" };
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      router.push("/admin");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="login-form">
      <div className="field">
        <label htmlFor="login-email">Email address</label>
        <input
          autoComplete="username"
          type="email"
          name="email"
          id="login-email"
          required
        />
      </div>
      <Toggle
        className="remember-device"
        checked={remember}
        onChange={setRemember}
        name="remember"
        hiddenValue={remember ? "true" : "false"}
        label="Remember this device"
        ariaLabel="Remember this device"
      />
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          autoComplete="current-password"
          type="password"
          name="password"
          id="login-password"
          required
          maxLength={200}
        />
      </div>
      {error && (
        <p className="form-message error" role="alert">
          {error}
        </p>
      )}
      <button className="admin-button" disabled={busy}>
        {busy ? "Signing in…" : "Sign in to your studio"}
      </button>
    </form>
  );
}
