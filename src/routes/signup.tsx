import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  X,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  IdCard,
  Stethoscope,
  Cake,
  Briefcase,
} from "lucide-react";
import AsclenaWordmark from "@/components/AsclenaWordmark";
import anatomyImg from "@/assets/login-anatomy.jpg";
import { useRegister } from "@/lib/mutations";
import { AsclenaApiError } from "@/lib/api";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your account — Asclena" },
      {
        name: "description",
        content:
          "Create your Asclena account to access the clinical AI platform for care teams.",
      },
      { property: "og:title", content: "Create your account — Asclena" },
      {
        property: "og:description",
        content: "Sign up for Asclena to start using the medical AI dashboard.",
      },
    ],
  }),
  component: SignupPage,
});

type FieldErrors = Partial<
  Record<
    | "firstName"
    | "lastName"
    | "email"
    | "phone"
    | "password"
    | "confirmPassword"
    | "age"
    | "gender"
    | "role"
    | "nationalId"
    | "licenseNumber"
    | "specialty"
    | "terms",
    string
  >
>;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// E.164-friendly: optional +, 7–15 digits, allow spaces/dashes/parens in input
const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;

function validatePassword(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

function SignupPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [role, setRole] = useState("doctor");
  const [nationalId, setNationalId] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialty, setSpecialty] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const register = useRegister();
  const loading = register.isPending;
  const success = register.isSuccess;
  const serverError =
    register.error instanceof AsclenaApiError
      ? register.error.message
      : register.error instanceof Error
        ? register.error.message
        : null;

  const pwChecks = useMemo(() => validatePassword(password), [password]);
  const pwStrong = Object.values(pwChecks).every(Boolean);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!firstName.trim()) next.firstName = "First name is required.";
    if (!lastName.trim()) next.lastName = "Last name is required.";
    if (!email.trim()) next.email = "Email is required.";
    else if (!emailRegex.test(email.trim())) next.email = "Enter a valid email address.";
    if (!phone.trim()) next.phone = "Phone number is required.";
    else if (!phoneRegex.test(phone.trim())) next.phone = "Enter a valid phone number.";
    if (!password) next.password = "Password is required.";
    else if (!pwStrong) next.password = "Password does not meet all requirements.";
    if (!confirmPassword) next.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword)
      next.confirmPassword = "Passwords do not match.";
    const ageNum = Number(age);
    if (!age.trim()) next.age = "Age is required.";
    else if (!Number.isFinite(ageNum) || ageNum < 18 || ageNum > 120)
      next.age = "Enter a valid age (18+).";
    if (!gender) next.gender = "Please select a gender.";
    if (!role) next.role = "Please select a role.";
    if (!nationalId.trim()) next.nationalId = "National ID is required.";
    if (!licenseNumber.trim()) next.licenseNumber = "License number is required.";
    if (!specialty.trim()) next.specialty = "Specialty is required.";
    if (!agreed) next.terms = "You must accept the Terms and Privacy Policy.";
    return next;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    register.mutate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      confirmPassword,
      age: Number(age),
      gender: gender as "male" | "female" | "other",
      role: role as
        | "doctor"
        | "nurse"
        | "admin"
        | "lab"
        | "radiology"
        | "receptionist",
      nationalId: nationalId.trim(),
      licenseNumber: licenseNumber.trim(),
      specialty: specialty.trim(),
      agreed: true,
    });
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left: anatomy image (matches /login) */}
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
          Built for care teams who move fast
        </p>
      </motion.div>

      {/* Right: form */}
      <div className="w-full lg:w-1/2 relative flex flex-col">
        <div className="absolute top-6 right-8">
          <Link
            to="/login"
            className="text-sm font-semibold text-navy-900 hover:text-teal-500 transition"
          >
            Sign In
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex-1 flex items-center justify-center px-6 sm:px-12 lg:px-16 py-12"
        >
          <div className="w-full max-w-lg">
            <Link to="/" className="inline-block mb-6 hover:opacity-80 transition">
              <AsclenaWordmark className="text-3xl" />
            </Link>

            <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 mb-2 tracking-tight">
              Create your account
            </h1>
            <p className="text-muted-foreground mb-8">
              Create your Asclena account to access the healthcare platform.
            </p>

            {success ? (
              <SuccessPanel email={email} />
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {serverError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive text-sm"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{serverError}</span>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    id="firstName"
                    label="First name"
                    icon={<User className="w-4 h-4" />}
                    value={firstName}
                    onChange={setFirstName}
                    placeholder="Jane"
                    autoComplete="given-name"
                    error={errors.firstName}
                  />
                  <Field
                    id="lastName"
                    label="Last name"
                    icon={<User className="w-4 h-4" />}
                    value={lastName}
                    onChange={setLastName}
                    placeholder="Doe"
                    autoComplete="family-name"
                    error={errors.lastName}
                  />
                </div>

                <Field
                  id="email"
                  type="email"
                  label="Institutional email"
                  icon={<Mail className="w-4 h-4" />}
                  value={email}
                  onChange={setEmail}
                  placeholder="dr.name@hospital.org"
                  autoComplete="email"
                  error={errors.email}
                />

                <Field
                  id="phone"
                  type="tel"
                  label="Phone number"
                  icon={<Phone className="w-4 h-4" />}
                  value={phone}
                  onChange={setPhone}
                  placeholder="+1 555 123 4567"
                  autoComplete="tel"
                  error={errors.phone}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    id="age"
                    type="number"
                    label="Age"
                    icon={<Cake className="w-4 h-4" />}
                    value={age}
                    onChange={setAge}
                    placeholder="30"
                    error={errors.age}
                  />
                  <SelectField
                    id="gender"
                    label="Gender"
                    value={gender}
                    onChange={setGender}
                    error={errors.gender}
                    options={[
                      { value: "", label: "Select gender" },
                      { value: "male", label: "Male" },
                      { value: "female", label: "Female" },
                      { value: "other", label: "Other" },
                    ]}
                  />
                </div>

                <SelectField
                  id="role"
                  label="Role"
                  value={role}
                  onChange={setRole}
                  error={errors.role}
                  options={[
                    { value: "doctor", label: "Doctor" },
                    { value: "nurse", label: "Nurse" },
                    { value: "admin", label: "Admin" },
                    { value: "lab", label: "Lab" },
                    { value: "radiology", label: "Radiology" },
                    { value: "receptionist", label: "Receptionist" },
                  ]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    id="nationalId"
                    label="National ID"
                    icon={<IdCard className="w-4 h-4" />}
                    value={nationalId}
                    onChange={setNationalId}
                    placeholder="12345678901234"
                    error={errors.nationalId}
                  />
                  <Field
                    id="licenseNumber"
                    label="License number"
                    icon={<Briefcase className="w-4 h-4" />}
                    value={licenseNumber}
                    onChange={setLicenseNumber}
                    placeholder="84375843752"
                    error={errors.licenseNumber}
                  />
                </div>

                <Field
                  id="specialty"
                  label="Specialty"
                  icon={<Stethoscope className="w-4 h-4" />}
                  value={specialty}
                  onChange={setSpecialty}
                  placeholder="Psychiatry"
                  error={errors.specialty}
                />

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-navy-900 mb-2"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      aria-invalid={!!errors.password}
                      aria-describedby="password-requirements"
                      className={`w-full pl-11 pr-11 py-3 rounded-lg border bg-white transition placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-teal-400/20 ${
                        errors.password
                          ? "border-destructive focus:border-destructive"
                          : "border-border focus:border-teal-400"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy-900"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.password ? (
                    <p className="mt-1.5 text-xs text-destructive">{errors.password}</p>
                  ) : null}

                  <ul
                    id="password-requirements"
                    className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-3"
                  >
                    <Requirement met={pwChecks.length} label="At least 8 characters" />
                    <Requirement met={pwChecks.upper} label="One uppercase letter" />
                    <Requirement met={pwChecks.lower} label="One lowercase letter" />
                    <Requirement met={pwChecks.number} label="One number" />
                    <Requirement met={pwChecks.special} label="One special character" />
                  </ul>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-semibold text-navy-900 mb-2"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      id="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      aria-invalid={!!errors.confirmPassword}
                      className={`w-full pl-11 pr-11 py-3 rounded-lg border bg-white transition placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-teal-400/20 ${
                        errors.confirmPassword
                          ? "border-destructive focus:border-destructive"
                          : "border-border focus:border-teal-400"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy-900"
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                    >
                      {showConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword ? (
                    <p className="mt-1.5 text-xs text-destructive">{errors.confirmPassword}</p>
                  ) : null}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      aria-invalid={!!errors.terms}
                      className="mt-0.5 h-4 w-4 rounded border-border text-navy-900 focus:ring-2 focus:ring-teal-400/40"
                    />
                    <span className="text-sm text-foreground/80">
                      I agree to the{" "}
                      <a
                        href="#"
                        className="font-semibold text-navy-900 hover:text-teal-500 transition"
                      >
                        Terms and Conditions
                      </a>{" "}
                      and{" "}
                      <a
                        href="#"
                        className="font-semibold text-navy-900 hover:text-teal-500 transition"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  {errors.terms ? (
                    <p className="mt-1.5 text-xs text-destructive">{errors.terms}</p>
                  ) : null}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating account…
                    </span>
                  ) : (
                    "Create Account"
                  )}
                </button>

                <p className="text-sm text-center text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-navy-900 hover:text-teal-500 transition"
                  >
                    Sign In
                  </Link>
                </p>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900 mb-2">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full pl-11 pr-4 py-3 rounded-lg border bg-white transition placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-teal-400/20 ${
            error
              ? "border-destructive focus:border-destructive"
              : "border-border focus:border-teal-400"
          }`}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Requirement({ met, label }: { met: boolean; label: string }) {
  return (
    <li
      className={`flex items-center gap-2 text-xs transition-colors ${
        met ? "text-risk-low" : "text-muted-foreground"
      }`}
    >
      <span
        className={`grid place-content-center w-4 h-4 rounded-full ${
          met ? "bg-risk-low-soft" : "bg-secondary"
        }`}
      >
        {met ? <Check className="w-3 h-3" /> : <X className="w-3 h-3 opacity-60" />}
      </span>
      {label}
    </li>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900 mb-2">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`w-full px-4 py-3 rounded-lg border bg-white transition focus:outline-none focus:ring-2 focus:ring-teal-400/20 ${
          error
            ? "border-destructive focus:border-destructive"
            : "border-border focus:border-teal-400"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function SuccessPanel({ email }: { email: string }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-teal-300/60 bg-gradient-to-br from-teal-300/10 to-navy-900/5 p-6 text-center"
    >
      <div className="mx-auto w-14 h-14 grid place-content-center rounded-full bg-risk-low-soft text-risk-low mb-4">
        <CheckCircle2 className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-semibold text-navy-900 mb-1">Account created</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Welcome to Asclena{email ? `, ${email}` : ""}. Redirecting you to sign in…
      </p>
      <div className="inline-flex items-center gap-2 text-sm text-navy-900">
        <span className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" />
        One moment
      </div>
    </div>
  );
}