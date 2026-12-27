// Half-open integer pixel bounds in the decoded reference frame. Right and bottom are exclusive.
export function checkZones(width,height,bars,pct,box) {
 const {left,top,right,bottom}=bars
 const {x,y,w,h}=box
 if(![width,height,left,top,right,bottom].every(Number.isSafeInteger)||
    width<1||height<1||[left,top,right,bottom].some(v=>v<0)||left+right>=width||top+bottom>=height)return {error:'bars'}
 const active={x:left,y:top,w:width-left-right,h:height-top-bottom}
 if(!(Number.isFinite(pct)&&pct>=0&&pct<=25&&Math.abs(Math.round(pct*10)-pct*10)<1e-6))return {error:'percent',active}
 // Round toward the inside of the active area so the selected margin is not undershot.
 const inset=n=>Math.ceil(n*Math.round(pct*10)/1000)
 const dx=inset(active.w),dy=inset(active.h)
 const safe={x:left+dx,y:top+dy,w:active.w-2*dx,h:active.h-2*dy}
 if(safe.w<1||safe.h<1)return {error:'small',active}
 if(![x,y,w,h].every(Number.isSafeInteger)||x<0||y<0||w<1||h<1||x+w>width||y+h>height)return {error:'box',active,safe}
 const gaps=r=>({left:x-r.x,right:r.x+r.w-x-w,top:y-r.y,bottom:r.y+r.h-y-h})
 const pad=gaps(active),extra=gaps(safe)
 const out=g=>Object.values(g).some(v=>v<0)
 const move=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))-n
 const shift=w>safe.w||h>safe.h?null:{x:move(x,safe.x,safe.x+safe.w-w),y:move(y,safe.y,safe.y+safe.h-h)}
 const state=out(pad)?'outside':out(extra)?'near':'inside'
 return {active,safe,pad,extra,shift,dx,dy,state}
}
export function centeredBars(width,height,targetWidth,targetHeight){
 const ratio=targetWidth/targetHeight
 const usedWidth=Math.min(width,Math.max(1,Math.round(height*ratio)))
 const usedHeight=Math.min(height,Math.max(1,Math.round(width/ratio)))
 const left=Math.floor((width-usedWidth)/2),top=Math.floor((height-usedHeight)/2)
 return {left,top,right:width-usedWidth-left,bottom:height-usedHeight-top}
}
export function formatName(w,h){
 return ({'1998x1080':'Flat 2K','2048x858':'Scope 2K','3996x2160':'Flat 4K','4096x1716':'Scope 4K'})[w+'x'+h]||''
}
