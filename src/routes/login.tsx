import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, IdCard, Lock } from "lucide-react";
import AsclenaWordmark from "@/components/AsclenaWordmark";
import anatomyImg from "@/assets/login-anatomy.jpg";
import { useLogin } from "@/lib/mutations";
import { AsclenaApiError } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Asclena" },
      { name: "description", content: "Sign in to your Asclena clinical dashboard." },
      { property: "og:title", content: "Sign in — Asclena" },
      { property: "og:description", content: "Secure access to the Asclena medical AI dashboard." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const loading = login.isPending;
  const error =
    login.error instanceof AsclenaApiError
      ? login.error.message
      : login.error instanceof Error
        ? login.error.message
        : null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email: email.trim(), password });
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left: anatomy image */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0d2b3a]"
      >
        <img
          src={anatomyImg}
          alt="Holographic human anatomy with ECG, lungs and chest X-ray"
          width={1024}
          height={1280}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0a1f2c]/40 via-transparent to-transparent" />
        <p className="absolute bottom-8 left-10 text-white/85 text-lg font-medium tracking-wide">
          Accelerating diagnostic precision
        </p>
      </motion.div>

      {/* Right: form */}
      <div className="w-full lg:w-1/2 relative flex flex-col">
        {/* Need help link */}
        <div className="absolute top-6 right-8">
          <a
            href="#"
            className="text-sm font-semibold text-navy-900 hover:text-teal-500 transition"
          >
            Need Help?
          </a>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex-1 flex items-center justify-center px-8 sm:px-16"
        >
          <div className="w-full max-w-md">
            <Link to="/" className="inline-block mb-6 hover:opacity-80 transition">
              <AsclenaWordmark className="text-3xl" />
            </Link>

            <h1 className="text-4xl font-bold text-navy-900 mb-2 tracking-tight">
              Welcome Back!
            </h1>
            <p className="text-muted-foreground mb-10">
              Please enter your credentials to access your profile
            </p>

            <form onSubmit={handleLogin} className="space-y-5">
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive text-sm"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}
              <div>
                <label className="block text-sm font-semibold text-navy-900 mb-2">
                  Institutional Email or ID
                </label>
                <div className="relative">
                  <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dr. name@hospital.org"
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-lg border border-border focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:outline-none bg-white transition placeholder:text-muted-foreground/70"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy-900 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-11 pr-11 py-3 rounded-lg border border-border focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 focus:outline-none bg-white transition placeholder:text-muted-foreground/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy-900"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="text-right mt-2">
                  <a
                    href="#"
                    className="text-sm font-semibold text-navy-900 hover:text-teal-500 transition"
                  >
                    Forgot Password?
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  "Sign in"
                )}
              </button>

              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="font-semibold text-navy-900 hover:text-teal-500 transition"
                >
                  Create one
                </Link>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}