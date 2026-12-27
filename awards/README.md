# 上场 · 颁奖视频制作

[打开制作页](https://vanilla99.github.io/cut/awards/)　·　[40 秒操作示范](https://www.bilibili.com/video/BV1oZ2LzrEup/)　·　[下载 20 人练习包](https://vanilla99.github.io/cut/awards/practice.zip)　·　[制作 LED 测试图](https://vanilla99.github.io/cut/screen/)

名单里有两位程远。译制组这位得了最佳字幕翻译奖，声音组那位得了最佳现场调音奖。两张照片都用姓名命名，怎么区分？

给表格加一列「照片名」。第 7 行获奖者用 `07.jpg`，第 13 行用 `13.jpg`。照片乱序选择也能对应。下面是同一条 130 秒 MP4 的第 44 秒和第 80 秒。

![两位程远的照片和奖项分别出现在视频里](two-names.jpg)

## 拿一份虚构名单彩排

1. 用电脑浏览器打开制作页。解压练习包，点「导入名单」，选 `example.xlsx`。也可以从 Excel 或 WPS 直接复制。
2. 点「配照片」，一次选中 `photos` 中的 20 张照片。核对两位程远的奖项，调整标题和每个人的停留时间。
3. 「保存副本」会得到一个带文字和压缩照片的网页。留着这个文件，临时改名单时可以重开。「导出视频」会得到播放器使用的成片。播放前在目标电脑上预演。

名单和图片在浏览器本地处理。请妥善保管自己的副本。每场 1 至 100 人，输出比例 16∶9。设备的编码能力决定是否可选 MP4、WebM 或静音输出。遇到异形幕或拼接屏，请先向控台确认实际像素。

## How a roster becomes a movie

[Open the editor](https://vanilla99.github.io/cut/awards/) in a recent desktop browser. The interface is in Chinese. Press **导出视频** to export the built-in four-person rehearsal, or try the [20-person workbook and photos](https://vanilla99.github.io/cut/awards/practice.zip). The two people pictured above share the same name but have different photo filenames. One translates subtitles, the other mixes live sound.

- The intro and closing take five seconds each. With 20 people at six seconds each, a 24 fps render needs 3,120 frames. The renderer passes each frame index divided by 24 to a canvas drawing function. The preview clock and the speed of the encoder can differ.
- [The encoder](encoder/export.mjs) uses Mediabunny 1.66.8. It waits for each `CanvasSource.add`, adds stereo PCM in one-second blocks, and sends positional writes from a chunked `StreamTarget` into 4 MiB Blob pages. Header rewrites can replace earlier bytes. The browser still has to retain the resulting movie until download.
- [The score](encoder/score.mjs) has a fixed beginning and ending. Both interactive preview and export ask for a range of stereo samples at 48 kHz, using the same cut positions and crossfades. This makes it possible to start playback inside a repeated phrase.
- On our test Mac, the 20-person export had 3,120 H.264 frames at 1920 × 1080 and a stereo AAC track. A separate four-person test produced VP9 and Opus at 1280 × 720. Other browsers can expose a different set of encoders.

These two source modules document the export path. [index.html](index.html) is the complete standalone editor. The “素材与许可” panel contains software attributions. All example names and events are fictional. ImageGen created the portraits and Sound created the music. Vanilla99 built the tool with help from Codex.
