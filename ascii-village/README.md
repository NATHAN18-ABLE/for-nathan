# snowy_village

글자로만 그리는 눈 오는 크리스마스 마을. 20초 동안 눈 덮인 골짜기에 트리, 오두막, 교회, 가로등, 눈사람, 선물이 차례로 지어지고
트리가 점등되면 산타의 썰매가 달 앞을 지나간다. 아래(가로 화면에서는 오른쪽) 창에는 그 장면을 만드는 실제 소스가 보인다.
코드는 반복문 안을 한 줄씩 밟아 가고, 줄 끝에 그 순간의 변수 값이, 맨 아래에는 방금 찍힌 점의 줄 번호·재료·좌표가 출력된다. 왼쪽 숫자는 그 줄이 지금까지 찍은 점의 수다.
(코드는 페이지를 열 때 1~2초 만에 전부 실행되고, 그 기록에서 일부를 골라 20초에 맞춰 천천히 다시 보여준다.)

## 노트북에서 보기

`index.html`을 크롬·사파리·엣지에서 연다. 설치도 인터넷도 필요 없다. (WebGL2 사용)

- 드래그: 마을 둘러보기
- `다시 보기`: 처음부터

## 고치기

`index.html` 안의 `<script id="scene">`이 화면에 보이는 바로 그 코드다. 숫자를 바꾸고 새로고침하면
장면과 코드 창이 함께 바뀐다. `at(시작, 끝)` 다음 줄부터 놓이는 것들이 그 시간 사이에 나타난다.

## MP4로 뽑기 (Node, Playwright, ffmpeg 필요)

```bash
node render.cjs 0 1200 video.mp4      # 1440x2560, 60fps, 20초
ffmpeg -i video.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart snowy_village.mp4
```

## 코드 창 영상 (최종본에 쓰는 방식)

`code-pane.html`은 산타 영상과 같은 모양의 코드 창(1440x806)이다. 장면마다 보여줄 줄과 시간은 파일 안의 `PARTS`에 있다.
마을 영상의 아래쪽(y=1754)에 덮어 붙인다.

```bash
node code-pane.cjs 3,5.2 png               # 3초, 5.2초 화면을 s_3.png, s_5.2.png로 확인
node code-pane.cjs 0 1200 pane.mp4         # 60fps, 20초
ffmpeg -i video.mp4 -i pane.mp4 -filter_complex "overlay=0:1754,format=yuv420p" -c:v libx264 -crf 15 -movflags +faststart nathan_christmas.mp4
```
