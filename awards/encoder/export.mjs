import {
  AudioSample, AudioSampleSource, CanvasSource, Mp4OutputFormat, Output,
  Quality, StreamTarget, WebMOutputFormat, canEncodeAudio, canEncodeVideo
} from 'mediabunny'
import {renderScoreRange, scoreRate} from './score.mjs'

const fps = 24
const stereo = {numberOfChannels: 2, sampleRate: scoreRate}
function codecs(format, width) {
  const mp4 = format === 'mp4'
  const rate = width > 1280 ? (mp4 ? 7200000 : 5200000) : (mp4 ? 4000000 : 2800000)
  return {
    video: {codec: mp4 ? 'avc' : 'vp9', quality: new Quality({bitrate: rate}), latencyMode: 'quality'},
    audio: {codec: mp4 ? 'aac' : 'opus', quality: new Quality({bitrate: mp4 ? 160000 : 128000})}
  }
}

async function supported(format, width, height, sound) {
  if (typeof VideoFrame === 'undefined' || (sound && typeof AudioData === 'undefined')) return false
  const {video, audio} = codecs(format, width)
  const [v, a] = await Promise.all([
    canEncodeVideo(video.codec, {width, height, frameRate: fps, quality: video.quality, latencyMode: video.latencyMode}),
    !sound || canEncodeAudio(audio.codec, {...stereo, quality: audio.quality})
  ])
  return v && a
}

export async function exportOptions({width, height, sound}) {
  const [mp4, webm] = await Promise.all(['mp4', 'webm'].map(f => supported(f, width, height, sound)))
  return {mp4, webm}
}

// Keep encoded data in Blob pages instead of reserving and copying a giant
// contiguous ArrayBuffer. Both containers patch headers after writing media.
function movieFile(format) {
  const size = 4 * 1024 * 1024
  const pages = []
  const sink = new WritableStream({
    write({position, data}) {
      const page = Math.floor(position / size)
      const offset = position % size
      const previous = pages[page] ?? new Blob()
      if (offset > previous.size || offset + data.byteLength > size) throw Error('写入视频分段失败。')
      pages[page] = new Blob([previous.slice(0, offset), data, previous.slice(offset + data.byteLength)])
    }
  })
  return {
    target: new StreamTarget(sink, {chunked: true, chunkSize: size}),
    finish: () => new Blob(pages, {type: 'video/' + format})
  }
}

function check(signal) {
  if (signal?.aborted) throw new DOMException('已取消导出。', 'AbortError')
}

async function addMusic(audio, track, t, duration) {
  const start = t * scoreRate
  const count = Math.min(scoreRate, duration * scoreRate - start)
  const sample = new AudioSample({
    ...stereo, format: 'f32-planar', timestamp: t,
    data: renderScoreRange(track, duration, start, count)
  })
  try {
    await audio.add(sample)
  } finally {
    sample.close()
  }
}

export async function renderMovie({width, height, duration, format, score, draw, signal, progress = () => {}}) {
  check(signal)
  if (!['mp4', 'webm'].includes(format)) throw Error('请选择 MP4 或 WebM 格式。')
  if (!Number.isInteger(duration) || duration <= 0) throw Error('视频时长无效，请检查名单。')
  progress(0)
  check(signal)
  // Web Audio decoding is shared with preview and is not abortable itself.
  // Stop waiting immediately without invalidating that cache.
  let output, canvas, cancel
  const aborted = new Promise(resolve => { cancel = resolve })
  signal?.addEventListener('abort', cancel, {once: true})
  try {
    const canEncode = await Promise.race([supported(format, width, height, !!score), aborted])
    check(signal)
    if (!canEncode) {
      throw Error('当前浏览器不能导出所选格式，请切换格式或使用新版桌面浏览器。')
    }
    const track = score ? await Promise.race([score.prepare(), aborted]) : null
    check(signal)
    const file = movieFile(format)
    const encoding = codecs(format, width)
    const container = format === 'mp4' ? new Mp4OutputFormat({fastStart: 'reserve'}) : new WebMOutputFormat()
    output = new Output({format: container, target: file.target})
    canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', {alpha: false})
    if (!ctx) throw Error('无法创建导出画布。')
    const frames = fps * duration
    const video = new CanvasSource(canvas, encoding.video)
    output.addVideoTrack(video, {frameRate: fps, maximumPacketCount: frames})
    const audio = track && new AudioSampleSource(encoding.audio)
    // AAC has 1024 samples per packet plus a few priming/padding packets.
    if (audio) output.addAudioTrack(audio, {maximumPacketCount: Math.ceil(duration * scoreRate / 1024) + 16})
    await output.start()
    let lastUpdate = performance.now()
    for (let i = 0; i < frames; i++) {
      check(signal)
      const t = i / fps
      draw(ctx, t)
      check(signal)
      await video.add(t, 1 / fps)
      if (audio && i % fps === 0) {
        check(signal)
        await addMusic(audio, track, t, duration)
      }
      // Let the page paint progress and handle cancellation even if all
      // encoders resolve synchronously. Avoid tying speed to screen refresh.
      if (performance.now() - lastUpdate >= 80) {
        progress(.98 * (i + 1) / frames)
        await new Promise(resolve => setTimeout(resolve, 0))
        lastUpdate = performance.now()
      }
    }
    check(signal)
    progress(.99)
    check(signal)
    await output.finalize()
    check(signal)
    const blob = file.finish()
    if (!blob.size) throw Error('没有生成视频数据。')
    progress(1)
    return blob
  } catch (cause) {
    if (output && output.state !== 'finalized') await output.cancel()
    check(signal)
    if (!output) throw cause
    throw Error('导出未完成，请尝试 720p、换一种格式，或分批导出较长的名单。', {cause})
  } finally {
    signal?.removeEventListener('abort', cancel)
    if (canvas) canvas.width = canvas.height = 0
  }
}
