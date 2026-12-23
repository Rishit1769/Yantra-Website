import type { MeshPhysicalMaterial } from 'three'

// Narrow, feathered reflection cards give the polished surfaces a readable shape
// even where the dark glass transmits very little of the stage behind it.
export const polishOptic: MeshPhysicalMaterial['onBeforeCompile'] = shader => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vOptic; varying vec3 vOpticNormal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOptic = position; vOpticNormal = normal;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vOptic; varying vec3 vOpticNormal;')
    .replace('#include <opaque_fragment>', `
      vec3 opticNormal = normalize(vOpticNormal);
      float front = smoothstep(0.65, 0.98, opticNormal.z);
      float x = vOptic.x;
      float y = vOptic.y;
      float z = vOptic.z;
      float reflectedX = x - y * 0.39 + (vViewPosition.x / max(vViewPosition.z, 1.0)) * 0.4;
      float broad = exp(-pow(abs(reflectedX + 0.42) * 2.35, 2.0));
      float strip = exp(-pow(abs(reflectedX + 0.52) * 17.0, 2.0));
      float cut = smoothstep(-0.84, 0.65, y);
      vec3 frontReflection = vec3(0.18, 0.205, 0.24) * broad * (0.11 + cut * 0.66);
      frontReflection += vec3(0.17, 0.20, 0.24) * strip * cut * 0.26;

      float sweep = exp(-pow(abs(z + y * 0.16 + 0.12) * 7.0, 2.0));
      float rim = smoothstep(0.15, 0.37, abs(z));
      float shoulder = smoothstep(-0.88, 1.15, y);
      float warmSide = max(0.0, opticNormal.x);
      vec3 edgeReflection = vec3(0.14, 0.16, 0.19) * (sweep * 0.54 + rim * 0.34) * (0.4 + shoulder);
      edgeReflection += vec3(0.27, 0.068, 0.035) * sweep * warmSide * (1.0 - shoulder) * 0.8;

      outgoingLight *= mix(0.24 + 0.45 * rim, 0.31 + 0.19 * broad, front);
      outgoingLight += mix(edgeReflection, frontReflection, front);
      #include <opaque_fragment>
    `)
}
