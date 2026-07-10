// Small helpers shared by node GLSL emitters.

export function f(n: number): string {
  if (!Number.isFinite(n)) n = 0
  const s = n.toString()
  return s.includes('.') || s.includes('e') ? s : `${s}.0`
}

export function vec3Lit(v: [number, number, number]): string {
  return `vec3(${f(v[0])}, ${f(v[1])}, ${f(v[2])})`
}
