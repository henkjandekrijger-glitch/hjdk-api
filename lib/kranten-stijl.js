export const krantenStijl = `
:root{--paper:#fff;--ink:#000;color-scheme:light;accent-color:var(--ink)}
*,*::before,*::after{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul,ol,button,input,textarea,dialog,output,summary,small{margin:0;font:inherit;color:inherit}
h1,h2,h3,strong,.title,.brand{font-weight:600}
button,input,textarea,summary,a{touch-action:manipulation}
button{padding:0;border:0;background:none;cursor:pointer}
button:disabled{cursor:wait;border-style:dashed}
a{color:inherit;text-underline-offset:4px}
button:hover:not(:disabled),summary:hover{text-decoration:underline;text-underline-offset:4px}
[hidden]{display:none!important}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.wrap{max-width:800px;margin:auto;padding:24px 24px 48px}
.brand{text-decoration:none}
.choice,.pill{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 16px;border:1px solid var(--ink);border-radius:24px;background:var(--paper);color:var(--ink);text-decoration:none;text-align:center}
.primary,.choice[aria-pressed=true],.pill[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.panel{border:1px solid var(--ink);padding:16px;border-radius:16px}
.field{display:block;width:100%;border:1px solid var(--ink);border-radius:16px;padding:10px 12px;background:var(--paper);color:var(--ink)}
textarea.field{resize:vertical}
input::placeholder,textarea::placeholder{color:var(--ink);opacity:1}
.action-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.prose{overflow-wrap:anywhere;white-space:pre-wrap}
@media(max-width:480px){.wrap{padding:20px 16px 40px}.choice,.pill{padding:8px 12px}.panel{padding:14px}}
`;
