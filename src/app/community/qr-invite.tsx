"use client";
import { useEffect, useMemo, useState } from "react";
import { qrMatrix } from "./qr";
import styles from "./community.module.css";
export default function QrInvite({playerId}:{playerId:string}){const [value,setValue]=useState(playerId);useEffect(()=>setValue(`${window.location.origin}/community?add=${playerId}`),[playerId]);const matrix=useMemo(()=>{try{return qrMatrix(value)}catch{return qrMatrix(playerId)}},[playerId,value]);let path='';for(let r=0;r<matrix.length;r++)for(let c=0;c<matrix.length;c++)if(matrix[r][c])path+=`M${c+4} ${r+4}h1v1h-1z`;return <figure className={styles.qr}><svg role="img" aria-label={`Mã QR kết bạn ${playerId}`} viewBox="0 0 41 41" shapeRendering="crispEdges"><rect width="41" height="41" fill="white"/><path d={path} fill="#241c35"/></svg><figcaption>Quét để mở lời mời · ID {playerId}</figcaption></figure>}
