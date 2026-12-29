# Builds the "empty" copies of the product screenshots used by shot-reveal.js:
# each listed box is filled with the colour found around it, so the animation can bring the real pixels back.
import sys, numpy as np
from PIL import Image
P = sys.argv[1]
SPECS = {
    'shot-sessions': [(32, 152, 1569, 663)],
    'shot-pattern': [(46, 410, 213, 600), (230, 410, 1381, 600), (1388, 410, 1556, 600)],
    'shot-run': [(12, 400, 1589, 839), (1424, 156, 1564, 294), (0, 12, 56, 37), (709, 159, 769, 186)],
}
for name, boxes in SPECS.items():
    im = np.array(Image.open(P + name + '.webp').convert('RGB')); out = im.copy()
    for (x0, y0, x1, y1) in boxes:
        ring = np.concatenate([im[max(y0-2,0), x0:x1], im[min(y1+1, im.shape[0]-1), x0:x1]])
        out[y0:y1, x0:x1] = np.median(ring, axis=0).astype('uint8')
    Image.fromarray(out).save(P + name + '-empty.webp', quality=92)
