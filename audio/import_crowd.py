"""python audio/import_crowd.py /path/to/originals
Normalize the supplied field recordings with FFmpeg, retaining the complete takes.
The filenames are the source of truth for bank membership.
"""
from pathlib import Path
import json, subprocess, sys

out = Path(__file__).parent / 'crowd'
out.mkdir(exist_ok=True)
sources = [f for f in Path(sys.argv[1]).iterdir() if f.suffix.lower()=='.mp3' and
           sum(s in f.stem for s in ['ימין','שמאל'])==1]
if not sources:
    raise ValueError('No identified crowd files')
for src in sources:
    dst = out / src.name
    if src.resolve()==dst.resolve():
        raise ValueError('Use a separate folder for original files')
    def run(*args):
        return subprocess.run(['ffmpeg','-nostdin','-hide_banner','-nostats','-y','-i',str(src),'-vn',*args],
                              check=True,stderr=subprocess.PIPE,text=True).stderr
    base = 'highpass=f=65,loudnorm=I=-16.5:LRA=9:TP=-2.0'
    info = run('-af',base+':print_format=json','-f','null','-')
    stats=json.loads(info[info.rindex('{'):info.rindex('}')+1])
    filt = base + (':measured_I={input_i}:measured_LRA={input_lra}:measured_TP={input_tp}'
             ':measured_thresh={input_thresh}:offset={target_offset}:linear=true').format(**stats)
    duration = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration',
                           '-of','csv=p=0',str(src)]))
    filt += f',aresample=32000,afade=t=in:d=0.22,afade=t=out:st={max(0,duration-.65)}:d=0.59'
    run('-af',filt,'-map_metadata','-1','-c:a','libmp3lame','-b:a','112k',str(dst))
    print(src.name,duration,stats['input_i'])
