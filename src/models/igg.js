// Inert gas generator geometry
import { GB, gBox, gCyl, gLathe, gTorus } from '../engine/geometry.js';

export function geoIGG(){
  const g=new GB();
  g.add(gBox(6.4,0.18,2.8,0.1,0.09,0));                                  // skid
  [-2.0,1.6].forEach(x=>g.add(gBox(0.55,0.95,2.2,x,0.62,0)));             // supports
  g.at(gCyl(0.92,0.92,3.4,22),[-2.35,1.55,0],[0,0,-Math.PI/2]);           // combustion chamber (along the x axis)
  g.at(gCyl(1.12,1.12,2.0,22),[0.35,1.55,0],[0,0,-Math.PI/2]);            // water-jacketed cooling / washing section
  g.at(gTorus(1.15,0.07,22,8),[0.35,1.55,0],[0,0,Math.PI/2]);
  g.at(gTorus(1.15,0.07,22,8),[2.3,1.55,0],[0,0,Math.PI/2]);
  g.at(gLathe([[0,0],[0.55,0],[0.72,0.45],[0.72,0.85],[0.30,1.05],[0,1.05]],18),
       [-2.35,1.55,0],[0,0,Math.PI/2]);                                    // burner head (−x end)
  g.at(gCyl(0.16,0.16,0.9,10),[-4.25,1.55,0],[0,0,-Math.PI/2]);           // fuel pipe
  g.add(gBox(0.75,0.62,0.55,-3.1,0.62,0.85));                             // fuel pump / valve block
  g.at(gCyl(0.58,0.58,0.42,18),[-1.4,0.95,-1.55],[Math.PI/2,0,0]);        // combustion air blower (volute)
  g.at(gCyl(0.24,0.24,0.75,12),[-1.4,0.95,-2.0],[Math.PI/2,0,0]);         // blower motor
  g.at(gCyl(0.22,0.22,0.95,12),[-1.4,0.95,-1.2]);                         // air pipe, blower → combustion chamber
  g.at(gCyl(0.42,0.42,0.95,16),[1.45,2.65,0]);                            // gas outlet neck (top)
  g.at(gCyl(0.55,0.55,0.10,16),[1.45,3.55,0]);                            // outlet flange
  g.at(gCyl(0.20,0.20,0.7,10),[1.9,-0.1,0.9]);                            // sea water inlet
  g.at(gCyl(0.20,0.20,0.7,10),[0.0,-0.1,0.9]);                            // water discharge (overboard)
  g.add(gBox(0.55,1.25,0.95,2.95,0.8,0.7));                               // control cabinet
  g.at(gBox(0.40,0.30,0.05),[2.95,1.15,1.20]);                            // gauge panel
  return g.build();
}
/* burner flame (separate glowing node) — inside the combustion chamber, towards +x */
export function geoIGGFlame(){
  const g=new GB();
  g.at(gLathe([[0,0],[0.28,0],[0.42,0.6],[0.30,1.4],[0.08,2.1],[0,2.1]],14),[0,0,0],[0,0,-Math.PI/2]);
  return g.build();
}
