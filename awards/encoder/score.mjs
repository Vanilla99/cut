// The embedded 34 s recording has 5 s of introduction, four 6 s phrases,
// and a resolution at 29 s. All cut positions are in samples, including seeks.
export const scoreRate = 48000
const fade = Math.round(.045 * scoreRate)

function edits(total) {
  // Keep the last 4–9 s of awards and the complete 5 s coda. Make the one
  // variable cut in the quiet pizzicato gap, before the next half-beat.
  const last = 4 + (total - 14) % 6
  const full = total - 10 - last
  const cut = full + 6 + Math.floor((last - 3) / 2)
  const parts = [{at: 0, shift: 0}]
  function add(second, offset) {
    parts.push({at: Math.round((second + .430) * scoreRate), shift: offset * scoreRate})
  }
  // Reuse three whole phrases. The strong low notes stay on the original
  // beat grid. At 34 s the recording passes through without a single edit.
  for (let elapsed = 0; cut - elapsed > 27; elapsed += 18) {
    add(elapsed + 24, -elapsed - 18)
  }
  if (parts.at(-1).shift !== (34 - total) * scoreRate) add(cut, 34 - total)
  return parts
}

// Stereo planar f32, left channel followed by right. Crossfades use absolute
// sample positions, so playing from a seek and rendering in blocks agree.
export function renderScoreRange(track, total, first, count) {
  if (!Number.isInteger(total) || total < 14 || !Number.isInteger(first) || first < 0 ||
      !Number.isInteger(count) || count < 0 || first + count > total * scoreRate) {
    throw Error('配乐时长或播放位置无效，请检查名单和每人时长。')
  }
  const parts = edits(total)
  const output = new Float32Array(count * 2)
  for (let i = 0; i < parts.length; i++) {
    const {at, shift} = parts[i]
    const a = Math.max(first, at)
    const b = Math.min(first + count, parts[i + 1]?.at ?? Infinity)
    if (b <= a) continue
    for (let ch = 0; ch < 2; ch++) {
      const source = track.getChannelData(ch)
      const offset = ch * count - first
      output.set(source.subarray(a + shift, b + shift), offset + a)
      if (!i || a >= at + fade) continue
      const old = parts[i - 1].shift
      for (let j = a; j < Math.min(b, at + fade); j++) {
        const mix = .5 - .5 * Math.cos(Math.PI * (j - at) / fade)
        output[offset + j] = (1 - mix) * source[old + j] + mix * source[shift + j]
      }
    }
  }
  return output
}

export function createScore(url) {
  let decoded, current
  async function decode() {
    try {
      const data = await (await fetch(url)).arrayBuffer()
      const decoder = new OfflineAudioContext(2, 1, scoreRate)
      const track = await decoder.decodeAudioData(data)
      if (track.numberOfChannels !== 2 || track.sampleRate !== scoreRate || Math.abs(track.duration - 34) > .1) {
        throw Error('配乐格式与内置音轨不符。')
      }
      return track
    } catch (cause) {
      throw Error('无法读取内置配乐，请重新打开完整文件，或关闭配乐后继续。', {cause})
    }
  }
  function prepare() {
    return decoded ??= decode()
  }
  function stop() {
    const active = current
    current = null
    if (!active) return
    active.cancel()
    for (const source of active.nodes) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    active.nodes.clear()
    void active.ctx.close().catch(() => {})
  }
  async function play(startSec, totalSec) {
    stop()
    const first = Math.max(0, Math.round(startSec * scoreRate))
    const end = totalSec * scoreRate
    if (first >= end) return
    let active
    try {
      // Start the context in the click handler, before waiting for decoding.
      const ctx = new AudioContext()
      active = current = {ctx, nodes: new Set()}
      const canceled = new Promise(resolve => { active.cancel = resolve })
      const ready = await Promise.race([Promise.all([prepare(), ctx.resume()]), canceled])
      if (current !== active) return
      const [track] = ready
      let next = first, origin
      // At most two short blocks are resident. The second keeps playing
      // while the end callback of the first supplies the next block.
      function enqueue() {
        if (current !== active || next >= end) return
        const size = Math.min(end - next, scoreRate * 4)
        const pcm = renderScoreRange(track, totalSec, next, size)
        const block = ctx.createBuffer(2, size, scoreRate)
        block.copyToChannel(pcm.subarray(0, size), 0)
        block.copyToChannel(pcm.subarray(size), 1)
        const source = ctx.createBufferSource()
        source.buffer = block
        source.connect(ctx.destination)
        source.onended = () => {
          source.disconnect()
          active.nodes.delete(source)
          if (current !== active) return
          enqueue()
          if (!active.nodes.size) stop()
        }
        origin ??= ctx.currentTime
        source.start(origin + (next - first) / scoreRate)
        active.nodes.add(source)
        next += size
      }
      enqueue()
      enqueue()
    } catch (cause) {
      if (active && current !== active) return
      stop()
      throw Error('无法播放配乐，请检查浏览器的声音权限，或关闭配乐后继续。', {cause})
    }
  }
  return {prepare, play, stop}
}
