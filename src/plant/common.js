// Values that both plants share. Sources: SOLAS II-2/4.5.5, FSS Code Ch.15, ISGOTT 6.
export const common = {
  o2Deliver   : 5.0,                // IG oxygen content HIGH alarm (% vol.)
  o2TankMax   : 8.0,                // max O2 in the tank atmosphere (% vol.)
  o2AlarmHi   : 8.0,                // IG oxygen content HIGH/HIGH — supply to deck is cut off (% vol.)
  o2TripDly   : 30,                 // O2 HIGH/HIGH must last this long before the deck valve closes (s)
  pvVac       : -350,               // tank P/V valve vacuum lift (mmWG)
  tempHi      : 65,                 // IG temperature HIGH alarm + trip (°C)
  sealLo      : 40,                 // water seal low level (%)
  scrubLo     : 45,                 // scrubber cooling water low (%)
  hcPurge     : 2.0,                // max HC before gas freeing (% vol.)
  stripCap    : 260,                // stripping pump (m³/h)
  h2sEntry    : 5,                  // H₂S limit for enclosed space entry (ppm, TLV-TWA)
  h2sAlarm    : 10,                 // H₂S warning limit on deck (ppm)
  iggCap      : 6000,               // inert gas generator capacity (m³/h), generic training value
  anWarm      : 900,                // O₂ analyser warm-up time (s)
  permitHours : 8,                  // validity of an entry permit (hours)
  lelHC       : 1.0                 // LEL of crude oil vapour (% vol.) → %LEL = hc/lelHC·100
};

/* Cargo tank layout — 6 pairs of cargo tanks (P/S) + 1 pair of slop tanks */
export const tanks = [
  {n:'1P',v:15000},{n:'1S',v:15000},{n:'2P',v:15800},{n:'2S',v:15800},
  {n:'3P',v:15800},{n:'3S',v:15800},{n:'4P',v:15800},{n:'4S',v:15800},
  {n:'5P',v:15800},{n:'5S',v:15800},{n:'6P',v:13500},{n:'6S',v:13500},
  {n:'SLOP-P',v:5400,slop:true},{n:'SLOP-S',v:5400,slop:true}
];
