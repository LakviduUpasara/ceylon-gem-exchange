import { randomInt, randomUUID } from "node:crypto";
import type {
  ActivateSellerShowroomInput,
  AuthResponsePayload,
  AuthUserProfile,
  CompleteProfileInput,
  LoginInput,
  OAuthExchangeInput,
  RegisterInput,
  RegisterResponsePayload,
  ResendEmailOtpInput,
  SellerWorkspaceSummary,
  VerifyEmailOtpInput,
  WorkspaceMode,
} from "@cgx/shared";
import { AppError } from "@/core/errors/app-error";
import {
  createSupabaseAdminClient,
  createSupabaseAnonClient,
} from "@/infrastructure/supabase/client";
import { hashPassword, signLocalAccessToken, verifyPassword } from "@/modules/auth/token";

interface StoredLocalUser {
  profile: AuthUserProfile;
  passwordHash: string;
}

interface PendingLocalSignup {
  input: RegisterInput;
  otp: string;
  expiresAt: number;
}

function slugifyBusinessName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = randomUUID().slice(0, 4);
  return `${base || "ceylon-gems"}-${suffix}`;
}

function generateSixDigitOtp(): string {
  return String(randomInt(100000, 1000000));
}

// Local cryptographic dev store (used cleanly when Supabase credentials are not configured yet)
const localUsersById = new Map<string, StoredLocalUser>();
const localUserIdByEmail = new Map<string, string>();
const pendingLocalSignups = new Map<string, PendingLocalSignup>();

// Sub-2ms short-TTL server profile cache (invalidated immediately on any write)
const supabaseProfileCache = new Map<string, { profile: AuthUserProfile; expiresAt: number }>();
const PROFILE_CACHE_TTL_MS = 60_000;

function setCachedSupabaseProfile(profile: AuthUserProfile) {
  supabaseProfileCache.set(profile.id, {
    profile,
    expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
  });
}

function getCachedSupabaseProfile(userId: string): AuthUserProfile | null {
  const entry = supabaseProfileCache.get(userId);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    supabaseProfileCache.delete(userId);
    return null;
  }
  return entry.profile;
}

function seedLocalDevAccounts() {
  if (localUsersById.size > 0) return;

  const seeds: { password: string; profile: AuthUserProfile }[] = [
    {
      password: "Dealer@1234",
      profile: {
        id: "usr-dealer-ratna-crown",
        email: "dealer@cgx.lk",
        firstName: "Nalin",
        lastName: "Jayasinghe",
        phoneNumber: "+94 77 450 8821",
        addressLine: "No. 42, Main Gem Street",
        addressLine2: "Ratna Crown Plaza, 2nd Floor",
        addressLine3: "Near Gem Market Square",
        city: "Ratnapura",
        stateProvince: "Sabaragamuwa",
        postalCode: "70000",
        countryCode: "LK",
        onboardingCompleted: true,
        platformRole: "buyer",
        canBuy: true,
        activeMode: "seller",
        sellerBusiness: {
          businessId: "biz-ratna-crown",
          slug: "ratna-crown-gems",
          businessName: "Ratna Crown Gems",
          city: "Ratnapura, Sri Lanka",
          ngjaLicense: "NGJA-EXP-7804",
          kybStatus: "verified",
        },
      },
    },
    {
      password: "Buyer@1234",
      profile: {
        id: "usr-buyer-kasun",
        email: "buyer@cgx.lk",
        firstName: "Kasun",
        lastName: "Perera",
        phoneNumber: "+94 71 234 5678",
        addressLine: "18/2 Galle Road",
        addressLine2: "Suite 4B",
        addressLine3: "Kollupitiya",
        city: "Colombo",
        stateProvince: "Western",
        postalCode: "00300",
        countryCode: "LK",
        onboardingCompleted: true,
        platformRole: "buyer",
        canBuy: true,
        activeMode: "buyer",
        sellerBusiness: null,
      },
    },
    {
      password: "Admin@1234",
      profile: {
        id: "usr-admin-cgx",
        email: "admin@cgx.lk",
        firstName: "Lakvidu",
        lastName: "Admin",
        phoneNumber: "+94 77 900 1122",
        addressLine: "CGX Exchange Tower, Level 18",
        addressLine2: "World Trade Center, Echelon Square",
        addressLine3: "Colombo Fort",
        city: "Colombo",
        stateProvince: "Western",
        postalCode: "00100",
        countryCode: "LK",
        onboardingCompleted: true,
        platformRole: "admin",
        canBuy: true,
        activeMode: "buyer",
        sellerBusiness: null,
      },
    },
  ];

  for (const seed of seeds) {
    localUsersById.set(seed.profile.id, {
      profile: seed.profile,
      passwordHash: hashPassword(seed.password),
    });
    localUserIdByEmail.set(seed.profile.email.toLowerCase(), seed.profile.id);
  }
}

