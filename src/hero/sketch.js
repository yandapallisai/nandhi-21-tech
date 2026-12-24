import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { PALETTE as P } from '../palette.js'

// Turns the 3D scene into a pencil drawing, and the drawing back into the finished thing.
// Outlines come from sudden changes in surface direction, depth or brightness; the shading is
// hatching that gets denser where the scene is darker. Both come from the real scene, so the
// sketch and the product always line up.
const screenColor = (color) => new THREE.Color(color).convertLinearToSRGB()

const fragmentShader = /* glsl */ `
  uniform sampler2D beauty, shape, depth;
  uniform vec2 size;          // in CSS pixels
  uniform float drawn, shaded, built, boil;
  uniform vec3 peek;          // centre in CSS pixels, radius
  uniform vec3 paper, graphite, night, dusk;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float light(vec4 c) { return dot(pow(min(c.rgb, 1.0), vec3(0.4545)), vec3(0.3, 0.59, 0.11)); }

  // How much of a line passes through here, with the hand's wobble added by the caller.
  float outline(vec2 at, float width) {
    vec2 x = vec2(width / size.x, 0.0), y = vec2(0.0, width / size.y);
    vec4 n1 = texture2D(shape, at - x), n2 = texture2D(shape, at + x);
    vec4 n3 = texture2D(shape, at - y), n4 = texture2D(shape, at + y);
    float turn = length(n1 - n2) + length(n3 - n4);
    float d = texture2D(depth, at).x;
    float jump = abs(texture2D(depth, at - x).x + texture2D(depth, at + x).x - 2.0 * d)
      + abs(texture2D(depth, at - y).x + texture2D(depth, at + y).x - 2.0 * d);
    float tone = abs(light(texture2D(beauty, at - x)) - light(texture2D(beauty, at + x)))
      + abs(light(texture2D(beauty, at - y)) - light(texture2D(beauty, at + y)));
    return max(max(smoothstep(0.3, 0.9, turn), smoothstep(0.004, 0.02, jump / (1.0001 - d))),
      smoothstep(0.08, 0.3, tone) * 0.75);
  }

  float hatch(vec2 p, float angle, float gap) {
    float c = cos(angle), s = sin(angle);
    vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    q.y += (noise(q * vec2(0.012, 0.05) + boil) - 0.5) * 5.0;
    float row = floor(q.y / gap);
    float stroke = abs(fract(q.y / gap) - 0.5) * gap;
    // Each stroke has its own weight and breaks off now and then.
    float weight = 0.55 + 0.45 * noise(vec2(q.x * 0.02 + row * 7.3, row));
    return smoothstep(1.3, 0.35, stroke) * weight;
  }

  void main() {
    vec2 p = vUv * size;
    vec4 raw = texture2D(beauty, vUv);
    float solid = texture2D(shape, vUv).a;

    // ---- The pencil drawing ----
    vec2 wobble = vec2(noise(p * 0.018 + boil * 3.1), noise(p * 0.018 + 40.0 + boil * 3.1)) - 0.5;
    vec2 second = vec2(noise(p * 0.011 + 90.0 + boil), noise(p * 0.011 + 140.0 + boil)) - 0.5;
    float line = outline(vUv + wobble * 3.0 / size, 1.0);
    line = max(line, outline(vUv + (second * 7.0 + 0.8) / size, 0.8) * 0.5);
    float grain = hash(floor(p * 1.5));
    line *= 0.62 + 0.38 * smoothstep(0.1, 0.6, grain * 0.6 + noise(p * 0.3) * 0.6);

    float tone = mix(1.0 - raw.a * 1.5, pow(light(raw), 0.8), solid);
    float shade = hatch(p, 0.78, 6.5) * smoothstep(0.82, 0.5, tone) * 0.5;
    shade = max(shade, hatch(p + 31.0, 0.95, 5.5) * smoothstep(0.55, 0.25, tone) * 0.62);
    shade = max(shade, hatch(p, -0.6, 6.0) * smoothstep(0.32, 0.1, tone) * 0.6);
    shade *= 0.6 + 0.4 * grain;

    // Lines and shading appear in a sweep from left to right.
    float along = vUv.x * 0.9 + (1.0 - vUv.y) * 0.1 + (noise(p * 0.012) - 0.5) * 0.09;
    line *= smoothstep(0.0, 0.03, drawn - along);
    shade *= smoothstep(0.0, 0.07, shaded - along);

    vec3 sheet = paper * (0.985 + 0.03 * noise(p * 0.7) - 0.012 * hash(p));
    vec3 drawing = mix(sheet, graphite, clamp(max(line * 0.9, shade), 0.0, 1.0));

    // ---- The finished product ----
    vec3 color = linearToOutputTexel(vec4(toneMapping(raw.rgb / max(raw.a, 0.001)), 1.0)).rgb;
    vec2 middle = (vUv - vec2(0.5, 0.45)) * vec2(size.x / size.y, 1.0);
    vec3 room = mix(dusk, night, smoothstep(0.0, 1.0, length(middle)));
    room += (hash(p) - 0.5) / 255.0;

    // ---- The change from one to the other ----
    float edge = along + (noise(p * 0.03) - 0.5) * 0.05 + (noise(p * vec2(0.004, 0.09)) - 0.5) * 0.08;
    float done = smoothstep(0.0, 0.012, built - edge);
    float look = peek.z * (0.85 + 0.3 * noise(p * 0.03 + 7.0));
    float peeked = smoothstep(0.0, 5.0, look - length(p - peek.xy));

    vec3 result = mix(drawing, mix(room, color, raw.a), done);
    // Peeking colours in the objects but leaves the paper alone.
    result = mix(result, color, peeked * solid * (1.0 - done));
    gl_FragColor = vec4(result, 1.0);
  }`

