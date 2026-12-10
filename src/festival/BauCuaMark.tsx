export type BauCuaAnimal = "Bầu" | "Cua" | "Tôm" | "Cá" | "Gà" | "Nai";

const animals: readonly BauCuaAnimal[] = ["Bầu", "Cua", "Tôm", "Cá", "Gà", "Nai"];

export default function BauCuaMark({ animal, size = 36 }: { animal: BauCuaAnimal; size?: number }) {
  if (!animals.includes(animal)) return null;
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" fill="none" focusable="false">
    {animal === "Bầu" && <>
      <path d="M31 16c-2-4 0-9 4-12 2 4 2 8 0 12 8-4 19 0 22 11 4 13-5 25-23 28C16 58 4 48 7 34c2-11 12-17 24-18Z" fill="#f4bd49" stroke="#76512d" strokeWidth="2.8" />
      <path d="M31 17c5-5 9-9 16-9M13 37c9 6 25 7 39-1M21 28c4-3 8-4 12-3" stroke="#ffe9a0" strokeWidth="3" strokeLinecap="round" />
      <path d="M25 48c3 3 8 4 12 2" stroke="#b63b35" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 15c-3-2-6-3-9-2 3-5 10-6 14-1" fill="#4d8b55" stroke="#315e3c" strokeWidth="2" />
    </>}
    {animal === "Cua" && <>
      <path d="M13 28 8 22l-1-9 9 3 6 8m29 4 5-6 1-9-9 3-6 8" fill="#db5c46" stroke="#793729" strokeWidth="3" strokeLinejoin="round" />
      <path d="M13 36 5 42m11 1-6 9m19-9v10m18-17 12 6m-11 1 7 9m-20-9v10" stroke="#a84936" strokeWidth="4" strokeLinecap="round" />
      <path d="M13 28c0-11 9-18 19-18s19 7 19 18v9c0 9-8 15-19 15s-19-6-19-15v-9Z" fill="#e96850" stroke="#793729" strokeWidth="3" />
      <path d="M22 28v-5m20 5v-5" stroke="#793729" strokeWidth="3" strokeLinecap="round" /><circle cx="22" cy="23" r="4" fill="#fff0c9"/><circle cx="42" cy="23" r="4" fill="#fff0c9"/><circle cx="23" cy="23" r="1.5" fill="#33252a"/><circle cx="41" cy="23" r="1.5" fill="#33252a"/>
    </>}
    {animal === "Tôm" && <>
      <path d="M15 14c10-6 25-4 33 5 9 10 3 25-9 29-12 4-25-2-26-12-1-7 5-12 11-12 7 0 13 4 16 9" stroke="#d66b5e" strokeWidth="11" strokeLinecap="round" />
      <path d="M15 14c10-6 25-4 33 5 9 10 3 25-9 29-12 4-25-2-26-12-1-7 5-12 11-12 7 0 13 4 16 9" stroke="#f3ad87" strokeWidth="6" strokeLinecap="round" />
      <path d="m15 14-7-7m10 5-2-9m-1 11-9-1m45 29 9 7-4-12m-8 11 2 9" stroke="#a64e46" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="14" cy="13" r="2" fill="#33252a" />
    </>}
    {animal === "Cá" && <>
      <path d="M8 32c8-12 20-17 34-11l13-8v38l-13-8C28 49 16 44 8 32Z" fill="#e6a846" stroke="#77512f" strokeWidth="3" strokeLinejoin="round" />
      <path d="m27 20 7-9 6 12m-13 21 7 9 6-12M10 32h-5" stroke="#9b6132" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="18" cy="29" r="2.4" fill="#30272a"/><path d="M27 27c5 2 5 8 0 10m9-14v18" stroke="#fff0bd" strokeWidth="2" strokeLinecap="round" />
    </>}
    {animal === "Gà" && <>
      <path d="M17 53c-7-5-8-18-4-27 5-12 20-16 30-8 8 7 10 19 4 28-6 8-21 11-30 7Z" fill="#f5d27d" stroke="#76512d" strokeWidth="3" />
      <path d="M27 18c-6-7-1-13 3-9 3-8 10-4 8 2 7-5 11 1 6 7" fill="#d94f3d" stroke="#793729" strokeWidth="2.5" />
      <path d="m46 28 12 5-12 6" fill="#e99a42" stroke="#76512d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="m18 34-9 2 8 5" fill="#df674e" stroke="#793729" strokeWidth="2"/><circle cx="43" cy="27" r="3.4" fill="#fff1ce"/><circle cx="44" cy="27" r="1.5" fill="#33252a"/>
      <path d="m25 54-3 6m14-6v6m-12 0h-7m19 0h7" stroke="#b77737" strokeWidth="3" strokeLinecap="round" />
    </>}
    {animal === "Nai" && <>
      <path d="M18 17 10 8m9 13L6 17m40 0 8-9m-9 13 13-4" stroke="#b78348" strokeWidth="4" strokeLinecap="round" />
      <path d="M17 22C17 13 24 9 32 9s15 4 15 13v16c0 10-7 17-15 17s-15-7-15-17V22Z" fill="#dca667" stroke="#77512f" strokeWidth="3" />
      <path d="M18 29 8 24l-2 17 12 4m28-16 10-5 2 17-12 4" fill="#e3ad78" stroke="#77512f" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 39c2 3 5 4 8 4s6-1 8-4" stroke="#80513a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="25" cy="27" r="2" fill="#33252a"/><circle cx="39" cy="27" r="2" fill="#33252a"/><path d="M29 35c1-3 5-3 6 0-1 2-2 3-3 3s-2-1-3-3Z" fill="#754334"/>
    </>}
  </svg>;
}
