// Static GLSL helper library shared by every compiled shader:
// hash/noise functions, the Surface struct, and a small Cook-Torrance
// PBR lighting model (3-point light rig + fake sky/ground ambient) so the
// preview reads as "real" shading without needing a full HDRI/IBL pipeline.

export const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying vec3 vObjectPosition;
varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vObjectPosition = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`

export const GLSL_PRELUDE = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec3 vObjectPosition;
varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

// modelMatrix / viewMatrix / projectionMatrix / cameraPosition are already
// injected by three.js's ShaderMaterial prefix — do not redeclare them.

struct Surface {
  vec3 baseColor;
  float metallic;
  float roughness;
  vec3 emission;
};

// ---- hash / noise ----------------------------------------------------
vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
           dot(p, vec3(269.5, 183.3, 246.1)),
           dot(p, vec3(113.5, 271.9, 124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float valueNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = dot(hash3(i + vec3(0.0, 0.0, 0.0)), f - vec3(0.0, 0.0, 0.0));
  float n100 = dot(hash3(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
  float n010 = dot(hash3(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
  float n110 = dot(hash3(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
  float n001 = dot(hash3(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
  float n101 = dot(hash3(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
  float n011 = dot(hash3(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
  float n111 = dot(hash3(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, u.x);
  float nx10 = mix(n010, n110, u.x);
  float nx01 = mix(n001, n101, u.x);
  float nx11 = mix(n011, n111, u.x);
  float nxy0 = mix(nx00, nx10, u.y);
  float nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z) * 0.5 + 0.5;
}

float fbm3(vec3 p, float scale, float detail, float rough) {
  vec3 q = p * max(scale, 0.0001);
  float amp = 0.5;
  float freq = 1.0;
  float sum = 0.0;
  float norm = 0.0;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= max(detail, 1.0)) break;
    sum += amp * valueNoise(q * freq);
    norm += amp;
    amp *= clamp(rough, 0.0, 1.0);
    freq *= 2.0;
  }
  return norm > 0.0 ? clamp(sum / norm, 0.0, 1.0) : 0.5;
}

// ---- Cook-Torrance GGX PBR --------------------------------------------
const float PI = 3.14159265359;

float distributionGGX(float NdotH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 1e-5);
}

float geometrySmith(float NdotV, float NdotL, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) / 8.0;
  float gv = NdotV / (NdotV * (1.0 - k) + k);
  float gl = NdotL / (NdotL * (1.0 - k) + k);
  return gv * gl;
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 shadeLight(vec3 N, vec3 V, vec3 L, vec3 radiance, vec3 albedo, float metallic, float roughness) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  float NdotV = max(dot(N, V), 1e-4);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  float D = distributionGGX(NdotH, roughness);
  float G = geometrySmith(NdotV, NdotL, roughness);
  vec3 F = fresnelSchlick(HdotV, F0);

  vec3 spec = (D * G * F) / max(4.0 * NdotV * NdotL, 1e-4);
  vec3 kd = (vec3(1.0) - F) * (1.0 - metallic);
  vec3 diffuse = kd * albedo / PI;

  return (diffuse + spec) * radiance * NdotL;
}

vec3 shadeSurface(Surface s, vec3 N, vec3 V) {
  vec3 color = vec3(0.0);

  // 3-point light rig
  color += shadeLight(N, V, normalize(vec3(0.6, 0.75, 0.5)), vec3(3.2, 3.1, 2.9), s.baseColor, s.metallic, s.roughness);
  color += shadeLight(N, V, normalize(vec3(-0.8, 0.3, 0.2)), vec3(0.5, 0.55, 0.65), s.baseColor, s.metallic, s.roughness);
  color += shadeLight(N, V, normalize(vec3(0.1, -0.4, -0.9)), vec3(0.35, 0.3, 0.28), s.baseColor, s.metallic, s.roughness);

  // fake sky/ground ambient (cheap IBL substitute)
  float sky = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 ambientLight = mix(vec3(0.05, 0.045, 0.05), vec3(0.16, 0.17, 0.2), sky);
  vec3 F0 = mix(vec3(0.04), s.baseColor, s.metallic);
  vec3 ambientDiffuse = ambientLight * s.baseColor * (1.0 - s.metallic);
  vec3 ambientSpec = ambientLight * F0 * (1.0 - s.roughness * 0.7);
  color += ambientDiffuse + ambientSpec;

  color += s.emission;
  return color;
}
`
