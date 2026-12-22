"""Edita o Reel: python3 editar.py video.mp4 (precisa de ffmpeg com libass e da fonte Inter).
A lista L (tempos e legendas) vale para a gravacao IMG_4922."""
import subprocess, sys
SRC=sys.argv[1]
# (inicio, fim, legenda) tempos do original
L=[(0,.77,"PLENITUDE!"),(1.39,3.17,"Salmos 16, versículo 11,"),(3.59,4.02,"diz:"),(4.47,6.01,"“Na tua presença,"),(6.41,7.5,"há plenitude.”"),
(7.95,9.12,"2027"),(9.45,11.31,"será o ano da plenitude sobre a sua vida."),(11.86,13.26,"E aqui eu tenho uma arca da Aliança,"),(13.66,15.92,"que simboliza a presença de Deus."),
(16.76,19.27,"E eu quero dizer pra você que uma vida plena,"),(19.98,22.72,"ela só é completa, plena de fato,"),(23.28,24.78,"quando temos a presença."),
(25.54,26.85,"Nós somos formados de corpo,"),(27.37,28.36,"alma e espírito."),(29.19,29.83,"Nosso espírito"),(30.22,31.67,"precisa estar conectado com Deus."),
(33.82,38.14,"A parte mais importante das nossas vidas é a parte espiritual."),(38.51,39.82,"Não pense que é outra!"),(40.27,43.13,"Mas sim que é a parte espiritual. Quando nós estamos bem com Deus,"),
(43.62,45.3,"estamos bem com todas as outras coisas."),(46.05,47.68,"Eu quero convidar você,"),(48.0,49.09,"em 2027,"),(49.48,51.43,"a viver a plenitude em Deus,"),
(52.18,53.86,"fortalecer a sua vida espiritual,"),(54.28,56.77,"trazer a arca de Deus pra dentro da sua casa,"),(57.41,59.81,"pra dentro da sua vida, e eu tenho certeza"),(60.18,61.52,"que ela não será mais a mesma."),
(61.99,63.16,"2027"),(63.56,64.78,"será um marco na sua vida,"),(65.2,67.1,"será o ano da transformação,"),(67.43,70.48,"o ano onde todas as pecinhas se encaixarão,"),
(70.88,71.65,"onde vai"),(72.12,73.82,"ser cheio e completo"),(74.32,75.67,"todas as áreas da sua vida."),(76.29,78.56,"Se prepare para o melhor ano da sua vida."),(79.25,79.97,"Deus te abençoe!")]
F=30
# cortes "invisiveis": so corta onde a imagem antes e depois casa; senao segue continuo
import numpy as np
raw=subprocess.run(["ffmpeg","-v","error","-i",SRC,"-vf","fps=30,scale=180:320,format=gray","-f","rawvideo","-"],capture_output=True,check=True).stdout
V=np.frombuffer(raw,np.uint8).reshape(-1,320,180)[:,90:260].astype(np.int16)
def d(x,y): return float((np.abs(V[x]-V[y])>22).mean()*100)
LIMITE=5.0; cuts=[]
for (a0,b0,t0),(a1,b1,t1) in zip(L,L[1:]):
    falso = b0<32<a1                      # comeco de frase solto ("Essa parte...")
    lo=int(round((b0+.02)*F)); hi=int(round((a1-.02)*F))
    if hi-lo<7: continue
    outs=range(lo, int(32.7*F) if falso else hi-5)
    best=None
    for o in outs:
        for i in (range(int(33.45*F),hi+1) if falso else range(o+6,hi+1)):
            c=d(o,i); c2=c+.6*d(o-3,i-3)-.02*(i-o)      # casa posicao e movimento
            if best is None or c2<best[0]: best=(c2,c,o,i)
    if best and (best[1]<=LIMITE or falso): cuts.append((best[2],best[3],best[1],falso))
ini=0; fim=min(len(V),int(round((L[-1][1]+.6)*F)))
clips=[]
for o,i,c,f in cuts:
    clips.append([ini/F,(o+1)/F,[]]); ini=i+1
clips.append([ini/F,fim/F,[]])
for a,b,t in L:
    k=max(range(len(clips)),key=lambda k:min(b,clips[k][1])-max(a,clips[k][0])); clips[k][2].append((a,b,t))
print("cortes:",[(round(o/F,2),round(i/F,2),round(c,1),"falso comeco" if f else "") for o,i,c,f in cuts])
off=0; words=[]
for c in clips:
    for a,b,t in c[2]:
        w=t.split(); tot=sum(len(x)+2 for x in w); p=a-c[0]+off
        for x in w:
            d=(b-a)*(len(x)+2)/tot; words.append((p,p+d,x)); p+=d
    off+=c[1]-c[0]
