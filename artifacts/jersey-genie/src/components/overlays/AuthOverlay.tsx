import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { X, User } from "lucide-react";
import { useLocation } from "wouter";
import { useAppStore } from "../../lib/store";
import { formatXp } from "../../lib/utils";

// ─── Zod schemas ──────────────────────────────────────────────────────────────
const generalSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Minimum 8 characters")
    .regex(/[a-zA-Z]/, "Must contain at least one letter")
    .regex(/[0-9]/, "Must contain at least one number"),
});

const adminSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(12, "Admin password: minimum 12 characters")
    .regex(/[A-Z]/, "Must contain uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^a-zA-Z0-9]/, "Must contain a special character"),
});

const registerSchema = generalSchema
  .extend({
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ─── Field component ──────────────────────────────────────────────────────────
function Field({
  label,
  type,
  value,
  onChange,
  error,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <div className="mb-4">
      <label className="font-grotesk text-ash text-xs uppercase tracking-wider block mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className={`w-full bg-void border rounded px-3 py-2.5 text-bone text-sm font-mono outline-none transition-colors focus:border-gold ${
          error ? "border-red-500/70" : "border-ash/40"
        }`}
      />
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-red-400 text-xs font-grotesk mt-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Login form ───────────────────────────────────────────────────────────────
function LoginForm({ onClose }: { onClose: () => void }) {
  const { setAuthUser, sessionXp } = useAppStore();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const isAdmin = email.startsWith("adm_");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccess("");

    const schema = isAdmin ? adminSchema : generalSchema;
    const result = schema.safeParse({ email, password });

    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        errs[err.path[0]] = err.message;
      });
      setErrors(errs);
      return;
    }

    setSubmitting(true);

    if (isAdmin) {
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
      const adminPass = import.meta.env.VITE_ADMIN_PASSWORD;
      const adminKey = import.meta.env.VITE_ADMIN_KEY;

      if (email === adminEmail && password === adminPass) {
        setAuthUser({ email, role: "admin" });
        onClose();
        navigate(`/sys/admin?key=${adminKey}`);
      } else {
        setErrors({ password: "Invalid admin credentials" });
      }
      setSubmitting(false);
      return;
    }

    // General user login — calls real API
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ password: data.error || "Login failed" });
        return;
      }

      localStorage.setItem("jg_auth_token", data.token);
      setAuthUser({ email: data.email, role: "general", xp: data.xp_balance ?? sessionXp });
      setSuccess("Welcome back.");
      setTimeout(() => onClose(), 900);
    } catch {
      setErrors({ email: "Network error — please try again" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        error={errors.email}
        autoComplete="email"
      />
      <Field
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        error={errors.password}
        autoComplete="current-password"
      />
      {success && (
        <p className="text-green-400 text-xs font-grotesk mb-3">{success}</p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 bg-forest border border-flare/20 text-flare font-bebas text-xl tracking-widest rounded transition-opacity disabled:opacity-50"
      >
        {submitting ? "…" : "LOG IN"}
      </button>
      {isAdmin && (
        <p className="text-ash text-[10px] font-grotesk mt-2 text-center">
          Admin prefix detected — elevated validation active
        </p>
      )}
    </form>
  );
}

// ─── Register form ────────────────────────────────────────────────────────────
function RegisterForm({ onClose }: { onClose: () => void }) {
  const { setAuthUser, sessionXp, sessionId } = useAppStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccess("");

    const result = registerSchema.safeParse({ email, password, confirmPassword });
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        errs[err.path[0]] = err.message;
      });
      setErrors(errs);
      return;
    }

    setSubmitting(true);

    // General user registration — calls real API; migrates session XP
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          password,
          session_id: sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errs: Record<string, string> = {};
        if (data.error?.toLowerCase().includes("email already")) {
          errs.email = data.error;
        } else {
          errs.password = data.error || "Registration failed";
        }
        setErrors(errs);
        return;
      }

      localStorage.setItem("jg_auth_token", data.token);
      setAuthUser({ email: data.email, role: "general", xp: data.xp_balance ?? sessionXp });
      setSuccess("Account created. Welcome.");
      setTimeout(() => onClose(), 900);
    } catch {
      setErrors({ email: "Network error — please try again" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        error={errors.email}
        autoComplete="email"
      />
      <Field
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        error={errors.password}
        autoComplete="new-password"
      />
      <Field
        label="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        error={errors.confirmPassword}
        autoComplete="new-password"
      />
      {success && (
        <p className="text-green-400 text-xs font-grotesk mb-3">{success}</p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 bg-forest border border-flare/20 text-flare font-bebas text-xl tracking-widest rounded transition-opacity disabled:opacity-50"
      >
        {submitting ? "…" : "CREATE ACCOUNT"}
      </button>
      <p className="text-ash text-[10px] font-grotesk mt-2 text-center">
        Your session XP will carry over to your new account
      </p>
    </form>
  );
}

// ─── Logged-in state ──────────────────────────────────────────────────────────
function LoggedInPanel({ onClose }: { onClose: () => void }) {
  const { authUser, setAuthUser, sessionXp, setPosition } = useAppStore();
  const [, navigate] = useLocation();
  const adminKey = import.meta.env.VITE_ADMIN_KEY;

  const handleLogout = () => {
    localStorage.removeItem("jg_auth_token");
    setAuthUser(null);
    onClose();
  };

  if (authUser?.role === "admin") {
    return (
      <div className="text-center space-y-5">
        <div className="inline-block px-3 py-1 bg-gold/10 border border-gold/30 rounded">
          <span className="font-bebas text-gold tracking-widest text-sm">
            ADMIN SESSION ACTIVE
          </span>
        </div>
        <p className="font-grotesk text-ash text-sm">{authUser.email}</p>
        <button
          onClick={() => {
            onClose();
            navigate(`/sys/admin?key=${adminKey}`);
          }}
          className="w-full h-11 border border-gold/40 text-gold font-bebas text-xl tracking-widest rounded hover:bg-gold/10 transition-colors"
        >
          OPEN DASHBOARD
        </button>
        <button
          onClick={handleLogout}
          className="w-full h-11 border border-ash/30 text-ash font-bebas text-lg tracking-widest rounded hover:border-ash/60 transition-colors"
        >
          LOG OUT
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="border border-ash/20 rounded p-4 space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-grotesk text-ash text-xs uppercase tracking-wider">
            Account
          </span>
        </div>
        <p className="font-mono text-bone text-sm truncate">{authUser?.email}</p>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="font-mono text-gold text-lg font-bold">◆</span>
          <span className="font-bebas text-2xl text-gold tracking-wide">
            {formatXp(authUser?.xp ?? sessionXp)}
          </span>
          <span className="font-grotesk text-ash text-xs">XP</span>
        </div>
      </div>
      <button
        onClick={() => {
          onClose();
          setPosition("locker");
        }}
        className="w-full h-11 bg-forest/20 border border-forest/40 text-forest font-bebas text-lg tracking-widest rounded hover:bg-forest/30 transition-colors"
      >
        MY KITS — LOCKER ROOM
      </button>
      <button
        onClick={handleLogout}
        className="w-full h-11 border border-ash/30 text-ash font-bebas text-lg tracking-widest rounded hover:border-ash/60 transition-colors"
      >
        LOG OUT
      </button>
    </div>
  );
}

// ─── Overlay shell ────────────────────────────────────────────────────────────
export function AuthOverlay() {
  const { setOverlay, authUser } = useAppStore();
  const [tab, setTab] = useState<"login" | "register">("login");

  const close = () => setOverlay(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex flex-col justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={close} />

      {/* Sheet */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        className="relative z-10 bg-concrete border-t border-ash/30 rounded-t-2xl px-5 pt-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={close}
          className="absolute top-4 right-4 text-ash hover:text-bone transition-colors"
        >
          <X size={20} />
        </button>

        {authUser ? (
          <>
            <div className="font-bebas text-2xl text-gold tracking-widest mb-5">
              {authUser.role === "admin" ? "ADMIN SESSION" : "ACCOUNT"}
            </div>
            <LoggedInPanel onClose={close} />
          </>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex gap-0 mb-6 border-b border-ash/30">
              {(["login", "register"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 pb-3 font-bebas text-lg tracking-widest transition-colors ${
                    tab === t
                      ? "text-gold border-b-2 border-gold -mb-px"
                      : "text-ash hover:text-bone"
                  }`}
                >
                  {t === "login" ? "LOG IN" : "CREATE ACCOUNT"}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {tab === "login" ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.18 }}
                >
                  <LoginForm onClose={close} />
                </motion.div>
              ) : (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                >
                  <RegisterForm onClose={close} />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─── Header button ────────────────────────────────────────────────────────────
export function AuthButton() {
  const { setOverlay, authUser } = useAppStore();
  return (
    <button
      onClick={() => setOverlay("auth")}
      title={authUser ? authUser.email : "Account"}
      className={`w-8 h-8 flex items-center justify-center rounded-full border transition-colors ${
        authUser
          ? authUser.role === "admin"
            ? "border-gold/60 text-gold bg-gold/10"
            : "border-flare/40 text-flare bg-flare/10"
          : "border-ash/40 text-ash hover:text-bone hover:border-ash/70"
      }`}
    >
      <User size={15} strokeWidth={1.5} />
    </button>
  );
}