seedLocalDevAccounts();

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function isSchemaOrPermissionError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42501" ||
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205"
  );
}

function buildProfileFromSupabaseAuthMetadata(params: {
  id: string;
  email: string;
  meta: Record<string, unknown>;
  fallbackFirstName?: string;
  fallbackLastName?: string;
  fallbackCountryCode?: string;
}): AuthUserProfile {
  const m = params.meta;
  const fullName = String(m.full_name ?? m.name ?? "").trim();
  const [splitFirst, ...splitRest] = fullName ? fullName.split(/\s+/) : ["CGX", "Member"];
  const firstName = String(
    m.given_name ?? m.first_name ?? params.fallbackFirstName ?? splitFirst ?? "CGX"
  );
  const lastName = String(
    m.family_name ??
      m.last_name ??
      params.fallbackLastName ??
      (splitRest.join(" ") || "Member")
  );
  const phoneNumber = typeof m.phone_number === "string" && m.phone_number.trim() ? m.phone_number.trim() : null;
  const addressLine = typeof m.address_line === "string" && m.address_line.trim() ? m.address_line.trim() : null;
  const addressLine2 = typeof m.address_line_2 === "string" && m.address_line_2.trim() ? m.address_line_2.trim() : null;
  const addressLine3 = typeof m.address_line_3 === "string" && m.address_line_3.trim() ? m.address_line_3.trim() : null;
  const city = typeof m.city === "string" && m.city.trim() ? m.city.trim() : null;
  const stateProvince = typeof m.state_province === "string" && m.state_province.trim() ? m.state_province.trim() : null;
  const postalCode = typeof m.postal_code === "string" && m.postal_code.trim() ? m.postal_code.trim() : null;
  const onboardingCompleted =
    Boolean(m.onboarding_completed) || Boolean(phoneNumber && addressLine && city);
  const sellerBusiness =
    m.seller_business && typeof m.seller_business === "object"
      ? (m.seller_business as SellerWorkspaceSummary)
      : null;
  const activeMode: WorkspaceMode =
    sellerBusiness && m.active_mode === "seller" ? "seller" : "buyer";
  const platformRole =
    m.platform_role === "admin" || m.platform_role === "super_admin" ? m.platform_role : "buyer";

  return {
    id: params.id,
    email: params.email.toLowerCase(),
    firstName,
    lastName,
    phoneNumber,
    addressLine,
    addressLine2,
    addressLine3,
    city,
    stateProvince,
    postalCode,
    countryCode: String(m.country_code ?? params.fallbackCountryCode ?? "LK"),
    onboardingCompleted,
    platformRole,
    canBuy: true,
    activeMode,
    sellerBusiness,
  };
}

