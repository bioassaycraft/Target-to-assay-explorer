export const getPanelEnterKeyframes=()=>[{opacity:.8},{opacity:1}]
export const animateElement=(element,frames)=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)element?.animate?.(frames,{duration:140})}
