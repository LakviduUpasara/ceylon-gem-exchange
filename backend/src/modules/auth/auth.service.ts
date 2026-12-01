import { randomUUID } from "node:crypto";
import type {
  ActivateSellerShowroomInput,
  AuthResponsePayload,
  AuthUserProfile,
  LoginInput,
  RegisterInput,
  SellerWorkspaceSummary,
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

function slugifyBusinessName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = randomUUID().slice(0, 4);
  return `${base || "ceylon-gems"}-${suffix}`;
}

// Local cryptographic dev store (used cleanly when Supabase credentials are not configured yet)
const localUsersById = new Map<string, StoredLocalUser>();
const localUserIdByEmail = new Map<string, string>();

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
        countryCode: "LK",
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
        countryCode: "LK",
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
        countryCode: "LK",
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

export async function registerUnifiedAccount(input: RegisterInput): Promise<AuthResponsePayload> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const anon = createSupabaseAnonClient();

    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: normalizedEmail,
      password: input.password,
      email_confirm: true,
      app_metadata: { platform_role: "buyer" },
      user_metadata: {
        first_name: input.firstName,
        last_name: input.lastName,
        country_code: input.countryCode,
      },
    });

    if (createErr || !created.user) {
      throw new AppError(
        "CONFLICT",
        createErr?.message ?? "An account with this email already exists",
        409
      );
    }

    const userId = created.user.id;
    const initialMode: WorkspaceMode = input.enableSellerShowroom ? "seller" : "buyer";

    await admin.from("profiles").insert({
      id: userId,
      email: normalizedEmail,
      first_name: input.firstName,
      last_name: input.lastName,
      country_code: input.countryCode,
      platform_role: "buyer",
      active_mode: initialMode,
    });

    let sellerBusiness: SellerWorkspaceSummary | null = null;
    if (input.enableSellerShowroom && input.businessName && input.city) {
      const slug = slugifyBusinessName(input.businessName);
      const { data: biz } = await admin
        .from("seller_businesses")
        .insert({
          owner_user_id: userId,
          slug,
          business_name: input.businessName,
          city: input.city,
          ngja_license: input.ngjaLicense || null,
          kyb_status: "pending",
        })
        .select("id, slug, business_name, city, ngja_license, kyb_status")
        .single();

      if (biz) {
        await admin.from("business_memberships").insert({
          business_id: biz.id,
          user_id: userId,
          role_name: "owner",
          is_owner: true,
        });
        sellerBusiness = {
          businessId: biz.id,
          slug: biz.slug,
          businessName: biz.business_name,
          city: biz.city,
          ngjaLicense: biz.ngja_license,
          kybStatus: biz.kyb_status,
        };
      }
    }

    const signInRes = anon
      ? await anon.auth.signInWithPassword({ email: normalizedEmail, password: input.password })
      : null;

    const accessToken =
      signInRes?.data.session?.access_token ??
      signLocalAccessToken({ sub: userId, email: normalizedEmail, role: "buyer" });

    return {
      user: {
        id: userId,
        email: normalizedEmail,
        firstName: input.firstName,
        lastName: input.lastName,
        countryCode: input.countryCode,
        platformRole: "buyer",
        canBuy: true,
        activeMode: initialMode,
        sellerBusiness,
      },
      accessToken,
      authProvider: "supabase",
    };
  }

  // Local cryptographic dev mode
  if (localUserIdByEmail.has(normalizedEmail)) {
    throw new AppError("CONFLICT", "An account with this email already exists. Please sign in.", 409);
  }

  const userId = `usr-${randomUUID().slice(0, 8)}`;
  const sellerBusiness: SellerWorkspaceSummary | null =
    input.enableSellerShowroom && input.businessName && input.city
      ? {
          businessId: `biz-${randomUUID().slice(0, 8)}`,
          slug: slugifyBusinessName(input.businessName),
          businessName: input.businessName,
          city: input.city,
          ngjaLicense: input.ngjaLicense || null,
          kybStatus: "pending",
        }
      : null;

  const profile: AuthUserProfile = {
    id: userId,
    email: normalizedEmail,
    firstName: input.firstName,
    lastName: input.lastName,
    countryCode: input.countryCode,
    platformRole: "buyer",
    canBuy: true,
    activeMode: sellerBusiness ? "seller" : "buyer",
    sellerBusiness,
  };

  localUsersById.set(userId, {
    profile,
    passwordHash: hashPassword(input.password),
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

export async function loginUnifiedAccount(input: LoginInput): Promise<AuthResponsePayload> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const anon = createSupabaseAnonClient();
    const admin = createSupabaseAdminClient();
    if (!anon) {
      throw new AppError("INTERNAL_ERROR", "Supabase client unavailable", 500);
    }

    const { data, error } = await anon.auth.signInWithPassword({
      email: normalizedEmail,
      password: input.password,
    });

    if (error || !data.user || !data.session) {
      throw new AppError("UNAUTHORIZED", "Invalid email address or password", 401);
    }

    const profile = await getUserProfileById(data.user.id, admin);
    return {
      user: profile,
      accessToken: data.session.access_token,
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
    const admin = adminClient ?? createSupabaseAdminClient();
    const { data: row, error } = await admin
      .from("profiles")
      .select("id, email, first_name, last_name, country_code, platform_role, active_mode")
      .eq("id", userId)
      .single();

    if (error || !row) {
      throw new AppError("NOT_FOUND", "User profile not found", 404);
    }

    const { data: biz } = await admin
      .from("seller_businesses")
      .select("id, slug, business_name, city, ngja_license, kyb_status")
      .eq("owner_user_id", userId)
      .maybeSingle();

    return {
      id: row.id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      countryCode: row.country_code,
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
            kybStatus: biz.kyb_status,
          }
        : null,
    };
  }

  const record = localUsersById.get(userId);
  if (!record) {
    throw new AppError("NOT_FOUND", "User profile not found", 404);
  }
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
    const admin = createSupabaseAdminClient();
    await admin.from("profiles").update({ active_mode: mode }).eq("id", userId);
    return { ...current, activeMode: mode };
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
        kyb_status: "pending",
      })
      .select("id, slug, business_name, city, ngja_license, kyb_status")
      .single();

    if (error || !biz) {
      throw new AppError("INTERNAL_ERROR", "Unable to create Seller Showroom", 500);
    }

    await admin.from("business_memberships").insert({
      business_id: biz.id,
      user_id: userId,
      role_name: "owner",
      is_owner: true,
    });
    await admin.from("profiles").update({ active_mode: "seller" }).eq("id", userId);

    return {
      ...current,
      activeMode: "seller",
      sellerBusiness: {
        businessId: biz.id,
        slug: biz.slug,
        businessName: biz.business_name,
        city: biz.city,
        ngjaLicense: biz.ngja_license,
        kybStatus: biz.kyb_status,
      },
    };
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
    kybStatus: "pending",
  };

  record.profile = {
    ...record.profile,
    activeMode: "seller",
    sellerBusiness,
  };

  return record.profile;
}