async function ensureSupabaseProfileRow(params: {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  authMeta?: Record<string, unknown>;
}): Promise<AuthUserProfile> {
  const admin = createSupabaseAdminClient();

  const { data: existing, error: selectError } = await admin
    .from("profiles")
    .select(
      "id, email, first_name, last_name, phone_number, address_line, address_line_2, address_line_3, city, state_province, postal_code, country_code, platform_role, active_mode, onboarding_completed"
    )
    .eq("id", params.userId)
    .maybeSingle();

  if (selectError) {
    if (isSchemaOrPermissionError(selectError)) {
      const { data: authData } = await admin.auth.admin.getUserById(params.userId);
      const mergedMeta = {
        ...(params.authMeta ?? {}),
        ...((authData.user?.user_metadata as Record<string, unknown> | undefined) ?? {}),
      };
      return buildProfileFromSupabaseAuthMetadata({
        id: params.userId,
        email: authData.user?.email ?? params.email,
        meta: mergedMeta,
        fallbackFirstName: params.firstName,
        fallbackLastName: params.lastName,
        fallbackCountryCode: params.countryCode,
      });
    }
    throw new AppError("INTERNAL_ERROR", `Database profile lookup failed: ${selectError.message}`, 500);
  }

  if (!existing) {
    const meta = params.authMeta ?? {};
    const phone = typeof meta.phone_number === "string" ? meta.phone_number : null;
    const addr = typeof meta.address_line === "string" ? meta.address_line : null;
    const addr2 = typeof meta.address_line_2 === "string" ? meta.address_line_2 : null;
    const addr3 = typeof meta.address_line_3 === "string" ? meta.address_line_3 : null;
    const cityVal = typeof meta.city === "string" ? meta.city : null;
    const stateVal = typeof meta.state_province === "string" ? meta.state_province : null;
    const postalVal = typeof meta.postal_code === "string" ? meta.postal_code : null;
    const onboarded = Boolean(meta.onboarding_completed) || Boolean(phone && addr && cityVal);

    const { error: upsertError } = await admin.from("profiles").upsert(
      {
        id: params.userId,
        email: params.email.toLowerCase(),
        first_name: params.firstName || "CGX",
        last_name: params.lastName || "Member",
        phone_number: phone,
        address_line: addr,
        address_line_2: addr2,
        address_line_3: addr3,
        city: cityVal,
        state_province: stateVal,
        postal_code: postalVal,
        country_code: params.countryCode || "LK",
        platform_role: "buyer",
        active_mode: "buyer",
        onboarding_completed: onboarded,
      },
      { onConflict: "id" }
    );

    if (upsertError) {
      if (isSchemaOrPermissionError(upsertError)) {
        const { data: authData } = await admin.auth.admin.getUserById(params.userId);
        return buildProfileFromSupabaseAuthMetadata({
          id: params.userId,
          email: authData.user?.email ?? params.email,
          meta: (authData.user?.user_metadata as Record<string, unknown> | undefined) ?? meta,
          fallbackFirstName: params.firstName,
          fallbackLastName: params.lastName,
          fallbackCountryCode: params.countryCode,
        });
      }
      throw new AppError(
        "INTERNAL_ERROR",
        `Failed to create user profile in Supabase: ${upsertError.message}`,
        500
      );
    }
  }

  return getUserProfileById(params.userId, admin);
}

