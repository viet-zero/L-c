"use client";
import { useEffect, useState } from "react";
import styles from "../../community/community.module.css";
type Profile = { id: string; displayName: string; avatarId: string; progress: Record<string, unknown>; inventory: {item_id:string;name:string;category:string;quantity:number}[] };
export default function PublicSpace({ publicId }: { publicId: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void fetch(`/api/public-profile/${encodeURIComponent(publicId)}`, { cache: "no-store" }).then(async response => {
    const result = await response.json(); if (!response.ok) throw new Error(result?.error?.message ?? "Không thể mở không gian này."); setProfile(result.profile);
  }).catch(reason => setError(reason instanceof Error ? reason.message : "Không thể mở không gian này.")); }, [publicId]);
  return <main className={styles.page}><header className={styles.header}><a href="/community">← Cộng đồng</a><div><p>KHÔNG GIAN XUÂN</p><h1>{profile?.displayName ?? "Góc du xuân"}</h1></div><a href="/">Về làng ↗</a></header>
    {error ? <p className={styles.notice} role="alert">{error}</p> : !profile ? <p className={styles.notice} role="status">Đang mở không gian…</p> : <section className={styles.card}>
      <p>Mã người chơi · {profile.id}</p><h2>Dấu xuân đã lưu</h2><p>{Array.isArray(profile.progress.visited) ? profile.progress.visited.length : 0} điểm đã ghé</p>
      <h2>Bộ sưu tập</h2><p>{Object.keys((profile.progress.fish ?? {}) as object).length} loài cá đã gặp</p>
      <p>{Array.isArray(profile.progress.fortunes)?profile.progress.fortunes.length:0} quẻ · {Array.isArray(profile.progress.wishes)?profile.progress.wishes.length:0} lời chúc · {String(profile.progress.petName??"Bé Mùi")}</p>
      {Array.isArray(profile.progress.treasures) && <div className={styles.grid}>{profile.progress.treasures.map((item, index) => <article className={styles.product} key={`${item}-${index}`}><b>{String(item)}</b></article>)}</div>}
      <div className={styles.grid}>{(profile.inventory??[]).map(item=><article className={styles.product} key={item.item_id}><b>{item.name}</b><small>{item.category} · ×{item.quantity}</small></article>)}</div>
      {Array.isArray(profile.progress.wishes) && profile.progress.wishes.map((wish,index) => { const item=wish as {place?:string;text?:string}; return <article className={styles.friend} key={index}><b>{item.place}</b><span>{item.text}</span></article>; })}
    </section>}
  </main>;
}
