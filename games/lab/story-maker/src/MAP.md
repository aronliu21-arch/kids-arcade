# story-maker source map (v2: book maker)

Edit these files, then run `python3 games/lab/story-maker/build.py` (never edit index.html by hand). `shell.html` holds the page markup.
The old branching-story game lives on as `games/lab/story-maker-classic/` (its own src/).

- `css/01.css` styles: library, editor split (landscape: picture left / tools right; upright: picture on top), sheets, draw screen, intro
- `js/01-base.js`: PAGE_SRC (page snapshot for book files), helpers ($, esc, toast, rand, clamp, sticker, emojiSticker, spriteOf), W/H, illustrated backgrounds BG + bgCanvas, ACX/OUTN (one audio output so the movie can record sound), VERSION, book
- `js/02-stage.js`: mountStage living-picture engine (idle moves, actions/DUR, speech bubbles, effects, drag/select in director mode, S.play/S.reset/S.onDone); a page's `steps` play in order
- `js/03-sound.js`: SOUNDS library + SFX (Web Audio), SAY (KAVoice or fallback), recorded clips (decodeClip/playClip), playLine (rec > typed words > library sound), microphone recStart/recStop
- `js/04-store.js`: IndexedDB `story-books-1`; v2.1 saving: touch() bumps book.rev → queued flushSave() (each write read back), ensureSaved() before leaving/reading/sharing (failure → saveFailBox, draft stays), leaving() on pagehide + localStorage draft, recoverDrafts() on start; uid, AUTHORS, MAXI=30 items/page, newPage, pruneMedia
- `js/05-ui.js`: library (shelf, book menu, new book, import 📥), editor (pages, panel, steps list, pickers: characters, backgrounds, effects, actions, sounds, say, recorder), reader + The End
- `js/01b-bgmore.js`: 20 extra backgrounds (fantasy, battle, sports, everyday) added to BG/BGS
- `js/06-draw.js`: drawing tool (pens, fill, eraser, emoji stickers) → openDraw(what,img,cb,transparent,scene)
- `js/07-share.js`: save & share (book movie with voices/sounds, page pictures, book file = this page + BOOK_EMBED), Google Photos via gphotos.js, start-up, window.__test / window.__sm
- `js/09-intro.js`: opening animation; closes the outer `{` block opened in 01-base.js

Data: book {id,title,author,pages[],media{id:dataURL}}; page {bg ('meadow' or 'img:<mid>'), fx, actors[{id,img|e,x,y,s,m,face,name}], steps[{id,who|null,k,t,pitch,rec,snd,x,y}]}

Trap fixed in v2.1: never reassign the global `book` for thumbnails (pageStill takes the book's media explicitly) — async cover drawing used to swap the open book for a stale shelf copy.