export async function registerUnifiedAccount(
  input: RegisterInput
): Promise<RegisterResponsePayload> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    if (!anon) {
      throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
    }

    const { data, error } = await anon.auth.signUp({
      email: normalizedEmail,
      password: input.password,
      options: {
        data: {
          first_name: input.firstName,
          last_name: input.lastName,
          country_code: input.countryCode,
        },
      },
    });

    if (error) {
      throw new AppError("BAD_REQUEST", error.message, 400);
    }

    // Supabase returns an empty identities array when email already exists and confirmation is enabled
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new AppError(
        "CONFLICT",
        "An account with this email already exists. Please sign in instead.",
        409
      );
    }

    // If Supabase project has Confirm Email disabled, session is already active
    if (data.user && data.session) {
      const profile = await ensureSupabaseProfileRow({
        userId: data.user.id,
        email: normalizedEmail,
        firstName: input.firstName,
        lastName: input.lastName,
        countryCode: input.countryCode,
      });

      const sessionToken = signLocalAccessToken({
        sub: profile.id,
        email: profile.email,
        role: profile.platformRole,
      });

      return {
        requiresEmailVerification: false,
        email: normalizedEmail,
        message: "Account created and signed in.",
        session: {
          user: profile,
          accessToken: sessionToken,
          authProvider: "supabase",
        },
      };
    }

    return {
      requiresEmailVerification: true,
      email: normalizedEmail,
      message: `We sent a 6-digit verification code to ${normalizedEmail}. Enter it below to activate your CGX account.`,
    };
  }

  // Local cryptographic dev mode (supports full OTP flow in local tests)
  if (localUserIdByEmail.has(normalizedEmail)) {
    throw new AppError("CONFLICT", "An account with this email already exists. Please sign in.", 409);
  }

  const otp = generateSixDigitOtp();
  pendingLocalSignups.set(normalizedEmail, {
    input: { ...input, email: normalizedEmail },
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  return {
    requiresEmailVerification: true,
    email: normalizedEmail,
    message: `Verification code sent to ${normalizedEmail}.`,
    devOtpPreview: otp,
  };
}

export async function verifyEmailSignupOtp(
  input: VerifyEmailOtpInput
): Promise<AuthResponsePayload> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    if (!anon) {
      throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
    }

    const { data, error } = await anon.auth.verifyOtp({
      email: normalizedEmail,
      token: input.otp,
      type: "signup",
    });

    if (error || !data.user || !data.session) {
      throw new AppError(
        "UNAUTHORIZED",
        error?.message ?? "Invalid or expired 6-digit verification code",
        401
      );
    }

    const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const profile = await ensureSupabaseProfileRow({
      userId: data.user.id,
      email: data.user.email ?? normalizedEmail,
      firstName: String(meta.first_name ?? "CGX"),
      lastName: String(meta.last_name ?? "Member"),
      countryCode: String(meta.country_code ?? "LK"),
      authMeta: meta,
    });

    const sessionToken = signLocalAccessToken({
      sub: profile.id,
      email: profile.email,
      role: profile.platformRole,
    });

    return {
      user: profile,
      accessToken: sessionToken,
      authProvider: "supabase",
    };
  }

  // Local dev OTP verification
  const pending = pendingLocalSignups.get(normalizedEmail);
  if (!pending) {
    throw new AppError("NOT_FOUND", "No pending verification found for this email", 404);
  }
  if (pending.expiresAt < Date.now()) {
    pendingLocalSignups.delete(normalizedEmail);
    throw new AppError("UNAUTHORIZED", "Verification code expired. Please request a new code.", 401);
  }
  if (pending.otp !== input.otp) {
    throw new AppError("UNAUTHORIZED", "Invalid 6-digit verification code. Please try again.", 401);
  }

  pendingLocalSignups.delete(normalizedEmail);
  const { input: reg } = pending;
  const userId = `usr-${randomUUID().slice(0, 8)}`;

  const sellerBusiness: SellerWorkspaceSummary | null =
    reg.enableSellerShowroom && reg.businessName && reg.city
      ? {
          businessId: `biz-${randomUUID().slice(0, 8)}`,
          slug: slugifyBusinessName(reg.businessName),
          businessName: reg.businessName,
          city: reg.city,
          ngjaLicense: reg.ngjaLicense || null,
          kybStatus: "pending",
        }
      : null;

  const profile: AuthUserProfile = {
    id: userId,
    email: normalizedEmail,
    firstName: reg.firstName,
    lastName: reg.lastName,
    phoneNumber: null,
    addressLine: null,
    addressLine2: null,
    addressLine3: null,
    city: null,
    stateProvince: null,
    postalCode: null,
    countryCode: reg.countryCode,
    onboardingCompleted: false,
    platformRole: "buyer",
    canBuy: true,
    activeMode: sellerBusiness ? "seller" : "buyer",
    sellerBusiness,
  };

  localUsersById.set(userId, {
    profile,
    passwordHash: hashPassword(reg.password),
  });
  localUserIdByEmail.set(normalizedEmail, userId);

  const accessToken = signLocalAccessToken({
    sub: profile.id,
    email: profile.email,
    role: profile.platformRole,
  });

  return {
    user: profile,
    accessToken,
    authProvider: "local_dev",
  };
}

