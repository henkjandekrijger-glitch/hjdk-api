from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

repo = Path(__file__).resolve().parents[1]
source = repo / "extensions/smart-screen"
public = repo / "public/smart-screen"
names = ["manifest.json", "worker.js", "select.js", "project.js", "dictation.js", "editor.js", "editor.html",
         "editor.css", "icon16.png", "icon48.png", "icon128.png", "LEESMIJ.txt"]
with ZipFile(public / "Smart-Screen.zip", "w") as archive:
    for name in names:
        info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.external_attr = 0o100644 << 16
        archive.writestr(info, (source / name).read_bytes(), compress_type=ZIP_DEFLATED)

# The protected preview uses the real editor and local fixtures. It never submits a task.
demo = """
const chrome = {
  storage:{local:{get:async()=>({}),set:async()=>{}}},
  runtime:{sendMessage:async({type})=>{
    if(type==='projects')return {projecten:[{id:'curacao',naam:'Curaçao Day',site:'https://curacao.day'},{id:'wam',naam:'We Are Many',site:'https://wearemany.now'}]};
    if(type==='draft'){
      if(new URLSearchParams(location.search).get('invoer')==='tekst')return {url:'https://curacao.day/voorbeeld',zonderBeeld:true};
      const c=document.createElement('canvas');c.width=760;c.height=200;const g=c.getContext('2d');
      g.fillStyle='white';g.fillRect(0,0,760,200);g.fillStyle='#172521';g.font='18px system-ui';g.fillText('Curaçao Day',25,42);
      g.font='bold 30px system-ui';g.fillText('Wanneer wordt mijn grofvuil opgehaald?',25,92);
      g.fillStyle='#234b3d';g.fillRect(25,117,188,53);g.fillStyle='white';g.font='bold 20px system-ui';g.fillText('Zoek mijn wijk',45,150);
      return {url:'https://curacao.day/voorbeeld',jpeg:c.toDataURL('image/jpeg')};
    }
    return {ok:true,taak:'voorbeeld',voorbeeld:true};
  }}
};
"""
import base64

page = (source / "editor.html").read_text()
page = page.replace('<link rel="stylesheet" href="editor.css">', '<style>' + (source / "editor.css").read_text() + '</style>')
icon = base64.b64encode((source / "icon48.png").read_bytes()).decode()
page = page.replace('src="icon48.png"', 'src="data:image/png;base64,' + icon + '"')
page = page.replace('<h1>', '<p>Open Smart Screen via het puzzelstukje rechts van de adresbalk. Klik op de punaise om de knop vast te zetten.</p><p><strong>Interactief voorbeeld</strong> · Je kunt hieronder een melding uitproberen.</p><h1>')
editor = (source / "editor.js").read_text().replace("import { projectMatch } from './project.js';", "")
editor = editor.replace("import { bindDictation } from './dictation.js';", "")
resolver = (source / "project.js").read_text().replace('export ', '')
speech = (source / "dictation.js").read_text().replace('export ', '')
page = page.replace('<script type="module" src="editor.js"></script>', '<script type="module">' + resolver + speech + demo + editor + '</script>')
page = page.replace('>Los op en zet live<', '>Probeer de melding<')
(public / "voorbeeld.html").write_text(page)
