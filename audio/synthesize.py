"""Offline Hebrew sound design for Kaplan.
python audio/synthesize.py /directory/containing/model
Requires numpy, scipy, onnxruntime, praat-parselmouth and ffmpeg.
Piper Hebrew — noa (medium), thewh1teagle, CC BY 4.0.
https://huggingface.co/thewh1teagle/piper-he-noa
https://creativecommons.org/licenses/by/4.0/
Original scripts, stress marks, phrasing, voice transformations, radio and mix.
"""
from pathlib import Path
import json, sys, subprocess
import numpy as np
from scipy import signal
import onnxruntime as ort
import parselmouth as pm
from parselmouth.praat import call

R = 22050
rng = np.random.default_rng(174)
folder = Path(__file__).parent
model = Path(sys.argv[1]) / 'he_IL-noa-medium.onnx'
alphabet = json.loads(Path(str(model)+'.json').read_text())['phoneme_id_map']
opts = ort.SessionOptions()
opts.intra_op_num_threads = 3
opts.inter_op_num_threads = 1
ort.set_seed(174)
net = ort.InferenceSession(str(model), sess_options=opts, providers=['CPUExecutionProvider'])

def samples(t):
    return int(t*R)

def speak(ipa, tempo=1, variation=.55):
    ids = [1,0]
    for c in ipa:
        ids.extend(alphabet[c]+[0])
    ids.append(2)
    x = net.run(None,dict(input=np.array([ids],np.int64),
        input_lengths=np.array([len(ids)],np.int64),
        sid=np.array([0],np.int64),
        scales=np.array([variation,tempo,.61],np.float32)))[0].flatten().astype(float)
    x -= x.mean()
    active = np.where(abs(x) > max(abs(x))*.018)[0]
    x = x[max(0,active[0]-900):active[-1]+1700]
    x[:220] *= np.linspace(0,1,220)
    x[-300:] *= np.linspace(1,0,300)
    return x

def timbre(x,f,pitch,contour=1,duration=1):
    return call(pm.Sound(x,R),'Change gender',84,490,f,pitch,contour,duration).values[0]

def eq(x,low,high):
    return signal.sosfilt(signal.butter(2,[low,high],'bandpass',fs=R,output='sos'),x)

def normal(x,level):
    return x * (level / max(1e-6,np.sqrt(np.mean(x*x))))

def space(x,t60,level):
    t = np.arange(samples(t60))/R
    ir = rng.standard_normal(len(t))*np.exp(-6.91*t/t60)
    ir[t<.021]=0
    wet = signal.fftconvolve(x,ir)
    return np.pad(x,(0,len(ir)-1)) + normal(eq(wet,240,4400),level*np.std(x))

def save(i,channels,level):
    y = normal(np.stack(channels,axis=1),level)
    y = .94*np.tanh(y/.94)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),
        '-ac','2','-i','-','-codec:a','libmp3lame','-b:a','96k',str(folder/f'{i}.mp3')],
        input=y.astype('<f4').tobytes(),check=True)
    print(i,round(len(y)/R,2),'s',round(20*np.log10(np.std(y)),1),'dB RMS')

# Unit radio and public-address clips, also available offline.
for i,ipa in enumerate(['jeχidˈa ʃˈeva, ʃimʁˈu al hakˈav.',
                         'ʃimˈu lˈev. bevakaʃˈa, panˈu et hakvˈiʃ.']):
    x = eq(timbre(speak(ipa,1.087),.865,144),260,4250)
    save(i+14,[space(x,.46,.17) for _ in range(2)],.20)

for wave,number in enumerate(['eχˈad','ʃnˈajim','ʃalˈoʃ','ˈaʁba','χamˈeʃ']):
    x = eq(timbre(speak('jeχidˈa ʃˈeva, ɡal mispˈaʁ '+number+'.',1.03),.865,144),260,4250)
    save(wave+16,[space(x,.42,.15) for _ in range(2)],.2)