export async function resendEmailSignupOtp(
  input: ResendEmailOtpInput
): Promise<{ email: string; message: string; devOtpPreview?: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    if (!anon) {
      throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
    }
    const { error } = await anon.auth.resend({
      type: "signup",
      email: normalizedEmail,
    });
    if (error) {
      throw new AppError("BAD_REQUEST", error.message, 400);
    }
    return {
      email: normalizedEmail,
      message: `A new 6-digit verification code has been sent to ${normalizedEmail}.`,
    };
  }

  const pending = pendingLocalSignups.get(normalizedEmail);
  if (!pending) {
    throw new AppError("NOT_FOUND", "No pending sign-up found for this email", 404);
  }
  const newOtp = generateSixDigitOtp();
  pending.otp = newOtp;
  pending.expiresAt = Date.now() + 10 * 60 * 1000;
  return {
    email: normalizedEmail,
    message: `A new verification code has been sent to ${normalizedEmail}.`,
    devOtpPreview: newOtp,
  };
}

export async function getGoogleOAuthUrl(redirectTo: string): Promise<{ url: string }> {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      "BAD_REQUEST",
      "Google OAuth requires Supabase credentials in backend/.env and Google provider enabled in Supabase Dashboard.",
      400
    );
  }
  const anon = createSupabaseAnonClient();
  if (!anon) {
    throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
  }

  const { data, error } = await anon.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) {
    throw new AppError(
      "BAD_REQUEST",
      error?.message ?? "Unable to initialize Google Sign-In. Enable Google provider in Supabase.",
      400
    );
  }

  return { url: data.url };
}

export async function exchangeOAuthAccessToken(
  input: OAuthExchangeInput
): Promise<AuthResponsePayload> {
  if (!isSupabaseConfigured()) {
    throw new AppError("BAD_REQUEST", "Supabase OAuth is not configured on this server.", 400);
  }
  const anon = createSupabaseAnonClient();
  if (!anon) {
    throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
  }

  const { data, error } = await anon.auth.getUser(input.accessToken);
  if (error || !data.user || !data.user.email) {
    throw new AppError("UNAUTHORIZED", "Invalid or expired Google sign-in token", 401);
  }

  const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = String(meta.full_name ?? meta.name ?? "").trim();
  const [splitFirst, ...splitRest] = fullName ? fullName.split(/\s+/) : ["CGX", "Member"];
  const firstName = String(meta.given_name ?? meta.first_name ?? splitFirst ?? "CGX");
  const lastName = String(meta.family_name ?? meta.last_name ?? (splitRest.join(" ") || "Member"));

  const profile = await ensureSupabaseProfileRow({
    userId: data.user.id,
    email: data.user.email,
    firstName,
    lastName,
    countryCode: String(meta.country_code ?? "LK"),
    authMeta: meta,
  });

  const sessionToken = signLocalAccessToken({
    sub: profile.id,
    email: profile.email,
    role: profile.platformRole,
  });

  return {
    user: profile,
    accessToken: sessionToken,
    authProvider: "supabase",
  };
}

