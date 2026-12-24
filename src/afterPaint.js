// Runs `work` once the browser has shown what is on the page now. Returns a way to call it off.
export function afterPaint(work) {
  let timer
  const frame = requestAnimationFrame(() => { timer = setTimeout(work) })
  return () => {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
  }
}
