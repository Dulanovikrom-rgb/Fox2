import re,urllib.request,pathlib
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
URL='https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&family=Caveat:wght@700&display=swap'
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA})).read()
css=get(URL).decode()
out=pathlib.Path('fonts');out.mkdir(exist_ok=True);faces={}
for sub,body in re.findall(r'/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}',css,re.S):
    if sub=='vietnamese':continue
    fam=re.search(r"font-family: '([^']+)'",body).group(1)
    w=int(re.search(r'font-weight: (\d+)',body).group(1))
    src=re.search(r'url\((\S+?)\)',body).group(1)
    rng=re.search(r'unicode-range: ([^;]+);',body).group(1)
    f=faces.setdefault((fam,sub,src),{'w':[],'r':rng});f['w'].append(w)
rules=[];used=set()
for (fam,sub,src),f in faces.items():
    name=fam.lower().replace(' ','-')+'-'+sub
    if name in used:name+='-%d'%min(f['w'])
    used.add(name);(out/(name+'.woff2')).write_bytes(get(src))
    w=str(f['w'][0]) if len(f['w'])==1 else '%d %d'%(min(f['w']),max(f['w']))
    rules.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(%s.woff2) format('woff2');unicode-range:%s}"%(fam,w,name,f['r']))
(out/'fonts.css').write_text('/* Plus Jakarta Sans и Caveat (SIL OFL 1.1), копии из Google Fonts. */\n'+'\n'.join(rules)+'\n')
for u,n in [('https://raw.githubusercontent.com/google/fonts/main/ofl/plusjakartasans/OFL.txt','OFL-PlusJakartaSans.txt'),('https://raw.githubusercontent.com/google/fonts/main/ofl/caveat/OFL.txt','OFL-Caveat.txt')]:
    (out/n).write_bytes(get(u))