assert all(x[1]<=y[0] for x,y in zip(clips,clips[1:]))
# legendas: até 3 palavras, palavra falada em amarelo
cards=[];cur=[]
for w in words:
    if cur and (len(cur)==3 or len(" ".join(x[2] for x in cur+[w]))>18 or w[0]-cur[-1][1]>.35 or cur[-1][2][-1] in ".,!?:”"): cards.append(cur);cur=[]
    cur.append(w)
cards.append(cur)
def ts(t): return "%d:%02d:%05.2f"%(t//3600,t%3600//60,t%60)
ass="""[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: C,Inter Display Black,82,&H00FFFFFF,&H00101010,&H80000000,0,1,7,3,5,80,80,0,1
Style: H,Inter Display Black,92,&H00FFFFFF,&H00101010,&H80000000,0,1,8,4,5,60,60,0,1
Style: R,Inter Display Black,52,&H00101010,&H0000D4FF,&H0000D4FF,0,3,14,0,5,60,60,0,1
[Events]
Format: Layer,Start,End,Style,Text
"""
for i,c in enumerate(cards):
    end=min(c[-1][1]+.25, cards[i+1][0][0] if i+1<len(cards) else off)
    for j,w in enumerate(c):
        e=c[j+1][0] if j+1<len(c) else end
        txt=" ".join(("{\\c&H00D4FF&}%s{\\c&HFFFFFF&}" if k==j else "%s")%x[2].upper() for k,x in enumerate(c))
        pop="{\\pos(540,1400)"+("\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)" if j==0 else "")+"}"
        ass+=f"Dialogue: 0,{ts(w[0])},{ts(e)},C,{pop}{txt}\n"
ass+=f"Dialogue: 1,{ts(0)},{ts(3.0)},H,{{\\pos(540,330)\\fad(0,200)}}2027: O ANO DA\\N{{\\c&H00D4FF&\\fs128}}PLENITUDE\n"
ref=[w for w in words if w[2].startswith("Salmos")][0][0]
ass+=f"Dialogue: 1,{ts(max(3.0,ref))},{ts(ref+5.5)},R,{{\\pos(540,300)\\fad(150,200)}}SALMOS 16:11\n"
open("legendas.ass","w").write(ass)
# video: zoom troca so em inicio de frase (sem pular tempo); audio corta so nos cortes reais
import os,glob
os.makedirs("parts",exist_ok=True)
for f in glob.glob("parts/*"): os.remove(f)
trocas=[9.2,16.5,25.3,33.6,46.0,57.2,65.1,76.1]; zooms=[1.0,1.10]; lst=""; n=0; acc=0
for s0,e,_ in clips:
    pts=[s0]+[round(t*F)/F for t in trocas if s0+.5<t<e-.5]+[e]
    for p,q in zip(pts,pts[1:]):
        z=zooms[sum(t<=p+.5 for t in trocas)%2]; nf=round((acc+q-p)*36)-round(acc*36); acc+=q-p
        subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{p-.001:.4f}","-i",SRC,"-an","-vf",f"fps=36,scale={int(1080*z/2)*2}:{int(1920*z/2)*2}:flags=lanczos,crop=1080:1920:(iw-1080)*0.5:(ih-1920)*0.45,setsar=1,format=yuv420p","-frames:v",str(nf),"-c:v","libx264","-preset","veryfast","-crf","10",f"parts/{n:02}.mkv"],check=True)
        lst+=f"file 'parts/{n:02}.mkv'\n"; n+=1
open("list.txt","w").write(lst)
fc="".join(f"[1:a]atrim=start={s0:.4f}:end={e:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={e-s0-.015:.4f}:d=0.015[a{i}];" for i,(s0,e,_) in enumerate(clips))
fc+="".join(f"[a{i}]" for i in range(len(clips)))+f"concat=n={len(clips)}:v=0:a=1,atempo=1.2,highpass=f=80,afftdn=nf=-28,acompressor=threshold=-18dB:ratio=3:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a];"
fc+="[0:v]eq=contrast=1.05:saturation=1.08,unsharp=5:5:0.5,ass=legendas.ass,setpts=PTS/1.2,fps=30,format=yuv420p[v]"
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","list.txt","-i",SRC,"-filter_complex",fc,"-map","[v]","-map","[a]","-c:v","libx264","-preset","slow","-crf","17","-maxrate","14M","-bufsize","28M","-profile:v","high","-c:a","aac","-b:a","192k","-movflags","+faststart","reel_plenitude_2027_v3_1.2x.mp4"],check=True)
print(len(clips),"trechos",round(off,2),"s")
