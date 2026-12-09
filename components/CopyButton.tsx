
"use client"; export default function CopyButton({text}:{text:string}){return <button onClick={()=>navigator.clipboard.writeText(text)} className="text-xs bg-slate-800 text-slate-200 px-2 py-1 rounded">Copy</button>}
