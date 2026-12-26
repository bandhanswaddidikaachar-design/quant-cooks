/**
 * Dependency-free WebGL scene: the QuantCooks mark (an extruded octagon with a
 * square hole) with one small cube per tool orbiting it. Loaded on demand.
 */

type Mat4 = number[]

const identity = (): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Array<number>(16)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3]
    }
  }
  return out
}

function translate(x: number, y: number, z: number): Mat4 {
  const m = identity()
  m[12] = x
  m[13] = y
  m[14] = z
  return m
}

function scale(s: number): Mat4 {
  return [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]
}

function rotateX(a: number): Mat4 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
}

function rotateY(a: number): Mat4 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
}

function perspective(fov: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fov / 2)
  const d = 1 / (near - far)
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * d, -1, 0, 0, 2 * far * near * d, 0]
}

type Point = readonly [number, number]

/** Interleaved position + normal. */
function markGeometry(): number[] {
  const k = 0.414
  const o: Point[] = [
    [1, -k], [1, k], [k, 1], [-k, 1], [-1, k], [-1, -k], [-k, -1], [k, -1],
  ]
  const tr: Point = [0.5, 0.5]
  const tl: Point = [-0.5, 0.5]
  const bl: Point = [-0.5, -0.5]
  const br: Point = [0.5, -0.5]
  const face: Point[][] = [
    [o[0], o[1], tr], [o[0], tr, br], [o[1], o[2], tr],
    [o[2], o[3], tl], [o[2], tl, tr], [o[3], o[4], tl],
    [o[4], o[5], bl], [o[4], bl, tl], [o[5], o[6], bl],
    [o[6], o[7], br], [o[6], br, bl], [o[7], o[0], br],
  ]
  const depth = 0.24
  const out: number[] = []
  for (const tri of face) {
    for (const p of tri) out.push(p[0], p[1], depth, 0, 0, 1)
    for (const p of [tri[0], tri[2], tri[1]]) out.push(p[0], p[1], -depth, 0, 0, -1)
  }
  const wall = (ring: Point[], direction: 1 | -1) => {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      const nx = (direction * (b[1] - a[1])) / length
      const ny = (-direction * (b[0] - a[0])) / length
      for (const [p, z] of [[a, depth], [a, -depth], [b, -depth], [a, depth], [b, -depth], [b, depth]] as const) {
        out.push(p[0], p[1], z, nx, ny, 0)
      }
    })
  }
  wall(o, 1)
  wall([tr, tl, bl, br], -1)
  return out
}

function cubeGeometry(): number[] {
  const out: number[] = []
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const corner = (u: number, v: number) => {
        const p = [0, 0, 0]
        const n = [0, 0, 0]
        p[axis] = sign
        p[(axis + 1) % 3] = u
        p[(axis + 2) % 3] = v
        n[axis] = sign
        out.push(...p, ...n)
      }
      corner(-1, -1); corner(1, -1); corner(1, 1)
      corner(-1, -1); corner(1, 1); corner(-1, 1)
    }
  }
  return out
}

