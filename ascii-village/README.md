# snowy_village

글자로만 그리는 눈 오는 크리스마스 마을. 17초 동안 눈 덮인 골짜기에 트리, 오두막, 교회, 가로등, 눈사람, 선물이 차례로 지어지고
트리가 점등된다. 아래(가로 화면에서는 오른쪽) 창에는 그 장면을 만드는 실제 소스가 진행에 맞춰 흐른다.

## 노트북에서 보기

`index.html`을 크롬·사파리·엣지에서 연다. 설치도 인터넷도 필요 없다. (WebGL2 사용)

- 드래그: 마을 둘러보기
- `다시 보기`: 처음부터 / `소리 켜기`: 오르골 음악

## 고치기

`index.html` 안의 `<script id="scene">`이 화면에 보이는 바로 그 코드다. 숫자를 바꾸고 새로고침하면
장면과 코드 창이 함께 바뀐다. `at(시작, 끝)` 다음 줄부터 놓이는 것들이 그 시간 사이에 나타난다.

## MP4로 뽑기 (Node, Playwright, ffmpeg 필요)

```bash
node render.js 0 1056 video.mp4      # 1080x1920, 60fps, 17.6초
node audio.js music.f32              # 48kHz 스테레오 원본 음악
ffmpeg -i video.mp4 -f f32le -ar 48000 -ac 2 -i music.f32 -t 17.6 \
  -af "volume=3dB,alimiter=limit=0.89:level=0,afade=t=out:st=16.6:d=1" \
  -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k snowy_village.mp4
```