export function createSketch(renderer) {
  const shape = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
  shape.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
  const beauty = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  const normals = new THREE.MeshNormalMaterial()
  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      beauty: { value: beauty.texture }, shape: { value: shape.texture }, depth: { value: shape.depthTexture },
      size: { value: new THREE.Vector2(1, 1) },
      drawn: { value: 0 }, shaded: { value: 0 }, built: { value: 0 }, boil: { value: 0 },
      peek: { value: new THREE.Vector3() },
      paper: { value: screenColor(P.paper) }, graphite: { value: screenColor(P.dusk) },
      night: { value: screenColor(P.night) }, dusk: { value: screenColor(P.dusk) },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader,
  })
  const quad = new FullScreenQuad(material)

  return {
    uniforms: material.uniforms,
    resize(width, height) {
      const ratio = renderer.getPixelRatio()
      shape.setSize(width * ratio, height * ratio)
      beauty.setSize(width * ratio, height * ratio)
      material.uniforms.size.value.set(width, height)
    },
    // Prepares every material at the same time, without holding up the page. Left to the first
    // picture, they would be prepared one after another.
    prepare(scene, camera) {
      const sample = new THREE.Scene()
      const box = new THREE.BoxGeometry()
      const shadows = new THREE.MeshDepthMaterial({ side: THREE.BackSide })
      for (const kind of [normals, shadows]) sample.add(new THREE.Mesh(box, kind), new THREE.InstancedMesh(box, kind, 1))
      const page = new THREE.Scene()
      page.add(new THREE.Mesh(new THREE.PlaneGeometry().deleteAttribute('normal'), material))
      const compile = (target, what, lights = what) => {
        renderer.setRenderTarget(target)
        return renderer.compileAsync(what, camera, lights)
      }
      const all = [compile(beauty, scene), compile(shape, sample, scene), compile(null, page)]
      renderer.setRenderTarget(null)
      return Promise.all(all)
    },
    // `ground` only catches shadows, so it is left out when looking for outlines.
    render(scene, camera, ground) {
      renderer.setClearColor(0x000000, 0)
      ground.visible = false
      scene.overrideMaterial = normals
      renderer.setRenderTarget(shape)
      renderer.clear()
      renderer.render(scene, camera)
      scene.overrideMaterial = null
      ground.visible = true
      renderer.setRenderTarget(beauty)
      renderer.clear()
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      quad.render(renderer)
    },
    dispose() {
      shape.depthTexture.dispose()
      shape.dispose()
      beauty.dispose()
      normals.dispose()
      material.dispose()
      quad.dispose()
    },
  }
}
