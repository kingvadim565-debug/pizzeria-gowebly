"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="w-full rounded-2xl border border-linia bg-karta px-4 py-3 font-semibold focus:border-pomidor"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
          Hasło
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-2xl border border-linia bg-karta px-4 py-3 font-semibold focus:border-pomidor"
        />
      </div>
      {state.error && (
        <p
          role="alert"
          className="rounded-xl bg-pomidor/10 px-4 py-3 text-sm font-semibold text-pomidor"
        >
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-pomidor px-6 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover disabled:opacity-50"
      >
        {pending ? "Logowanie…" : "Zaloguj się"}
      </button>
    </form>
  );
}
