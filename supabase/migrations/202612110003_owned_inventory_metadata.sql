-- Owners may read labels for their non-sale collectibles; other disabled products remain private.
create policy loc_read_owned_catalog on public.loc_item_catalog
 for select to authenticated using (
  exists(select 1 from public.loc_inventory i
   where i.player_id=(select auth.uid()) and i.item_id=loc_item_catalog.item_id and i.quantity>0)
 );
