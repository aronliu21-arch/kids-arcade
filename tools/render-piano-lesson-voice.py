"""Generate pre-rendered bilingual Piano Pals teaching prompts."""
import asyncio, base64, json, pathlib, subprocess, tempfile, re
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
  ],
  [
    "English voice",
    ""
  ],
  [
    "",
    "中文"
  ],
  [
    "English",
    "中文"
  ],
  [
    "Switch to Chinese or both to preview Chinese voices.",
    ""
  ],
  [
    "Make your own music!",
    "創作自己的音樂！"
  ],
  [
    "Great rhythm!",
    "節奏很棒！"
  ],
  [
    "Tap only when a light turns on.",
    "燈亮時才拍。"
  ],
  [
    "Some beats were missed. Try again.",
    "漏掉幾拍，再試試看。"
  ],
  [
    "A little early!",
    "有點太早！"
  ],
  [
    "A little late!",
    "有點太晚！"
  ],
  [
    "Close! Tap right on the light.",
    "差一點！燈一亮就拍。"
  ],
  [
    "Listen!",
    "聽！"
  ],
  [
    "Tap the glowing key.",
    "彈亮亮的琴鍵。"
  ],
  [
    "Read and play",
    "看譜彈出來"
  ],
  [
    "Play and sing! Tap record.",
    "彈琴、唱歌！點錄音。"
  ],
  [
    "Compare middle C and high C.",
    "聽聽中央 C 和高音 C。"
  ],
  [
    "Listen, then tap the rhythm",
    "先聽，再彈節奏"
  ],
  [
    "Copy the rhythm!",
    "換你！彈節奏"
  ],
  [
    "Follow the light!",
    "跟著光彈琴！"
  ],
  [
    "Play the letters.",
    "照字母彈琴。"
  ],
  [
    "Read the music. Count the beats.",
    "看譜彈琴，數拍子。"
  ],
  [
    "Play one note on each beat.",
    "每拍彈一個音。"
  ],
  [
    "Step with the dots.",
    "跟著點點踏步。"
  ],
  [
    "Count ONE, two in each bar.",
    "每小節數一、二，第一拍較強。"
  ],
  [
    "Left foot, right foot.",
    "左腳、右腳。"
  ],
  [
    "Count ONE, two, three. Nod on one.",
    "每小節數一、二、三，第一拍輕輕點頭。"
  ],
  [
    "Sway and count to three.",
    "搖一搖，數到三。"
  ],
  [
    "A quarter note lasts one beat here. Count two for a half note.",
    "四分音符一拍，二分音符兩拍。長音時繼續數。"
  ],
  [
    "Sing the long sound.",
    "唱長音，再彈下一個。"
  ],
  [
    "A whole note has an open head and no stem. Sing it for four beats here.",
    "空心又沒有符桿的全音符，在這裡唱四拍。"
  ],
  [
    "Sing all the way to four.",
    "長長唱到四。"
  ],
  [
    "Two eighth notes share one beat. Count one-and.",
    "兩個八分音符合起來是一拍，唱「一、和」。"
  ],
  [
    "Fit two taps in one beat.",
    "一拍裡彈兩下。"
  ],
  [
    "Step to a neighboring scale note. Skip over a note to leap.",
    "走到隔壁音是級進，跨過中間的音就是跳進。"
  ],
  [
    "Take a step, then jump.",
    "走一步，再跳一下。"
  ],
  [
    "Hear the first two bars ask a question. Answer with the last two.",
    "前兩小節像問句，後兩小節用旋律回答。"
  ],
  [
    "Sing back to me.",
    "你唱一句，我唱一句。"
  ],
  [
    "Play the notes of a chord one at a time. Listen for C, E, G.",
    "把和弦的音一個一個彈。聽聽 C、E、G。"
  ],
  [
    "Hear three notes climb.",
    "聽三個音爬樓梯。"
  ],
  [
    "A dot adds half the original value. A dotted quarter lasts one and a half beats here.",
    "附點讓音多出原來的一半。附點四分音符是一拍半。"
  ],
  [
    "Listen for long, short.",
    "聽長、短，再跟著彈。"
  ],
  [
    "A beat is a steady pulse. Tap when the light arrives.",
    "拍子像心跳，燈亮時拍一下。"
  ],
  [
    "ONE, two. The first beat is stronger.",
    "一、二，第一拍比較強。"
  ],
  [
    "ONE, two, three. Sway with three beats.",
    "一、二、三，跟著三拍搖一搖。"
  ],
  [
    "One note lasts two beats. Tap on one and three.",
    "二分音符唱兩拍，在第一、第三拍彈。"
  ],
  [
    "Two eighth notes fit in one beat. Tap twice in one beat.",
    "兩個八分音符是一拍，一拍彈兩下。"
  ],
  [
    "A rest is quiet. Tap twice, then wait two beats.",
    "休止符沒有聲音，彈兩下，再等兩拍。"
  ],
  [
    "Play C.",
    "彈 C。"
  ],
  [
    "Find C",
    "找到 C"
  ],
  [
    "Your turn! Play red C.",
    "換你！彈紅色 C。"
  ],
  [
    "Try again. Find red.",
    "再試一次，找紅色。"
  ],
  [
    "It was C.",
    "答案是 C。"
  ],
  [
    "Play D.",
    "彈 D。"
  ],
  [
    "Find D",
    "找到 D"
  ],
  [
    "Your turn! Play orange D.",
    "換你！彈橘色 D。"
  ],
  [
    "Try again. Find orange.",
    "再試一次，找橘色。"
  ],
  [
    "It was D.",
    "答案是 D。"
  ],
  [
    "Play E.",
    "彈 E。"
  ],
  [
    "Find E",
    "找到 E"
  ],
  [
    "Your turn! Play yellow E.",
    "換你！彈黃色 E。"
  ],
  [
    "Try again. Find yellow.",
    "再試一次，找黃色。"
  ],
  [
    "It was E.",
    "答案是 E。"
  ],
  [
    "Play F.",
    "彈 F。"
  ],
  [
    "Find F",
    "找到 F"
  ],
  [
    "Your turn! Play green F.",
    "換你！彈綠色 F。"
  ],
  [
    "Try again. Find green.",
    "再試一次，找綠色。"
  ],
  [
    "It was F.",
    "答案是 F。"
  ],
  [
    "Play G.",
    "彈 G。"
  ],
  [
    "Find G",
    "找到 G"
  ],
  [
    "Your turn! Play light blue G.",
    "換你！彈淺藍色 G。"
  ],
  [
    "Try again. Find light blue.",
    "再試一次，找淺藍色。"
  ],
  [
    "It was G.",
    "答案是 G。"
  ],
  [
    "Play A.",
    "彈 A。"
  ],
  [
    "Find A",
    "找到 A"
  ],
  [
    "Your turn! Play blue A.",
    "換你！彈藍色 A。"
  ],
  [
    "Try again. Find blue.",
    "再試一次，找藍色。"
  ],
  [
    "It was A.",
    "答案是 A。"
  ],
  [
    "Play B.",
    "彈 B。"
  ],
  [
    "Find B",
    "找到 B"
  ],
  [
    "Your turn! Play purple B.",
    "換你！彈紫色 B。"
  ],
  [
    "Try again. Find purple.",
    "再試一次，找紫色。"
  ],
  [
    "It was B.",
    "答案是 B。"
  ],
  [
    "Play C↑.",
    "彈 C↑。"
  ],
  [
    "Find C↑",
    "找到 C↑"
  ],
  [
    "Your turn! Play high red C.",
    "換你！彈高音紅色 C。"
  ],
  [
    "Try again. Find high red.",
    "再試一次，找高音紅色。"
  ],
  [
    "It was C↑.",
    "答案是 C↑。"
  ],
  [
    "Try listening once more",
    "再聽一次"
  ]
]
PAIRS += [
  [
    "Listen, then play C.",
    "先聽，再彈奏 C。"
  ],
  [
    "Listen, then play D.",
    "先聽，再彈奏 D。"
  ],
  [
    "Listen, then play E.",
    "先聽，再彈奏 E。"
  ],
  [
    "Listen, then play F.",
    "先聽，再彈奏 F。"
  ],
  [
    "Listen, then play G.",
    "先聽，再彈奏 G。"
  ],
  [
    "Listen, then play A.",
    "先聽，再彈奏 A。"
  ],
  [
    "Listen, then play B.",
    "先聽，再彈奏 B。"
  ],
  [
    "Listen, then play high C.",
    "先聽，再彈奏高音 C。"
  ]
]
async def main():
    path=pathlib.Path("games/lab/piano/lesson-clips.js")
    out=json.loads(path.read_text(encoding="utf-8").split("=",1)[1].strip().removesuffix(";")) if path.exists() else {}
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
            # Piano-playing 彈 is ㄊㄢˊ. Use a homophone for standalone 彈 so the recorded syllable is exactly ㄊㄢˊ.
            spoken_zh = re.sub(r"彈(?!奏|琴|珠)", "談", zh)
            if en+"\x1f"+zh in out and spoken_zh == zh: return
            a,b,c = (root / f"{i}-{k}.mp3" for k in ["en","zh","both"])
            await asyncio.gather(render(en,"en-US-JennyNeural",a), render(spoken_zh,"zh-TW-HsiaoChenNeural",b))
            # Concatenate decoded streams into one clip, so bilingual playback does not require another gesture.
            subprocess.run(["ffmpeg","-loglevel","error","-y","-i",str(b),"-i",str(a),"-filter_complex","[0:a][1:a]concat=n=2:v=0:a=1","-b:a","48k",str(c)],check=True)
            def data(path): return "data:audio/mpeg;base64,"+base64.b64encode(path.read_bytes()).decode()
            out[en+"\x1f"+zh]={"en":data(a),"zh":data(b),"both":data(c)}
        await asyncio.gather(*(pair(i,en,zh) for i,(en,zh) in enumerate(PAIRS) if en and zh))
    path=pathlib.Path("games/lab/piano/lesson-clips.js")
    path.write_text("window.KAPianoClips="+json.dumps(out,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    print(f"{len(out)} validated bilingual teaching cards, {path.stat().st_size} bytes")
asyncio.run(main())
