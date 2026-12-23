// Plant of the English edition: values of one ship, from its IGS specification and its alarm & safety device table.
import { common, tanks } from './common.js';

export default {
  tanks,
  set: { ...common,
    pressLo     : 200,              // deck main LOW pressure alarm — 2.0 kPa (mmWG)
    pressLoTrip : 100,              // deck main LOW LOW — 1.0 kPa (mmWG)
    pressHi     : 1530,             // deck main HIGH pressure alarm — 15.0 kPa (mmWG)
    pvOpen      : 1700,             // tank P/V valve pressure lift (mmWG)
    pvbOpen     : 1890,             // P/V breaker pressure lift — +18.53 kPa (mmWG)
    pvbVac      : -630,             // P/V breaker vacuum lift — -6.18 kPa (mmWG)
    fanCap      : 13150,            // capacity per blower (m³/h) — 2 × 100%
    pumpCap     : 3500,             // capacity per cargo pump (m³/h)
    copTripDly  : 120               // cargo oil pumps trip after this long at LOW LOW deck pressure (s)
  },
  tripToVent : true,                // a shutdown also closes the uptake and opens the vent valve
  controlAir : true,                // the control air failure can be injected
  scn3Reg    : 0.45,                // SCN-3: regulating valve throttled so that one blower cannot keep up
  gauge: { pressWarn:1200, pressAlarm:100, flow:27000, cargo:11000, igFull:26000 }
};
