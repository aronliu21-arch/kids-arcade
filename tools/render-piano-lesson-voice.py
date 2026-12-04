"""Generate pre-rendered bilingual Piano Pals teaching prompts."""
import asyncio, base64, json, pathlib, subprocess, tempfile
import edge_tts
PAIRS = [
  [
    "Red C, orange D.",
    "紅色 C、橘色 D。"
  ],
  [
    "Yellow E.",
    "黃色 E。"
  ],
  [
    "Green F, light blue G.",
    "綠色 F、淺藍色 G。"
  ],
  [
    "Blue A, purple B.",
    "藍色 A、紫色 B。"
  ],
  [
    "Red high C.",
    "紅色高音 C。"
  ],
  [
    "C is left of two black keys.",
    "C 在兩個黑鍵左邊。"
  ],
  [
    "Then D and E.",
    "接著是 D 和 E。"
  ],
  [
    "Sit tall; relax your shoulders.",
    "坐直，肩膀放鬆。"
  ],
  [
    "F is left of three black keys.",
    "F 在三個黑鍵左邊。"
  ],
  [
    "G comes next.",
    "接著是 G。"
  ],
  [
    "Right thumb on C.",
    "右手大拇指放 C。"
  ],
  [
    "Fingers 2–5 on D E F G.",
    "第 2 到 5 指放 D E F G。"
  ],
  [
    "After G: A and B.",
    "G 後面是 A 和 B。"
  ],
  [
    "Then high C.",
    "接著是高音 C。"
  ],
  [
    "Move your hand, don't stretch.",
    "移動手，不要用力拉開手指。"
  ],
  [
    "C: line below the staff.",
    "C：五線譜下方的小線。"
  ],
  [
    "D: below the first line.",
    "D：第一線下方。"
  ],
  [
    "E: on the first line.",
    "E：第一線上。"
  ],
  [
    "Find C left of two black keys.",
    "C 在兩個黑鍵左邊。"
  ],
  [
    "F: first space.",
    "F：第一間。"
  ],
  [
    "G: second line.",
    "G：第二線。"
  ],
  [
    "A: second space.",
    "A：第二間。"
  ],
  [
    "B: third line.",
    "B：第三線。"
  ],
  [
    "High C: third space.",
    "高音 C：第三間。"
  ]
]
async def main():
    out = {}
    with tempfile.TemporaryDirectory() as temp:
        root = pathlib.Path(temp)
        sem = asyncio.Semaphore(3)
        async def render(text, voice, dest):
            async with sem:
                for attempt in range(3):
                    try:
                        await edge_tts.Communicate(text, voice, rate="-5%").save(str(dest))
                        if dest.stat().st_size < 1024: raise RuntimeError("Empty audio")
                        return
                    except Exception:
                        if attempt == 2: raise
                        await asyncio.sleep(2*(attempt+1))
        async def pair(i, en, zh):
            a,b,c = (root / f"{i}-{k}.mp3" for k in ["en","zh","both"])
            await asyncio.gather(render(en,"en-US-JennyNeural",a), render(zh,"zh-TW-HsiaoChenNeural",b))
            # Concatenate decoded streams into one clip, so bilingual playback does not require another gesture.
            subprocess.run(["ffmpeg","-loglevel","error","-y","-i",str(b),"-i",str(a),"-filter_complex","[0:a][1:a]concat=n=2:v=0:a=1","-b:a","48k",str(c)],check=True)
            def data(path): return "data:audio/mpeg;base64,"+base64.b64encode(path.read_bytes()).decode()
            out[en+"\x1f"+zh]={"en":data(a),"zh":data(b),"both":data(c)}
        await asyncio.gather(*(pair(i,en,zh) for i,(en,zh) in enumerate(PAIRS)))
    path=pathlib.Path("games/lab/piano/lesson-clips.js")
    path.write_text("window.KAPianoClips="+json.dumps(out,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    print(f"{len(out)} validated bilingual teaching cards, {path.stat().st_size} bytes")
asyncio.run(main())
