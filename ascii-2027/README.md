# nathan_2027

글자로만 그리는 서울의 새해. 한강 너머 도시에 불이 켜지고, 강에서 올라온 불빛 리본이 2026을 쓴다.
도시가 잠시 어두워지고, 불꽃 하나가 강을 건너와 정확히 8.0초에 6에 부딪히면 6이 흩어졌다가 7로 다시 그려진다.
이어서 불꽃놀이와 금빛 비. 아래 창에는 그 장면을 만드는 실제 코드가 보인다.

- `src/nathan_2027.js` : 화면에 보이는 장면 코드
- `src/night.js` : 점을 글자로 그리는 엔진(WebGL2)
- `src/pane.js`, `src/page.js` : 코드 창, 화면 구성
- `python3 build.py` : `src/`를 합쳐 `index.html`을 만든다

코드 창의 파란 줄은 장면에 맞춘 연출이다. 폭죽 줄은 `fire(...)`에 적힌 시각에 켜진다.

## MP4로 뽑기

```bash
PAGE=index.html node ../ascii-village/render.cjs 0 1200 video.mp4   # 1440x2560, 60fps, 20초
ffmpeg -i video.mp4 -c:v libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart nathan_2027.mp4
```