export async function loginUnifiedAccount(input: LoginInput): Promise<AuthResponsePayload> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    if (!anon) {
      throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
    }

    const { data, error } = await anon.auth.signInWithPassword({
      email: normalizedEmail,
      password: input.password,
    });

    if (error || !data.user || !data.session) {
      throw new AppError(
        "UNAUTHORIZED",
        error?.message?.toLowerCase().includes("confirm")
          ? "Please verify your email address with the 6-digit OTP code before signing in."
          : "Invalid email address or password",
        401
      );
    }

    const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const profile = await ensureSupabaseProfileRow({
      userId: data.user.id,
      email: data.user.email ?? normalizedEmail,
      firstName: String(meta.first_name ?? "CGX"),
      lastName: String(meta.last_name ?? "Member"),
      countryCode: String(meta.country_code ?? "LK"),
      authMeta: meta,
    });

    const sessionToken = signLocalAccessToken({
      sub: profile.id,
      email: profile.email,
      role: profile.platformRole,
    });

    return {
      user: profile,
      accessToken: sessionToken,
      authProvider: "supabase",
    };
  }

  const userId = localUserIdByEmail.get(normalizedEmail);
  const record = userId ? localUsersById.get(userId) : null;
  if (!record || !verifyPassword(input.password, record.passwordHash)) {
    throw new AppError("UNAUTHORIZED", "Invalid email address or password", 401);
  }

  const accessToken = signLocalAccessToken({
    sub: record.profile.id,
    email: record.profile.email,
    role: record.profile.platformRole,
  });

  return {
    user: record.profile,
    accessToken,
    authProvider: "local_dev",
  };
}

export async function getUserProfileById(
  userId: string,
  adminClient?: ReturnType<typeof createSupabaseAdminClient>
): Promise<AuthUserProfile> {
  if (isSupabaseConfigured()) {
    if (!adminClient) {
      const cached = getCachedSupabaseProfile(userId);
      if (cached) return cached;
    }
    const admin = adminClient ?? createSupabaseAdminClient();
    const { data: row, error } = await admin
      .from("profiles")
      .select(
        "id, email, first_name, last_name, phone_number, address_line, address_line_2, address_line_3, city, state_province, postal_code, country_code, platform_role, active_mode, onboarding_completed"
      )
      .eq("id", userId)
      .single();

    if (error || !row) {
      if (isSchemaOrPermissionError(error)) {
        const { data: authData, error: authErr } = await admin.auth.admin.getUserById(userId);
        if (authErr || !authData.user || !authData.user.email) {
          throw new AppError("NOT_FOUND", "User profile not found", 404);
        }
        const metaProfile = buildProfileFromSupabaseAuthMetadata({
          id: authData.user.id,
          email: authData.user.email,
          meta: (authData.user.user_metadata as Record<string, unknown> | undefined) ?? {},
        });
        setCachedSupabaseProfile(metaProfile);
        return metaProfile;
      }
      throw new AppError("NOT_FOUND", "User profile not found", 404);
    }

    const { data: biz } = await admin
      .from("seller_businesses")
      .select(
        "id, slug, business_name, city, ngja_license, kyb_status, verification_type, br_number, business_legal_type, nic_number, legal_full_name"
      )
      .eq("owner_user_id", userId)
      .maybeSingle();

    const phoneNumber = row.phone_number ?? null;
    const addressLine = row.address_line ?? null;
    const addressLine2 = row.address_line_2 ?? null;
    const addressLine3 = row.address_line_3 ?? null;
    const city = row.city ?? null;
    const stateProvince = row.state_province ?? null;
    const postalCode = row.postal_code ?? null;
    const onboardingCompleted =
      Boolean(row.onboarding_completed) || Boolean(phoneNumber && addressLine && city);

    const hydrated: AuthUserProfile = {
      id: row.id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      phoneNumber,
      addressLine,
      addressLine2,
      addressLine3,
      city,
      stateProvince,
      postalCode,
      countryCode: row.country_code,
      onboardingCompleted,
      platformRole: row.platform_role,
      canBuy: true,
      activeMode: biz ? row.active_mode : "buyer",
      sellerBusiness: biz
        ? {
            businessId: biz.id,
            slug: biz.slug,
            businessName: biz.business_name,
            city: biz.city,
            ngjaLicense: biz.ngja_license,
            verificationType: biz.verification_type === "nic" ? "nic" : "br",
            brNumber: biz.br_number ?? null,
            businessLegalType: biz.business_legal_type ?? null,
            nicNumber: biz.nic_number ?? null,
            legalFullName: biz.legal_full_name ?? null,
            kybStatus: biz.kyb_status,
          }
        : null,
    };
    setCachedSupabaseProfile(hydrated);
    return hydrated;
  }

  const record = localUsersById.get(userId);
  if (!record) {
    throw new AppError("NOT_FOUND", "User profile not found", 404);
  }
  return record.profile;
}

