"""Compare 5 x 5 decoded RGB images, including nonzero renderer exits with saved images."""
from pathlib import Path
from PIL import Image,ImageChops
from itertools import combinations
import json,hashlib
root=Path(__file__).resolve().parent
out=[]
for brief in json.loads((root/'briefs.json').read_text()):
    images={}
    for name in ('epic','guizang','infocard','v1','v2'):
        img=Image.open(root/'probe'/name/(brief['id']+'.png')).convert('RGB')
        assert img.size==(1920,1080)
        images[name]=img
    out.append(dict(id=brief['id'],hashes={k:hashlib.sha256(v.tobytes()).hexdigest() for k,v in images.items()},
                    max_channel_difference={a+'-'+b:max(k[1] for k in ImageChops.difference(images[a],images[b]).getextrema()) for a,b in combinations(images,2)}))
print(json.dumps(out,indent=2))
