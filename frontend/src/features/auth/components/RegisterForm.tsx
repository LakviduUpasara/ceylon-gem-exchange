"use client";

import { useState, useRef, useEffect, type FormEvent, type ClipboardEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MailCheck,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CgxLogo } from "@/components/common/CgxLogo";
import { useAuth } from "@/hooks/useAuth";
import {
  apiGetGoogleOAuthUrl,
  apiRegisterUnified,
  apiResendEmailOtp,
  apiVerifyEmailOtp,
} from "@/features/auth/api/auth.api";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { setSession } = useAuth();

  // Step 1: Registration form state
  const [step, setStep] = useState<"form" | "otp">("form");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countryCode, setCountryCode] = useState("LK");
  const [agreed, setAgreed] = useState(true);

  // Step 2: 6-Digit Email OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpInfo, setOtpInfo] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const passwordsEntered = password.length > 0 && confirmPassword.length > 0;
  const passwordsMatch = password === confirmPassword;
  const otpCode = otpDigits.join("");

  const redirectAfterAuth = (
    onboardingCompleted: boolean,
    businessId?: string,
    activeMode?: string
  ) => {
    const safeNext =
      nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : null;

    if (!onboardingCompleted) {
      router.push(safeNext ? `/onboarding?next=${encodeURIComponent(safeNext)}` : "/onboarding");
    } else if (safeNext) {
      router.push(safeNext);
    } else if (activeMode === "seller" && businessId) {
      router.push(`/seller/${businessId}/dashboard`);
    } else {
      router.push("/");
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter your confirmation password.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const result = await apiRegisterUnified({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        countryCode,
        enableSellerShowroom: false,
      });

      if (!result.requiresEmailVerification && result.session) {
        setSession(result.session.user, result.session.accessToken, result.session.authProvider);
        redirectAfterAuth(
          result.session.user.onboardingCompleted,
          result.session.user.sellerBusiness?.businessId,
          result.session.user.activeMode
        );
        return;
      }

      setOtpInfo(result.message);
      setDevOtpHint(result.devOtpPreview ?? null);
      setResendCooldown(60);
      setOtpDigits(["", "", "", "", "", ""]);
      setStep("otp");
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit paste/autofill
    if (clean.length > 1) {
      const sliced = clean.slice(0, 6).split("");
      setOtpDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i++) {
          next[i] = sliced[i] ?? "";
        }
        return next;
      });
      const focusIdx = Math.min(5, sliced.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean[0];
      return next;
    });
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const digits = pasted.split("");
    setOtpDigits([
      digits[0] ?? "",
      digits[1] ?? "",
      digits[2] ?? "",
      digits[3] ?? "",
      digits[4] ?? "",
      digits[5] ?? "",
    ]);
    otpRefs.current[Math.min(5, digits.length - 1)]?.focus();
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const payload = await apiVerifyEmailOtp({ email, otp: otpCode });
      setSession(payload.user, payload.accessToken, payload.authProvider);
      redirectAfterAuth(
        payload.user.onboardingCompleted,
        payload.user.sellerBusiness?.businessId,
        payload.user.activeMode
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      const res = await apiResendEmailOtp(email);
      setOtpInfo(res.message);
      setDevOtpHint(res.devOtpPreview ?? null);
      setResendCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP right now.");
    } finally {
      setResending(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      if (nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")) {
        window.sessionStorage.setItem("cgx-oauth-next", nextUrl);
      }
      const redirectTo = `${window.location.origin}/auth/callback`;
      const oauthUrl = await apiGetGoogleOAuthUrl(redirectTo);
      window.location.href = oauthUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-up.");
      setGoogleLoading(false);
    }
  };

  // ═══════════════════ STEP 2: 6-DIGIT EMAIL OTP VERIFICATION SCREEN ═══════════════════
  if (step === "otp") {
    return (
      <div>
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071B38] text-[#E8CC6E] shadow-md">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">
            Verify Your Email
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
            {otpInfo ?? `Enter the 6-digit OTP verification code sent to ${email}`}
          </p>
        </div>

        {devOtpHint && (
          <div className="mb-4 rounded-xl border border-[#D4AF37]/45 bg-[#FEF9E7] px-3 py-2 text-center text-xs font-semibold text-[#926B07]">
            Local Dev Mode OTP: <span className="cgx-numeric font-extrabold">{devOtpHint}</span>
          </div>
        )}

        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="flex justify-center gap-2 sm:gap-2.5">
            {otpDigits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                aria-label={`OTP digit ${idx + 1}`}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                onPaste={handleOtpPaste}
                className="h-12 w-11 sm:w-12 rounded-xl border-2 border-[#CBD6E6] bg-[#F8FAFD] text-center cgx-numeric text-lg font-extrabold text-[#071B38] focus:border-[#0B43A8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B43A8]/20"
              />
            ))}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/35 bg-[#FEE2E2] p-2.5 text-xs font-medium text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={loading || otpCode.length !== 6}
            className="w-full bg-[#0B43A8] font-semibold text-white hover:bg-[#071B38] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying Code...
              </>
            ) : (
              "Verify & Activate Account"
            )}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              setStep("form");
              setError(null);
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#64748B] hover:text-[#071B38]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change email
          </button>

          <button
            type="button"
            disabled={resendCooldown > 0 || resending}
            onClick={handleResendOtp}
            className="inline-flex items-center gap-1 font-semibold text-[#0B43A8] hover:underline disabled:text-[#94A3B8] disabled:no-underline"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
            {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : "Resend OTP"}
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════ STEP 1: UNIFIED SIGN UP FORM + GOOGLE OAUTH ═══════════════════
  return (
    <div>
      <div className="mb-4 text-center">
        <CgxLogo variant="emblem" className="mx-auto mb-2 h-11 w-auto" />
        <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">
          Join Ceylon Gem Exchange
        </h1>
        <p className="mt-0.5 text-xs text-[#64748B]">
          One verified account to buy, bid &amp; open your Seller Showroom anytime
        </p>
      </div>

      {/* Continue with Google (Real OAuth) */}
      <button
        type="button"
        disabled={googleLoading}
        onClick={handleGoogleSignUp}
        className="mb-3.5 flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-[#CBD6E6] bg-white px-4 text-xs font-bold text-[#071B38] shadow-2xs hover:bg-[#F8FAFD] hover:border-[#0B43A8]/50 transition-all disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#0B43A8]" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        {googleLoading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      <div className="relative mb-3.5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F2]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-2.5 text-[11px] font-medium text-[#64748B]">
            or sign up with email OTP
          </span>
        </div>
      </div>

      <form onSubmit={handleRegisterSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">First name</label>
            <Input
              className="h-9"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Kasun"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Last name</label>
            <Input
              className="h-9"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Perera"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-7">
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Email address</label>
            <Input
              className="h-9"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="col-span-5">
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Country</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="flex h-9 w-full rounded-md border border-[#CBD6E6] bg-white px-2 text-xs font-medium text-[#071B38] focus:outline-none focus:ring-2 focus:ring-[#0B43A8]"
            >
              <option value="LK">Sri Lanka</option>
              <option value="CH">Switzerland</option>
              <option value="JP">Japan</option>
              <option value="US">United States</option>
              <option value="AE">UAE</option>
              <option value="GB">UK</option>
              <option value="SG">Singapore</option>
              <option value="TH">Thailand</option>
              <option value="HK">Hong Kong</option>
              <option value="IN">India</option>
              <option value="DE">Germany</option>
            </select>
          </div>
        </div>

        {/* Password + Confirm Password */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Password</label>
            <div className="relative">
              <Input
                className="h-9 pr-8"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#071B38]"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">
              Confirm password
            </label>
            <div className="relative">
              <Input
                className={`h-9 pr-8 ${
                  passwordsEntered
                    ? passwordsMatch
                      ? "border-[#16C784] focus-visible:ring-[#16C784]"
                      : "border-[#EA3943] focus-visible:ring-[#EA3943]"
                    : ""
                }`}
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#071B38]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {passwordsEntered && (
          <p
            className={`flex items-center gap-1 text-[11px] font-semibold ${
              passwordsMatch ? "text-[#087A60]" : "text-[#DC2626]"
            }`}
          >
            {passwordsMatch ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Passwords match
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                Passwords do not match
              </>
            )}
          </p>
        )}

        <label className="flex items-start gap-2 pt-0.5 cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded border-[#CBD6E6]"
            required
          />
          <span className="text-[11px] text-[#64748B]">
            I agree to the{" "}
            <Link href="/terms" className="font-medium text-[#0B43A8] hover:underline">
              Terms of Trade
            </Link>{" "}
            &amp;{" "}
            <Link href="/privacy" className="font-medium text-[#0B43A8] hover:underline">
              Privacy Policy
            </Link>
          </span>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/35 bg-[#FEE2E2] p-2.5 text-xs font-medium text-[#991B1B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          size="md"
          disabled={loading || (passwordsEntered && !passwordsMatch)}
          className="w-full bg-[#0B43A8] font-semibold text-white hover:bg-[#071B38] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Verification OTP...
            </>
          ) : (
            "Create Account & Send OTP"
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-[#64748B]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0B43A8] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