export async function completeUserOnboardingProfile(
  userId: string,
  input: CompleteProfileInput
): Promise<AuthUserProfile> {
  const current = await getUserProfileById(userId);
  const addressLine2 = input.addressLine2?.trim() || null;
  const addressLine3 = input.addressLine3?.trim() || null;
  const stateProvince = input.stateProvince?.trim() || null;
  const postalCode = input.postalCode?.trim() || null;

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();

    // Always persist contact details into Supabase Auth user_metadata (resilient & permanent)
    const { data: existingAuth } = await admin.auth.admin.getUserById(userId);
    const existingMeta =
      (existingAuth.user?.user_metadata as Record<string, unknown> | undefined) ?? {};

    await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        phone_number: input.phoneNumber,
        address_line: input.addressLine,
        address_line_2: addressLine2,
        address_line_3: addressLine3,
        city: input.city,
        state_province: stateProvince,
        postal_code: postalCode,
        country_code: input.countryCode,
        onboarding_completed: true,
      },
    });

    // Also sync to public.profiles when PostgreSQL grants & columns are present
    const { error: dbErr } = await admin
      .from("profiles")
      .update({
        phone_number: input.phoneNumber,
        address_line: input.addressLine,
        address_line_2: addressLine2,
        address_line_3: addressLine3,
        city: input.city,
        state_province: stateProvince,
        postal_code: postalCode,
        country_code: input.countryCode,
        onboarding_completed: true,
      })
      .eq("id", userId);

    if (dbErr && !isSchemaOrPermissionError(dbErr)) {
      throw new AppError("INTERNAL_ERROR", `Failed to save profile details: ${dbErr.message}`, 500);
    }

    const updatedProfile: AuthUserProfile = {
      ...current,
      phoneNumber: input.phoneNumber,
      addressLine: input.addressLine,
      addressLine2,
      addressLine3,
      city: input.city,
      stateProvince,
      postalCode,
      countryCode: input.countryCode,
      onboardingCompleted: true,
    };
    setCachedSupabaseProfile(updatedProfile);
    return updatedProfile;
  }

  const record = localUsersById.get(userId);
  if (!record) {
    throw new AppError("NOT_FOUND", "User account not found", 404);
  }

  record.profile = {
    ...record.profile,
    phoneNumber: input.phoneNumber,
    addressLine: input.addressLine,
    addressLine2,
    addressLine3,
    city: input.city,
    stateProvince,
    postalCode,
    countryCode: input.countryCode,
    onboardingCompleted: true,
  };
  return record.profile;
}

