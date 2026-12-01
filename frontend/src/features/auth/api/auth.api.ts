import type {
  ActivateSellerShowroomInput,
  AuthResponsePayload,
  AuthUserProfile,
  LoginInput,
  RegisterInput,
  WorkspaceMode,
} from "@cgx/shared";
import { apiFetch } from "@/lib/api/client";

const BACKEND_OFFLINE_MSG =
  "Cannot reach CGX Backend API (port 4000). Please run `npm run dev` from the project root to start both frontend and backend.";

export async function apiRegisterUnified(input: RegisterInput): Promise<AuthResponsePayload> {
  try {
    const res = await apiFetch<AuthResponsePayload>("/auth/register", {
      method: "POST",
      body: input,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(BACKEND_OFFLINE_MSG);
    }
    throw err;
  }
}

export async function apiLoginUnified(input: LoginInput): Promise<AuthResponsePayload> {
  try {
    const res = await apiFetch<AuthResponsePayload>("/auth/login", {
      method: "POST",
      body: input,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(BACKEND_OFFLINE_MSG);
    }
    throw err;
  }
}

export async function apiSwitchWorkspaceMode(
  mode: WorkspaceMode,
  accessToken: string
): Promise<AuthUserProfile> {
  try {
    const res = await apiFetch<{ user: AuthUserProfile }>("/auth/mode", {
      method: "PATCH",
      body: { mode },
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.user;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(BACKEND_OFFLINE_MSG);
    }
    throw err;
  }
}

export async function apiActivateSellerShowroom(
  input: ActivateSellerShowroomInput,
  accessToken: string
): Promise<AuthUserProfile> {
  try {
    const res = await apiFetch<{ user: AuthUserProfile }>("/auth/activate-seller", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.user;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(BACKEND_OFFLINE_MSG);
    }
    throw err;
  }
}
