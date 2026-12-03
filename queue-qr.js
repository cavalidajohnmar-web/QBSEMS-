/* Tiny offline QR code generator (byte mode, error correction M, versions 1-10). window.qrSvg(text,px) -> <svg> string. No internet needed. */
(function(root){
const ECC=[10,16,26,18,24,16,18,22,22,26],BLK=[1,1,1,2,2,4,4,4,5,5];
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
const rs=(data,d)=>{let div=new Array(d).fill(0);div[d-1]=1;let r=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){div[j]=mul(div[j],r);if(j+1<d)div[j]^=div[j+1]}r=mul(r,2)}
 const res=new Array(d).fill(0);for(const b of data){const f=b^res.shift();res.push(0);div.forEach((c,i)=>res[i]^=mul(c,f))}return res};
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
function matrix(text){
 const bytes=[...unescape(encodeURIComponent(text))].map(c=>c.charCodeAt(0));let ver=1;
 for(;ver<=10;ver++){const cap=Math.floor(raw(ver)/8)-ECC[ver-1]*BLK[ver-1],cc=ver<10?8:16;if(4+cc+bytes.length*8<=cap*8)break}
 if(ver>10)throw new Error("text too long for QR");
 const cap=Math.floor(raw(ver)/8)-ECC[ver-1]*BLK[ver-1],cc=ver<10?8:16,bits=[];
 const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};put(4,4);put(bytes.length,cc);bytes.forEach(b=>put(b,8));
 put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(""),2));
 for(let p=0xEC;data.length<cap;p^=0xEC^0x11)data.push(p);
 // blocks + error correction, interleaved
 const nb=BLK[ver-1],el=ECC[ver-1],rw=Math.floor(raw(ver)/8),ns=nb-rw%nb,sl=Math.floor(rw/nb),blocks=[];
 for(let i=0,k=0;i<nb;i++){const dat=data.slice(k,k+sl-el+(i<ns?0:1));k+=dat.length;const e=rs(dat,el);if(i<ns)dat.push(0);blocks.push(dat.concat(e))}
 const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)all.push(b[i])});
 const size=ver*4+17,M=[],F=[];for(let i=0;i<size;i++){M.push(new Array(size).fill(false));F.push(new Array(size).fill(false))}
 const set=(x,y,d)=>{if(x>=0&&x<size&&y>=0&&y<size){M[y][x]=d;F[y][x]=true}};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(x+dx,y+dy,d!==2&&d!==4)}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 const na=ver>=2?Math.floor(ver/7)+2:0,pos=[];if(na){const step=ver===32?26:Math.ceil((ver*4+4)/(na*2-2))*2;pos.push(6);for(let p=size-7;pos.length<na;p-=step)pos.splice(1,0,p)}
 for(let i=0;i<na;i++)for(let j=0;j<na;j++){if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))continue;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(pos[i]+dx,pos[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 const fmt=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)!==0;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(size-1-i,8,g(i));for(let i=8;i<15;i++)set(8,size-15+i,g(i));set(8,size-8,true)};
 fmt(0);
 if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(ver<<12)|r;for(let i=0;i<18;i++){const t=((b>>>i)&1)!==0,a=size-11+i%3,c=Math.floor(i/3);set(a,c,t);set(c,a,t)}}
 // place data bits in the zigzag
 for(let i=0,right=size-1;right>=1;right-=2){if(right===6)right=5;for(let v=0;v<size;v++)for(let j=0;j<2;j++){const x=right-j,y=((right+1)&2)===0?size-1-v:v;if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)!==0;i++}}}
 // choose the mask with the fewest long runs
 const mf=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 let best=null,bs=1e9;
 for(let m=0;m<8;m++){const T=M.map(r=>r.slice());for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&mf[m](x,y))T[y][x]=!T[y][x];
  let sc=0;const run=l=>{let n=1;for(let i=1;i<=l.length;i++){if(i<l.length&&l[i]===l[i-1])n++;else{if(n>=5)sc+=n-2;n=1}}};
  for(let y=0;y<size;y++){run(T[y]);run(T.map(r=>r[y]))}
  if(sc<bs){bs=sc;best={m,T}}}
 const R=best.T;
 // draw final format bits for the chosen mask on top of the result
 const saveM=M.map(r=>r.slice());for(let y=0;y<size;y++)M[y]=R[y];fmt(best.m);
 return M}
root.qrMatrix=matrix;
root.qrSvg=function(text,px){const m=matrix(text),n=m.length,q=4;let d="";for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])d+="M"+(x+q)+" "+(y+q)+"h1v1h-1z";
 return'<svg xmlns="http://www.w3.org/2000/svg" width="'+(px||150)+'" height="'+(px||150)+'" viewBox="0 0 '+(n+2*q)+" "+(n+2*q)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'};
if(typeof module!=="undefined")module.exports={qrMatrix:matrix};
})(typeof window!=="undefined"?window:globalThis);
