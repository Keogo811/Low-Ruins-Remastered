"""Les mêmes statues, allégées, pour les foules : une salle de théâtre, une classe. -> modeles/legers.bin"""
import struct, json, numpy as np, fast_simplification as fs, trimesh
o = open('modeles/statues.bin', 'rb').read(); n = struct.unpack('<I', o[:4])[0]; h = json.loads(o[4:4 + n]); d = 4 + n; H, B = {}, b''
for k in ('assis', 'mange', 'tourne', 'elle_mange', 'elle_tourne', 'elle', 'debout', 'tete_vide'):
    q = h[k]; a = d + q['o']; p = np.frombuffer(o[a:a + q['n'] * 6], '<u2').reshape(-1, 3) / 65535 * (np.array(q['max']) - q['min']) + q['min']; b = a + ((q['n'] * 6 + 3) & ~3); f = np.frombuffer(o[b:b + q['f'] * 2], '<u2').reshape(-1, 3).astype(np.int32)
    t = trimesh.Trimesh(p, f, process=False); t.merge_vertices(digits_vertex=4); V, F = fs.simplify(np.array(t.vertices, np.float32), np.array(t.faces, np.int32), target_count=1700, agg=4); u, i = np.unique(F, return_inverse=True); V = V[u]; F = i.reshape(-1, 3); mi, ma = V.min(0), V.max(0)
    c = np.round((V - mi) / (ma - mi) * 65535).astype('<u2').tobytes(); c += b'\0' * (-len(c) % 4); x = F.astype('<u2').tobytes(); x += b'\0' * (-len(x) % 4); H[k + '~'] = {'o': len(B), 'n': len(V), 'f': F.size, 'min': mi.round(5).tolist(), 'max': ma.round(5).tolist()}; B += c + x; print(k, len(V), len(F))
j = json.dumps(H).encode(); j += b' ' * (-len(j) % 4); open('modeles/legers.bin', 'wb').write(struct.pack('<I', len(j)) + j + B); print(len(B) // 1024, 'Ko')
