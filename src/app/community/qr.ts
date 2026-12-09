const size=33;
const multiply=(a:number,b:number)=>{let out=0;for(let i=7;i>=0;i--){out=(out<<1)^((out>>>7)*0x11d);if(((b>>>i)&1)!==0)out^=a;}return out&255;};
function errorCorrection(data:number[],degree=20){let generator=[1];for(let i=0;i<degree;i++){const next=Array(generator.length+1).fill(0) as number[];for(let j=0;j<generator.length;j++){next[j]^=generator[j];let root=1;for(let n=0;n<i;n++)root=multiply(root,2);next[j+1]^=multiply(generator[j],root);}generator=next;}const work=[...data,...Array(degree).fill(0)];for(let i=0;i<data.length;i++){const factor=work[i];if(factor)for(let j=0;j<generator.length;j++)work[i+j]^=multiply(generator[j],factor);}return work.slice(data.length);}
function formatBits(mask:number){const data=(1<<3)|mask;let rem=data<<10;for(let i=14;i>=10;i--)if((rem>>>i)&1)rem^=0x537<<(i-10);return ((data<<10)|rem)^0x5412;}
export function qrMatrix(payload:string){
 const bytes=Array.from(new TextEncoder().encode(payload));if(bytes.length>78)throw new RangeError('QR payload exceeds version 4-L capacity.');
 const bits:number[]=[];const append=(n:number,width:number)=>{for(let i=width-1;i>=0;i--)bits.push((n>>>i)&1);};
 append(4,4);append(bytes.length,8);for(const byte of bytes)append(byte,8);for(let i=0;i<Math.min(4,640-bits.length);i++)bits.push(0);while(bits.length%8)bits.push(0);
 const data:number[]=[];for(let i=0;i<bits.length;i+=8){let value=0;for(let j=0;j<8;j++)value=(value<<1)|bits[i+j];data.push(value);}for(let pad=0;data.length<80;pad++)data.push(pad%2===0?0xec:0x11);
 const codewords=[...data,...errorCorrection(data)];const matrix=Array.from({length:size},()=>Array(size).fill(false) as boolean[]);const fn=Array.from({length:size},()=>Array(size).fill(false) as boolean[]);const set=(r:number,c:number,v:boolean)=>{if(r>=0&&r<size&&c>=0&&c<size){matrix[r][c]=v;fn[r][c]=true;}};
 for(const [top,left] of [[0,0],[0,size-7],[size-7,0]])for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){const r=top+dr,c=left+dc;if(r<0||r>=size||c<0||c>=size)continue;const on=dr>=0&&dr<=6&&dc>=0&&dc<=6&&(dr===0||dr===6||dc===0||dc===6||(dr>=2&&dr<=4&&dc>=2&&dc<=4));set(r,c,on);}
 for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)set(26+dr,26+dc,Math.max(Math.abs(dr),Math.abs(dc))!==1);
 for(let i=8;i<size-8;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
 const mask=0,format=formatBits(mask);for(let i=0;i<=5;i++)set(8,i,((format>>>i)&1)!==0);set(8,7,((format>>>6)&1)!==0);set(8,8,((format>>>7)&1)!==0);set(7,8,((format>>>8)&1)!==0);for(let i=9;i<15;i++)set(14-i,8,((format>>>i)&1)!==0);
 for(let i=0;i<8;i++)set(8,size-1-i,((format>>>i)&1)!==0);for(let i=8;i<15;i++)set(size-15+i,8,((format>>>i)&1)!==0);set(size-8,8,true);
 let bitIndex=0,up=true;for(let right=size-1;right>=1;right-=2){if(right===6)right--;for(let step=0;step<size;step++){const r=up?size-1-step:step;for(let c=right;c>=right-1;c--){if(fn[r][c])continue;const source=bitIndex<codewords.length*8?((codewords[bitIndex>>>3]>>>(7-(bitIndex&7)))&1)!==0:false;matrix[r][c]=source!==((r+c)%2===0);bitIndex++;}}up=!up;}
 return matrix;
}
