"use client";

import { FormEvent, useState } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { isHostedAuthEnabled, loginAccount, registerAccount } from "@/lib/client-auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useSitePrefs();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      if (mode === "register") {
        await registerAccount(String(form.get("email") || ""), String(form.get("password") || ""), String(form.get("name") || ""));
      } else {
        await loginAccount(String(form.get("email") || ""), String(form.get("password") || ""));
      }
      window.location.href = "/mon-cv/";
    } catch (err) {
      setError((err as Error).message);
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      {mode === "register" ? (
        <label>
          {t("name")}
          <input name="name" required />
        </label>
      ) : null}
      <label>
        {t("email")}
        <input name="email" type="email" required />
      </label>
      <label>
        {t("password")}
        <input name="password" type="password" required minLength={6} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {mode === "register" ? t("createAccount") : t("login")}
      </button>
      <p className="muted">{isHostedAuthEnabled() ? t("authModeHosted") : t("authModeLocal")}</p>
      {error ? <p className="error">{error}</p> : null}
    </form>
  );
}
