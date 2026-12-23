// Plant of the Turkish edition: generic training values, not a particular ship.
import { common, tanks } from './common.js';

export default {
  tanks,
  set: { ...common,
    pressLo     : 100,              // deck main LOW pressure alarm (mmWG)
    pressLoTrip : 50,               // deck main LOW LOW (mmWG)
    pressHi     : 2000,             // deck main HIGH pressure alarm (mmWG)
    pvOpen      : 1400,             // tank P/V valve pressure lift (mmWG)
    pvbOpen     : 2000,             // P/V breaker pressure lift (mmWG)
    pvbVac      : -700,             // P/V breaker vacuum lift (mmWG)
    fanCap      : 8000,             // capacity per blower (m³/h)
    pumpCap     : 4200,             // capacity per cargo pump (m³/h)
    copTripDly  : 0                 // no cargo pump trip at LOW LOW deck pressure
  },
  tripToVent : false,
  controlAir : false,
  scn3Reg    : 0.7,
  gauge: { pressWarn:1600, pressAlarm:-350, flow:16000, cargo:13000, igFull:16000 }
};