const VERTEX = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uProjection;
uniform mat4 uModel;
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vPosition = world.xyz;
  vNormal = mat3(uModel) * aNormal;
  gl_Position = uProjection * world;
}`

const FRAGMENT = `
precision mediump float;
uniform vec3 uColor;
uniform float uGlow;
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(-vPosition);
  vec3 light = normalize(vec3(-0.45, 0.7, 0.55));
  float diffuse = max(dot(n, light), 0.0);
  float shine = pow(max(dot(reflect(-light, n), view), 0.0), 28.0);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 2.5);
  vec3 color = uColor * (0.28 + 0.72 * diffuse + uGlow)
    + vec3(1.0, 0.86, 0.72) * shine * 0.6
    + vec3(0.25, 0.55, 1.0) * rim * 0.55;
  gl_FragColor = vec4(color, 1.0);
}`

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export interface SceneOptions {
  colors: string[]
  animate: boolean
  onReady: () => void
  onFail: () => void
}

/** Starts the scene and returns a disposer. Calls onFail if WebGL is unusable. */
export function startHeroScene(canvas: HTMLCanvasElement, options: SceneOptions): () => void {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
  const noop = () => {}
  if (!gl) {
    options.onFail()
    return noop
  }

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    options.onFail()
    return noop
  }
  gl.useProgram(program)

  const aPos = gl.getAttribLocation(program, 'aPos')
  const aNormal = gl.getAttribLocation(program, 'aNormal')
  const uProjection = gl.getUniformLocation(program, 'uProjection')
  const uModel = gl.getUniformLocation(program, 'uModel')
  const uColor = gl.getUniformLocation(program, 'uColor')
  const uGlow = gl.getUniformLocation(program, 'uGlow')

  const upload = (data: number[]) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    return { buffer, count: data.length / 6 }
  }
  const mark = upload(markGeometry())
  const cube = upload(cubeGeometry())

  const use = (mesh: { buffer: WebGLBuffer | null }) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(aNormal)
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 24, 12)
  }

  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  const colors = options.colors.map(hexToRgb)
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let animate = options.animate
  let visible = true
  let frame = 0
  let ready = false
  let seconds = 2.4
  let previous = 0
  let slowFrames = 0

  const draw = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio))
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    gl.viewport(0, 0, width, height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    pointer.x += (pointer.tx - pointer.x) * 0.06
    pointer.y += (pointer.ty - pointer.y) * 0.06

    const aspect = width / height
    gl.uniformMatrix4fv(uProjection, false, perspective(0.72, aspect, 0.1, 30))
    // Pull back on narrow canvases so the whole orbit stays in frame.
    const world = multiply(
      translate(0, 0, -7 / Math.min(1, aspect / 1.15)),
      multiply(rotateX(pointer.y * 0.25), rotateY(pointer.x * 0.35)),
    )

    use(mark)
    const markModel = multiply(
      world,
      multiply(rotateY(Math.sin(seconds * 0.35) * 0.6), multiply(rotateX(-0.12), scale(1.1))),
    )
    gl.uniformMatrix4fv(uModel, false, markModel)
    gl.uniform3f(uColor, 1, 0.42, 0.21)
    gl.uniform1f(uGlow, 0.04)
    gl.drawArrays(gl.TRIANGLES, 0, mark.count)

    use(cube)
    const orbit = multiply(world, rotateX(0.42))
    colors.forEach((color, i) => {
      const angle = (i / colors.length) * Math.PI * 2 + seconds * 0.11
      const radius = 1.85 + (i % 3) * 0.3
      const model = multiply(
        orbit,
        multiply(
          translate(Math.cos(angle) * radius, Math.sin(angle * 2 + i) * 0.28, Math.sin(angle) * radius),
          multiply(rotateY(seconds * 0.6 + i), multiply(rotateX(seconds * 0.4 + i), scale(0.11))),
        ),
      )
      gl.uniformMatrix4fv(uModel, false, model)
      gl.uniform3f(uColor, color[0], color[1], color[2])
      gl.uniform1f(uGlow, 0.18)
      gl.drawArrays(gl.TRIANGLES, 0, cube.count)
    })

    if (!ready) {
      ready = true
      options.onReady()
    }
  }

  const tick = (now: number) => {
    frame = 0
    const delta = previous ? now - previous : 16
    previous = now
    // A device that cannot hold about 24 fps keeps a still frame instead.
    slowFrames = delta > 42 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames > 45) animate = false
    seconds += Math.min(delta, 50) / 1000
    draw()
    schedule()
  }

  const schedule = () => {
    if (animate && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick)
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    previous = 0
  }

  const onPointer = (event: PointerEvent) => {
    pointer.tx = event.clientX / window.innerWidth - 0.5
    pointer.ty = event.clientY / window.innerHeight - 0.5
  }
  const onVisibility = () => (document.hidden ? stop() : schedule())
  const onLost = (event: Event) => {
    event.preventDefault()
    stop()
    animate = false
    options.onFail()
  }

  const resize = new ResizeObserver(() => {
    if (!frame) draw()
  })
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) schedule()
    else stop()
  })

  resize.observe(canvas)
  sight.observe(canvas)
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onLost)
  if (animate) window.addEventListener('pointermove', onPointer, { passive: true })

  draw()
  schedule()

  return () => {
    stop()
    resize.disconnect()
    sight.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onLost)
    window.removeEventListener('pointermove', onPointer)
  }
}
