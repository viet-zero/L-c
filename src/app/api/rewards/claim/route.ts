import { apiError, ApiFault, requireSameOrigin, requireUser } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request); await requireUser();
    throw new ApiFault("UNAVAILABLE", "Thưởng hoạt động trực tuyến chưa mở. Lì xì hằng ngày vẫn dùng được.", 503);
  } catch (error) { return apiError(error); }
}
