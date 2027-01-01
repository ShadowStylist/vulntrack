import { useEffect, useRef } from 'react'

const spread = (count) => Array.from({ length: count }, (_, i) => { // evenly spaced points on a sphere
  const y = 1 - (2 * (i + 0.5)) / count
  const r = Math.sqrt(1 - y * y)
  const angle = i * Math.PI * (3 - Math.sqrt(5))
  return [r * Math.cos(angle), y, r * Math.sin(angle)]
})
const DOTS = spread(700)
const NODES = spread(70)
const LINKS = NODES.flatMap((a, i) => NODES.slice(i + 1)
  .filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.5)
  .map((b) => [a, b]))

/** A slowly turning network globe. Decoration only: it does not show data. */
export default function Globe({ className }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    let visible = true

    function draw(time) {
      const { width, height } = canvas
      const radius = Math.min(width, height) * 0.46
      const turn = time / 9000
      const [sin, cos] = [Math.sin(turn), Math.cos(turn)]
      const place = ([x, y, z]) => [
        width / 2 + (x * cos + z * sin) * radius, height / 2 + y * radius, z * cos - x * sin]
      const fade = (depth) => 0.08 + 0.82 * Math.max(0, depth)

      ctx.clearRect(0, 0, width, height)
      const glow = ctx.createRadialGradient(width / 2, height / 2, radius * 0.2, width / 2, height / 2, radius)
      glow.addColorStop(0, 'rgb(6 50 50 / 0.25)')
      glow.addColorStop(0.85, 'rgb(14 110 110 / 0.35)')
      glow.addColorStop(1, 'rgb(61 240 220 / 0.55)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(width / 2, height / 2, radius, 0, 7)
      ctx.fill()

      ctx.lineWidth = devicePixelRatio
      for (const [a, b] of LINKS) {
        const [ax, ay, az] = place(a)
        const [bx, by, bz] = place(b)
        ctx.strokeStyle = `rgb(61 240 220 / ${fade((az + bz) / 2) * 0.45})`
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
      }
      for (const [points, size] of [[DOTS, 1], [NODES, 2.2]]) {
        for (const point of points) {
          const [x, y, z] = place(point)
          ctx.fillStyle = `rgb(150 250 240 / ${fade(z)})`
          ctx.beginPath()
          ctx.arc(x, y, size * devicePixelRatio, 0, 7)
          ctx.fill()
        }
      }
    }
    function loop(time) {
      draw(time)
      if (!still && visible) frame = requestAnimationFrame(loop)
    }
    function restart() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(loop)
    }
    const resize = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * devicePixelRatio
      canvas.height = canvas.clientHeight * devicePixelRatio
      restart()
    })
    const seen = new IntersectionObserver(([entry]) => { // rest while scrolled out of view
      visible = entry.isIntersecting
      restart()
    })
    resize.observe(canvas)
    seen.observe(canvas)
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect() }
  }, [])
  return <canvas ref={ref} aria-hidden="true" className={className} />
}
