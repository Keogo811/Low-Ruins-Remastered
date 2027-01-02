// Le couloir se tord. On ne touche à aucun mur : c'est la façon de les voir qui change, et elle voyage dans quatre cases vides de la projection.
import * as THREE from 'three';
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', `{ mat4 pM=projectionMatrix; vec4 tW=vec4(pM[0][3],pM[1][3],pM[0][1],pM[1][0])*1.e4; pM[0][3]=0.; pM[1][3]=0.; pM[0][1]=0.; pM[1][0]=0.; vec4 qV=mvPosition;
  if(dot(tW,tW)>1.e-9){ float dV=max(0.,-qV.z-1.6), aV=tW.x*dV*min(1.,dV*.2), cV=cos(aV), sV=sin(aV); qV.xy=mat2(cV,sV,-sV,cV)*qV.xy; qV.xy/=max(.25,1.+tW.y*dV); qV.x+=tW.z*dV*dV*.01; qV.y+=tW.w*dV*dV*.01; } gl_Position=pM*qV; }`);
/** Ce que devient la vue. `vrille` : radians par mètre ; `fuite` : le bout recule (positif) ou vient à toi ; `x`, `y` : le couloir tourne. */
export const TORSION = { vrille: 0, fuite: 0, x: 0, y: 0 };
/** À la fin de chaque image, juste avant de dessiner. */
export function tordre(c: THREE.PerspectiveCamera) { const e = c.projectionMatrix.elements, k = 1e-4; e[3] = TORSION.vrille * k; e[7] = TORSION.fuite * k; e[1] = TORSION.x * k; e[4] = TORSION.y * k; }
