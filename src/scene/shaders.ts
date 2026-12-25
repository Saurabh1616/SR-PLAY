export const vertex = /* glsl */ `
  attribute vec3 aColor;
  attribute vec2 aCell;
  attribute vec2 aState; // x: dim, y: lift

  uniform vec2 uPanel;

  varying vec3 vColor;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec2 vState;
  varying vec3 vNormalW;
  varying vec3 vPos;
  varying float vFront;

  void main() {
    vColor = aColor;
    vCell = aCell;
    vState = aState;
    vUv = position.xy / uPanel + 0.5;
    vFront = step(0.9, normal.z);

    mat4 world = modelMatrix * instanceMatrix;
    vNormalW = normalize(mat3(world) * normal);
    vec4 p = world * vec4(position, 1.0);
    vPos = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`;

export const fragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec2 uGrid;
  uniform vec3 uPointer;
  uniform float uPointerOn;
  uniform float uTime;
  uniform vec3 uInk;
  uniform vec3 uVoid;

  varying vec3 vColor;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec2 vState;
  varying vec3 vNormalW;
  varying vec3 vPos;
  varying float vFront;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 view = normalize(cameraPosition - vPos);

    // Key light from the upper left, soft fill from everywhere.
    vec3 key = normalize(vec3(-0.45, 0.65, 0.75));
    float diffuse = 0.42 + 0.62 * max(dot(n, key), 0.0);

    // The cursor carries a lamp just in front of the panels.
    vec3 toLamp = uPointer - vPos;
    float d2 = dot(toLamp, toLamp);
    float lamp = uPointerOn * max(dot(n, normalize(toLamp)), 0.0) * 3.2 / (3.0 + d2);

    float gloss = pow(max(dot(n, normalize(key + view)), 0.0), 48.0) * 0.3
                + pow(max(dot(n, normalize(normalize(toLamp) + view)), 0.0), 70.0) * uPointerOn * 0.35;

    // A projector beam crossing the wall now and then.
    float beam = vPos.x * 0.8 + vPos.y * 0.45 - (mod(uTime * 5.0, 90.0) - 45.0);
    float sweep = exp(-beam * beam * 0.22) * 0.3 * vFront;

    vec3 paint = mix(vColor * 0.34, vColor, vFront);

    vec2 inset = clamp((vUv - 0.5) * 0.985 + 0.5, 0.0, 1.0);
    vec2 uv = (vCell + vec2(inset.x, 1.0 - inset.y)) / uGrid;
    float ink = texture2D(uAtlas, vec2(uv.x, 1.0 - uv.y)).a * vFront;
    paint = mix(paint, uInk, ink * 0.94);

    vec3 lit = paint * (diffuse + lamp + sweep + vState.y * 0.18);
    // Bright light must not bend the hue: the colours are a key.
    lit /= max(1.0, max(lit.r, max(lit.g, lit.b)));
    lit += (gloss + sweep * 0.12) * (1.0 - ink);

    // Receded panels become dark glass with a trace of their colour.
    vec3 glass = uVoid * 1.9 + vColor * (0.035 + 0.05 * lamp) * (1.0 - ink * 0.5);
    gl_FragColor = vec4(mix(lit, glass, vState.x), 1.0);
    #include <colorspace_fragment>
  }
`;
