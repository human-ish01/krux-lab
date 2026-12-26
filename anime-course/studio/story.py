"""Writes story/episode-N.md from what really plays. python studio/story.py 17 18   (Python 3.12 or newer)"""
import json,sys
B=str(__import__('pathlib').Path(__file__).resolve().parents[1])+'/'
WHO={'driver':'The driver','villagemother':'Mother','father':'Father','sister':'Sister','boy':'Boy','guru':'The old teacher','machine-m1':'The machine','stonegirl':'The stone girl','oldman':'Grandfather','hoodman':'The man in the hood'}
for n in sys.argv[1:]:
    e=json.load(open(f'{B}episodes/{'s01' if int(n)<9 else 's02' if int(n)<19 else 's03'}e{int(n):02d}/episode.json',encoding='utf-8')); d=json.load(open(f'{B}episodes/{'s01' if int(n)<9 else 's02' if int(n)<19 else 's03'}e{int(n):02d}/lines.json',encoding='utf-8')); L={l['id']:l for l in (d['lines'] if isinstance(d,dict) else d)}
    o=[f"# {e['title']}\n",f"*{e['about']}*\n",f"This page is written from `episodes/{'s01' if int(n)<9 else 's02' if int(n)<19 else 's03'}e{int(n):02d}/episode.json` and `lines.json`, so it is exactly what plays. **Bold** is spoken. The words in brackets are what the voice was told to do.\n"]
    for i,p in enumerate(e['parts'],1):
        o.append(f"## Part {i}: {', then '.join(p['feel'])}\n"); last=None
        for b in p['beats']:
            if b.get('shot'):
                pic=e['shots'][b['shot']]['picture']
                if pic!=last: o.append(f"*Picture: {pic}*\n"); last=pic
            if b.get('play'): o.append(f"**You play:** {b.get('hint','')}\n")
            if b.get('say'):
                l=L[b['say']]; o.append(f"{WHO.get(l['who'],l['who'])}: **{l['text']}** ({l['emotion']}. {l['direction']}) `{l['id']}`\n")
    open(f'{B}story/episode-{int(n)}.md','w',encoding='utf-8').write('\n'.join(o)); print(n,len(o))
