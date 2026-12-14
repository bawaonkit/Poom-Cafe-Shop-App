import json, re, sys
src, out = sys.argv[1], sys.argv[2]
text = open(src, encoding='utf-8').read()
rows = []
for block in re.split(r'\n## ', text)[1:]:
    head, *lines = block.strip().split('\n')
    m = re.match(r'(LJ-\d+):\s*(.*)', head)
    if not m: continue
    row = {'id': m.group(1), 'title': m.group(2)}
    reasoning = {}
    for line in lines:
        top = re.match(r'- ([A-Za-z ]+):\s*(.*)', line)
        sub = re.match(r'\s+- ([A-Za-z ]+):\s*(.*)', line)
        if sub: reasoning[sub.group(1).strip().lower()] = sub.group(2).strip()
        elif top:
            key = top.group(1).strip().lower().replace(' ', '_')
            val = top.group(2).strip()
            if key == 'reasoning': continue
            if key == 'tags': val = [t.strip() for t in val.split(',')]
            elif key == 'rag_ready': val = val.lower() == 'true'
            elif key == 'week': val = int(val)
            row[key] = val
    if reasoning: row['reasoning'] = reasoning
    rows.append(row)
with open(out, 'w', encoding='utf-8') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'rows')
