// A snow globe with a cabin in it. Moving the pointer or the page shakes the snow up.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, fit, glow, gloss, group, halo, lerp, many, matte, mesh, rng, sun } from '../kit';

const piece: Piece = ({ scene, room, lite, colors }) => {
  sun(scene, -4, 7, 7, 2.6); scene.add(new THREE.HemisphereLight('#fff', '#9ec1e8', 1.2));
  const S = Math.min(1.3, fit(room, 4.6, 5)), globe = group(scene, [room.x, room.y + .25 * S, 0], S), R = 2, snow = matte('#fff'), pine = matte('#3f6f8f');
  mesh(globe, new THREE.LatheGeometry([[0, -2.35], [1.62, -2.35], [1.66, -2.15], [1.45, -1.95], [1.38, -1.6], [1.25, -1.5]].map(q => new THREE.Vector2(...q)), 70), gloss('#f7fbff', { roughness: .25 })); mesh(globe, new THREE.TorusGeometry(1.44, .06, 14, 70), gloss('#c9a24a', { metalness: 1, roughness: .2 }), [0, -1.88, 0], [Math.PI / 2, 0, 0]);
  const land = mesh(globe, new THREE.SphereGeometry(1.86, 50, 24, 0, TAU, 0, .95), snow, [0, -2.55, 0]); land.scale.set(1.12, 1, 1.12);
  const tree = (x: number, z: number, s: number) => { const g = group(globe, [x, -.95, z], s); for (let i = 0; i < 3; i++) { mesh(g, new THREE.ConeGeometry(.42 - i * .1, .55, 12), pine, [0, .3 + i * .33, 0]); mesh(g, new THREE.ConeGeometry(.3 - i * .075, .3, 12), snow, [0, .5 + i * .33, 0]); } };
  tree(-1, -.35, 1.2); tree(-.62, .55, .72); tree(1.1, -.5, 1.4); tree(.98, .5, .6); tree(.1, -1, 1.5);
  const cabin = group(globe, [.22, -.85, .15]); mesh(cabin, new THREE.BoxGeometry(.8, .5, .6), matte('#7b5a49'), [0, .25, 0]); const roof = mesh(cabin, new THREE.CylinderGeometry(.01, .62, .42, 4, 1), snow, [0, .7, 0], [0, Math.PI / 4, 0]); roof.scale.set(1.1, 1, .9); mesh(cabin, new THREE.BoxGeometry(.13, .4, .13), matte('#6a4a3d'), [.22, .82, 0]); for (const x of [-.22, .22]) mesh(cabin, new THREE.PlaneGeometry(.17, .19), glow('#ffd98a', 1.5), [x, .28, .302]); const warm = halo('#ffcf7a', 1.3, .5); warm.position.set(0, .28, .4); cabin.add(warm);
  const n = lite ? 160 : 460, flakes = many(globe, new THREE.IcosahedronGeometry(.026, 0), glow('#fff', 1.2), n), r = rng(2), F = Array.from({ length: n }, () => ({ x: (r() - .5) * 2.4, y: r() * 3 - 1.2, z: (r() - .5) * 2.4, k: r() * TAU, v: .5 + r() }));
  mesh(globe, new THREE.SphereGeometry(R, 64, 44), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(colors.b) } }, vertexShader: 'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,e;uniform vec3 c;void main(){float f=pow(1.-abs(dot(n,e)),2.6);vec3 h=normalize(vec3(-.45,.6,.7));float s=smoothstep(.965,.985,dot(n,h));float s2=smoothstep(.985,.99,dot(n,normalize(vec3(.6,-.35,.6))));gl_FragColor=vec4(mix(c*.8,vec3(1.),f*.6+s),.1+f*.85+s*.75+s2*.5);}' }));
  let storm = 1, last = 0;
  return ({ t, dt, scroll, x, y, speed }) => {
    storm = Math.min(1.6, storm * Math.exp(-dt * .55) + speed * dt * 6 + Math.abs(scroll - last) * 9); last = scroll;
    globe.rotation.set(y * -.015, Math.sin(t * .3) * .25 + x * .03, Math.sin(t * 9) * storm * .02 + scroll * .5);
    flakes.each((o, i) => { const f = F[i]; f.y -= dt * (.16 * f.v) * (1 - storm * .4); const a = dt * storm * 2.6 * f.v, cx = f.x * Math.cos(a) - f.z * Math.sin(a); f.z = f.z * Math.cos(a) + f.x * Math.sin(a); f.x = cx; f.y += Math.sin(t * 2 + f.k) * dt * storm * 1.6;
      if (f.y < -1.05) f.y = lerp(.6, 1.7, (i * .618) % 1); const d = Math.hypot(f.x, f.y, f.z); if (d > 1.86) { f.x *= 1.86 / d; f.y *= 1.86 / d; f.z *= 1.86 / d; } o.position.set(f.x, f.y, f.z); });
  };
};
export default piece;
