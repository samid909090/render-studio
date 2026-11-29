import {camAt} from '../../engine/camera/camera';
const OFF = {x: -300, z: 300};
const show = (label: string, f0: number, f1: number, step: number) => {
  console.log('---', label);
  for (let f = f0; f <= f1; f += step) {
    const c = camAt(f / 30);
    console.log(`f${f} cam=(${(c.p.x - OFF.x).toFixed(2)}, ${c.p.y.toFixed(2)}, ${(c.p.z - OFF.z).toFixed(2)}) look=(${(c.l.x - OFF.x).toFixed(2)}, ${c.l.y.toFixed(2)}, ${(c.l.z - OFF.z).toFixed(2)})`);
  }
};
show('building real 525-660', 525, 660, 9);
show('hook real 100-145', 100, 145, 5);
show('fleet real 141-250', 141, 250, 12);