export async function switchUserWorkspaceMode(
  userId: string,
  mode: WorkspaceMode
): Promise<AuthUserProfile> {
  const current = await getUserProfileById(userId);

  if (mode === "seller" && !current.sellerBusiness) {
    throw new AppError(
      "FORBIDDEN",
      "Activate your Seller Showroom first to switch into Seller Mode.",
      403
    );
  }

  if (isSupabaseConfigured()) {
    const updatedModeProfile: AuthUserProfile = { ...current, activeMode: mode };
    setCachedSupabaseProfile(updatedModeProfile);
    const admin = createSupabaseAdminClient();
    await Promise.allSettled([
      admin.from("profiles").update({ active_mode: mode }).eq("id", userId),
      admin.auth.admin.getUserById(userId).then(async ({ data: authData }) => {
        const existingMeta =
          (authData.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
        await admin.auth.admin.updateUserById(userId, {
          user_metadata: { ...existingMeta, active_mode: mode },
        });
      }),
    ]);
    return updatedModeProfile;
  }

  const record = localUsersById.get(userId);
  if (record) {
    record.profile = { ...record.profile, activeMode: mode };
    return record.profile;
  }
  return { ...current, activeMode: mode };
}

export async function activateSellerShowroomOnAccount(
  userId: string,
  input: ActivateSellerShowroomInput
): Promise<AuthUserProfile> {
  const current = await getUserProfileById(userId);

  if (current.sellerBusiness) {
    return switchUserWorkspaceMode(userId, "seller");
  }

  const slug = slugifyBusinessName(input.businessName);
  const verificationType = input.verificationType ?? "br";
  const brNumber = verificationType === "br" ? input.brNumber?.trim() || null : null;
  const businessLegalType =
    verificationType === "br" ? input.businessLegalType?.trim() || "Private Limited (Pvt Ltd)" : null;
  const nicNumber = verificationType === "nic" ? input.nicNumber?.trim() || null : null;
  const legalFullName = verificationType === "nic" ? input.legalFullName?.trim() || null : null;

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data: biz, error } = await admin
      .from("seller_businesses")
      .insert({
        owner_user_id: userId,
        slug,
        business_name: input.businessName,
        city: input.city,
        ngja_license: input.ngjaLicense || null,
        verification_type: verificationType,
        br_number: brNumber,
        business_legal_type: businessLegalType,
        nic_number: nicNumber,
        legal_full_name: legalFullName,
        kyb_status: "pending",
      })
      .select("id, slug, business_name, city, ngja_license, kyb_status")
      .single();

    if (error || !biz) {
      if (isSchemaOrPermissionError(error)) {
        const fallbackBiz: SellerWorkspaceSummary = {
          businessId: `biz-${randomUUID().slice(0, 8)}`,
          slug,
          businessName: input.businessName,
          city: input.city,
          ngjaLicense: input.ngjaLicense || null,
          verificationType,
          brNumber,
          businessLegalType,
          nicNumber,
          legalFullName,
          kybStatus: "pending",
        };
        const { data: authData } = await admin.auth.admin.getUserById(userId);
        const existingMeta =
          (authData.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
        await admin.auth.admin.updateUserById(userId, {
          user_metadata: {
            ...existingMeta,
            active_mode: "seller",
            seller_business: fallbackBiz,
          },
        });
        const upgradedFallback: AuthUserProfile = {
          ...current,
          activeMode: "seller",
          sellerBusiness: fallbackBiz,
        };
        setCachedSupabaseProfile(upgradedFallback);
        return upgradedFallback;
      }
      throw new AppError("INTERNAL_ERROR", "Unable to create Seller Showroom", 500);
    }

    await admin.from("business_memberships").insert({
      business_id: biz.id,
      user_id: userId,
      role_name: "owner",
      is_owner: true,
    });
    await admin.from("profiles").update({ active_mode: "seller" }).eq("id", userId);

    const sellerBusiness: SellerWorkspaceSummary = {
      businessId: biz.id,
      slug: biz.slug,
      businessName: biz.business_name,
      city: biz.city,
      ngjaLicense: biz.ngja_license,
      verificationType,
      brNumber,
      businessLegalType,
      nicNumber,
      legalFullName,
      kybStatus: biz.kyb_status,
    };

    const { data: authData } = await admin.auth.admin.getUserById(userId);
    const existingMeta =
      (authData.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
    await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        active_mode: "seller",
        seller_business: sellerBusiness,
      },
    });

    const upgradedProfile: AuthUserProfile = {
      ...current,
      activeMode: "seller",
      sellerBusiness,
    };
    setCachedSupabaseProfile(upgradedProfile);
    return upgradedProfile;
  }

  const record = localUsersById.get(userId);
  if (!record) {
    throw new AppError("NOT_FOUND", "User account not found", 404);
  }

  const sellerBusiness: SellerWorkspaceSummary = {
    businessId: `biz-${randomUUID().slice(0, 8)}`,
    slug,
    businessName: input.businessName,
    city: input.city,
    ngjaLicense: input.ngjaLicense || null,
    verificationType,
    brNumber,
    businessLegalType,
    nicNumber,
    legalFullName,
    kybStatus: "pending",
  };

  record.profile = {
    ...record.profile,
    activeMode: "seller",
    sellerBusiness,
  };

  return record.profile;
}
