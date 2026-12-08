
from PIL import Image, ImageOps, ImageDraw
from pathlib import Path
import base64, io, math
root=Path("visual-qa")
topics={"write-operation":5,"thin-provisioning":4,"engine-architecture":4,"read-operation":5,"write-latency":4,"replica-failure":4,"control-data":5}
for topic,count in topics.items():
    images=[]
    for theme in ("light","dark"):
        for step in range(1,count+1):
            p=root/f"{theme}-{topic}-{step}.png"
            if not p.exists(): continue
            im=Image.open(p).convert("RGB")
            images.append((f"{theme} · step {step}",ImageOps.contain(im,(720,405))))
    if not images: continue
    cols=2; rows=math.ceil(len(images)/cols)
    sheet=Image.new("RGB",(cols*730,rows*432),"#e2e8f0");draw=ImageDraw.Draw(sheet)
    for i,(label,im) in enumerate(images):
        x=(i%cols)*730+5; y=(i//cols)*432+4
        draw.text((x+4,y),label,fill="#0f172a")
        sheet.paste(im,(x,y+20))
    path=root/f"contact-{topic}.jpg";sheet.save(path,quality=78,optimize=True)
    b64=base64.b64encode(path.read_bytes()).decode()
    for i in range(0,len(b64),3000):
        print(f"QA_IMAGE {topic} {i//3000:04d} {b64[i:i+3000]}")
