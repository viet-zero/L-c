/** These IDs are part of existing guest saves. Do not rename or recycle them. */
export const locationIds = [
  "letters", "market", "lion", "lantern", "tree", "fishing", "fortune",
  "luck", "incense", "bau", "lim", "choi", "pet", "treasure",
] as const;

export type LocationId = typeof locationIds[number];
export type SceneId = LocationId;
export type ActivityId = LocationId;

export type Location = {
  id: LocationId;
  title: string;
  sceneId: SceneId;
  activityIds: readonly ActivityId[];
  enabled: boolean;
};
export type Hotspot = { locationId: LocationId; x: number; y: number; w: number; h: number };
export type VisualLayer = { id: string; kind: "background" | "foreground" | "lighting" | "effect"; asset?: string };
export type MapSkinManifest = {
  id: string;
  version: number;
  background: string;
  width: number;
  height: number;
  hotspots: readonly Hotspot[];
  layers: readonly VisualLayer[];
  audio: string | null;
};
export type SceneSkinManifest = {
  sceneId: SceneId;
  themeId: string;
  assets: readonly string[];
  layers: readonly VisualLayer[];
};
export type EnvironmentPhase = "morning" | "day" | "sunset" | "night";
export type EnvironmentState = {
  mode: "auto" | "manual";
  timezone: string;
  phase: EnvironmentPhase;
  blend: number;
  reducedMotion: boolean;
  audioEnabled: boolean;
};

export type InputMode = "tap" | "hold" | "swipe" | "shake" | "tilt" | "keyboard";
export type ActivityDefinition = {
  id: ActivityId;
  version: 1;
  sceneId: SceneId;
  inputModes: readonly InputMode[];
  rewardClass: "skill" | "quest" | "collection" | "leisure";
  rewardPolicy: "none" | "guest-collectible" | "guest-daily" | "skill-xu";
};
export type ActivityStart = { activityId: ActivityId; version: 1 };
export type ActivityFinish<Result> = { activityId: ActivityId; sessionId: string; result: Result };

export type Profile = { id: string; displayName: string };
export type AuthState =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "authenticated"; profile: Profile };

export type WalletBalance = { balance: number };
export type WalletTransfer = {
  receiverId: string;
  amount: number;
  idempotencyKey: string;
  message?: string;
};
export type WalletEntry = {
  id: string;
  amount: number;
  kind: "welcome" | "daily_envelope" | "transfer" | "gift" | "purchase" | "activity_reward";
  createdAt: string;
};
export type WalletHistory = { entries: WalletEntry[]; nextCursor: string | null };
export type WalletReceipt = { transferId: string; balance: number };

export type ApiErrorCode =
  | "AUTH_REQUIRED" | "FORBIDDEN" | "INVALID_INPUT" | "NOT_FOUND" | "INSUFFICIENT_BALANCE"
  | "DAILY_LIMIT" | "IDEMPOTENCY_CONFLICT" | "RATE_LIMITED" | "UNAVAILABLE" | "INTERNAL";
export type ApiResult<T> = { ok: true; data: T } |
  { ok: false; error: { code: ApiErrorCode; message: string; requestId: string } };

export type ClientEvent =
  | { type: "activity.completed"; activityId: ActivityId }
  | { type: "wallet.updated"; balance: number }
  | { type: "inventory.updated" }
  | { type: "scene.changed"; sceneId: SceneId | null };

export const guestAuth: AuthState = { status: "guest" };

export interface WalletClient {
  balance(): Promise<ApiResult<WalletBalance>>;
  history(cursor?: string): Promise<ApiResult<WalletHistory>>;
  transfer(input: WalletTransfer): Promise<ApiResult<WalletReceipt>>;
}

function unavailable<T>(): Promise<ApiResult<T>> {
  return Promise.resolve({
    ok: false,
    error: { code: "UNAVAILABLE", message: "Ví trực tuyến chưa được kết nối.", requestId: crypto.randomUUID() },
  });
}

/** Safe placeholder for development. It never credits or debits a wallet. */
export const unavailableWallet: WalletClient = {
  balance: unavailable,
  history: unavailable,
  transfer: unavailable,
};
