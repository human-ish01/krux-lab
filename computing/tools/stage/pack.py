# A small file format for the page: positions, facings, colours and (for people) bones.
# header: JSON length (uint32), JSON, then the arrays, each padded to 4 bytes. Read by src/sets/wild/pack.js
import json, struct, numpy as np

def write(path, parts, extra=None):
    head, blobs, at = {'parts': [], **(extra or {})}, [], 0
    def put(a):
        nonlocal at
        b = a.tobytes(); b += b'\0'*(-len(b) % 4); blobs.append(b); at += len(b); return at-len(b)
    for name, p in parts.items():
        v = p['v'].astype(np.float32); lo, hi = v.min(0), v.max(0); c, s = (lo+hi)/2, float((hi-lo).max()/2) or 1
        n = len(v); h = {'name': name, 'n': n, 'k': len(p['f'])*3, 'c': [round(float(x), 5) for x in c], 's': round(s, 6)}
        q = np.zeros((n, 4), np.int16); q[:, :3] = np.round((v-c)/s*32767); h['v'] = put(q)
        m = np.zeros((n, 4), np.int8); m[:, :3] = np.round(p['n']/np.maximum(np.linalg.norm(p['n'], axis=1, keepdims=True), 1e-6)*127); h['nrm'] = put(m)
        col = np.full((n, 4), 255, np.uint8); col[:, :p['c'].shape[1]] = np.round(np.clip(p['c'], 0, 1)*255); h['col'] = put(col)
        if 'uv' in p: h['uv'] = put(np.round(np.clip(p['uv'], 0, 1)*65535).astype(np.uint16))
        if 'bi' in p: h['bi'] = put(p['bi'].astype(np.uint8)); h['bw'] = put(np.round(p['bw']*255).astype(np.uint8))
        h['wide'] = n > 65535; h['i'] = put(p['f'].astype(np.uint32 if n > 65535 else np.uint16).ravel())
        head['parts'].append(h)
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    open(path, 'wb').write(struct.pack('<I', len(j))+j+b''.join(blobs))
    print(path, 4+len(j)+at, 'bytes', {h['name']: (h['n'], h['k']//3) for h in head['parts']})
