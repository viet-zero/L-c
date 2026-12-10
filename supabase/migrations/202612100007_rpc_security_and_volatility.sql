-- Trigger functions run through their trusted trigger bindings, not as Data API RPCs.
-- Keep all published migrations immutable; remove inherited PUBLIC/client EXECUTE.
revoke all on function
  public.loc_enqueue_friend_events(),
  public.loc_enqueue_item_gift(),
  public.loc_enqueue_reward_events(),
  public.loc_enqueue_transfer_events()
from public, anon, authenticated;

-- JSON conversion helpers are STABLE; do not promise stronger planner guarantees.
alter function public.loc_merge_progress(jsonb, jsonb) stable;
