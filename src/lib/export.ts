import { Flashcard } from "@/lib/rag";

/**
 * Export as a plain text file formatted for Anki import.
 * Format: Each line is "front\tback" (tab-separated).
 * In Anki: File > Import > select the .txt file > set "Tab" as separator.
 */
export function exportForAnki(cards: Flashcard[], filename = "flashcards") {
  const lines = cards.map(card => {
    const front = card.front.replace(/\t/g, " ").replace(/\n/g, " ");
    const back = card.back.replace(/\t/g, " ").replace(/\n/g, " ");
    return `${front}\t${back}`;
  });
  const content = lines.join("\n");
  downloadFile(content, `${filename}_anki.txt`, "text/plain;charset=utf-8;");
}

/**
 * Export flashcards as a JSON file.
 */
export function exportAsJSON(cards: Flashcard[], filename = "flashcards") {
  const jsonContent = JSON.stringify({ flashcards: cards }, null, 2);
  downloadFile(jsonContent, `${filename}.json`, "application/json");
}

/**
 * Export as a self-contained offline HTML flashcard viewer.
 * Uses inline JSON + DOM manipulation (no escaped HTML in JSON).
 */
export function exportAsPrintableHTML(cards: Flashcard[], filename = "flashcards") {
  // Safely encode the card data as a base64 JSON blob to avoid ANY escaping issues
  const rawJson = JSON.stringify(cards);
  const base64Data = btoa(unescape(encodeURIComponent(rawJson)));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
<title>FlashLearnAI - Study Cards</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{font-family:'Segoe UI',system-ui,-apple-system,sans-serif;background:linear-gradient(135deg,#f8fafc,#f1f0ff,#ecfdf5);min-height:100vh;color:#1e293b}
.hdr{text-align:center;padding:28px 16px 4px}
.logo{font-size:30px;font-weight:800;letter-spacing:-.5px}
.logo b{color:#9333ea}
.logo i{font-style:normal;color:#10b981}
.sub{color:#94a3b8;font-size:13px;margin-top:4px}
.bar{display:flex;justify-content:center;gap:8px;padding:14px}
.tb{padding:9px 18px;border-radius:99px;border:2px solid #e2e8f0;background:#fff;cursor:pointer;font-weight:600;font-size:13px;color:#64748b;transition:.2s}
.tb.on{background:linear-gradient(135deg,#9333ea,#7c3aed);color:#fff;border-color:transparent;box-shadow:0 4px 12px #9333ea4d}
.fv{display:none;max-width:460px;margin:0 auto;padding:16px;text-align:center}
.fv.on{display:block}
.cnt{color:#94a3b8;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;margin-bottom:14px}
.fcc{perspective:1000px;width:100%;aspect-ratio:4/3;cursor:pointer;margin-bottom:14px}
.fci{width:100%;height:100%;transition:transform .5s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d;position:relative}
.fci.fl{transform:rotateY(180deg)}
.ff{position:absolute;width:100%;height:100%;backface-visibility:hidden;border-radius:20px;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;box-shadow:0 8px 30px #0000000d;overflow-y:auto;word-wrap:break-word}
.ffr{background:linear-gradient(135deg,#fff,#faf5ff);border:2px solid #e9d5ff;color:#1e1b4b;font-size:19px;font-weight:600;line-height:1.4}
.fbk{background:linear-gradient(135deg,#fff,#ecfdf5);border:2px solid #a7f3d0;transform:rotateY(180deg);color:#334155;font-size:16px;line-height:1.6}
.th{color:#cbd5e1;font-size:12px;margin-bottom:14px}
.fn{display:flex;gap:12px;justify-content:center}
.nb{width:46px;height:46px;border-radius:99px;border:2px solid #e2e8f0;background:#fff;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;transition:.15s;color:#64748b}
.nb:active{transform:scale(.93);background:#f8fafc}
.pb{width:100%;height:4px;background:#e2e8f0;border-radius:99px;margin:18px 0 8px;overflow:hidden}
.pf{height:100%;background:linear-gradient(90deg,#9333ea,#10b981);border-radius:99px;transition:width .3s}
.lv{display:none;max-width:620px;margin:0 auto;padding:16px}
.lv.on{display:block}
.cd{background:#fff;border-radius:14px;padding:22px;margin-bottom:10px;box-shadow:0 1px 4px #0000000a;border-left:4px solid #9333ea;page-break-inside:avoid}
.cn{font-size:11px;color:#a78bfa;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px}
.cd .fr{font-size:16px;font-weight:600;color:#1e1b4b;margin-bottom:10px}
.cd .bk{font-size:14px;color:#475569;line-height:1.6;padding-top:10px;border-top:1px solid #f1f5f9}
@media print{body{background:#fff}.bar,.fv,.hdr{display:none}.lv{display:block!important}.cd{box-shadow:none;border:1px solid #e2e8f0}}
</style>
</head>
<body>
<div class="hdr">
<div class="logo"><b>Flash</b>Learn<i>AI</i></div>
<div class="sub" id="sub"></div>
</div>
<div class="bar">
<button class="tb on" id="bf" onclick="sm('f')">📱 Flip Mode</button>
<button class="tb" id="bl" onclick="sm('l')">📋 List View</button>
</div>
<div class="fv on" id="fv">
<div class="cnt" id="ct"></div>
<div class="fcc" onclick="fp()">
<div class="fci" id="fi">
<div class="ff ffr" id="fr"></div>
<div class="ff fbk" id="bk"></div>
</div>
</div>
<div class="th">Tap card to flip · Swipe or use arrows</div>
<div class="fn">
<button class="nb" onclick="pv()">&#8592;</button>
<button class="nb" onclick="fp()">&#8635;</button>
<button class="nb" onclick="nx()">&#8594;</button>
</div>
<div class="pb"><div class="pf" id="pg"></div></div>
</div>
<div class="lv" id="lv"></div>
<script>
var D="${base64Data}";
var C=JSON.parse(decodeURIComponent(escape(atob(D))));
var i=0,f=false;
document.getElementById("sub").textContent=C.length+" cards · Works offline · Tap to flip";
function e(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
function sh(){f=false;document.getElementById("fi").classList.remove("fl");document.getElementById("fr").textContent=C[i].front;document.getElementById("bk").textContent=C[i].back;document.getElementById("ct").textContent="Card "+(i+1)+" of "+C.length;document.getElementById("pg").style.width=((i+1)/C.length*100)+"%"}
function fp(){f=!f;document.getElementById("fi").classList.toggle("fl")}
function nx(){i=(i+1)%C.length;sh()}
function pv(){i=(i-1+C.length)%C.length;sh()}
function sm(m){document.getElementById("fv").className=m==="f"?"fv on":"fv";document.getElementById("lv").className=m==="l"?"lv on":"lv";document.getElementById("bf").className=m==="f"?"tb on":"tb";document.getElementById("bl").className=m==="l"?"tb on":"tb"}
// Build list view
var h="";for(var j=0;j<C.length;j++){h+='<div class="cd"><div class="cn">Card '+(j+1)+'</div><div class="fr">'+e(C[j].front)+'</div><div class="bk">'+e(C[j].back)+'</div></div>'}
document.getElementById("lv").innerHTML=h;
// Touch swipe
var sx=0;
document.addEventListener("touchstart",function(ev){sx=ev.touches[0].clientX});
document.addEventListener("touchend",function(ev){var d=ev.changedTouches[0].clientX-sx;if(Math.abs(d)>60){d>0?pv():nx()}});
// Keyboard
document.addEventListener("keydown",function(ev){if(ev.key==="ArrowRight")nx();else if(ev.key==="ArrowLeft")pv();else if(ev.key===" "){ev.preventDefault();fp()}});
sh();
</script>
</body>
</html>`;

  downloadFile(html, `${filename}.html`, "text/html;charset=utf-8;");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
