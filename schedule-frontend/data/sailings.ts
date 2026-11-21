import type { Sailing } from "../types/sailing";

export const sailings: Sailing[] = [
  {
    id: "1",
    carrier: {
      code: "MSC",
      name: "MSC",
    },
    origin: {
      code: "CNSHA",
      name: "Shanghai",
      country: "CN",
      terminal: null,
    },
    destination: {
      code: "NLRTM",
      name: "Rotterdam",
      country: "NL",
      terminal: null,
    },
    status: "ACTIVE",
    departure: {
      local: "2026-11-10T09:00:00",
      utcOffset: null,
      precision: "datetime",
    },
    arrival: {
      local: "2026-12-08T14:00:00",
      utcOffset: null,
      precision: "datetime",
    },
    transitDays: 28,
    transshipments: 0,
    vessel: {
      name: "Demo MSC Vessel",
      imo: null,
      callSign: null,
      operator: null,
    },
    voyage: null,
    service: {
      code: null,
      name: null,
    },
    legs: [],
    cutoffs: [],
    firstSeenAt: "2026-11-01T00:00:00Z",
    lastSeenAt: "2026-11-01T00:00:00Z",
  },
  {
    id: "4",
    carrier: {
      code: "EVERGREEN",
      name: "Evergreen",
    },
    origin: {
      code: "CNNGB",
      name: "Ningbo",
      country: "CN",
      terminal: null,
    },
    destination: {
      code: "NLRTM",
      name: "Rotterdam",
      country: "NL",
      terminal: null,
    },
    status: "ACTIVE",
    departure: {
      local: "2026-11-12",
      utcOffset: null,
      precision: "date",
    },
    arrival: {
      local: "2026-12-11",
      utcOffset: null,
      precision: "date",
    },
    transitDays: 29,
    transshipments: 1,
    vessel: {
      name: "Demo Evergreen Vessel 1",
      imo: null,
      callSign: null,
      operator: null,
    },
    voyage: null,
    service: {
      code: null,
      name: null,
    },

    legs: [
      {
        sequence: 1,
        mode: "VESSEL",
        from: {
          code: "CNNGB",
          name: "Ningbo",
          country: "CN",
          terminal: null,
        },
        to: {
          code: "SGSIN",
          name: "Singapore",
          country: "SG",
          terminal: null,
        },
        departure: {
          local: "2026-11-12",
          utcOffset: null,
          precision: "date",
        },
        arrival: {
          local: "2026-11-19",
          utcOffset: null,
          precision: "date",
        },
        vessel: {
          name: "Demo Evergreen Vessel 1",
          imo: null,
          callSign: null,
          operator: null,
        },
        voyage: null,
        service: {
          code: null,
          name: null,
        },
      },
      {
        sequence: 2,
        mode: "VESSEL",
        from: {
          code: "SGSIN",
          name: "Singapore",
          country: "SG",
          terminal: null,
        },
        to: {
          code: "NLRTM",
          name: "Rotterdam",
          country: "NL",
          terminal: null,
        },
        departure: {
          local: "2026-11-21",
          utcOffset: null,
          precision: "date",
        },
        arrival: {
          local: "2026-12-11",
          utcOffset: null,
          precision: "date",
        },
        vessel: {
          name: "Demo Connecting Vessel",
          imo: null,
          callSign: null,
          operator: null,
        },
        voyage: null,
        service: {
          code: null,
          name: null,
        },
      },
    ],

    cutoffs: [
      {
        type: "CY",
        at: {
          local: "2026-11-09T18:00:00",
          utcOffset: null,
          precision: "datetime",
        },
      },
      {
        type: "SI",
        at: {
          local: "2026-11-08T12:00:00",
          utcOffset: null,
          precision: "datetime",
        },
      },
      {
        type: "VGM",
        at: {
          local: "2026-11-09T12:00:00",
          utcOffset: null,
          precision: "datetime",
        },
      },
    ],

    firstSeenAt: "2026-11-01T00:00:00Z",
    lastSeenAt: "2026-11-01T00:00:00Z",
  },
  {
    id: "5",
    carrier: {
      code: "EVERGREEN",
      name: "Evergreen",
    },
    origin: {
      code: "CNNGB",
      name: "Ningbo",
      country: "CN",
      terminal: null,
    },
    destination: {
      code: "NLRTM",
      name: "Rotterdam",
      country: "NL",
      terminal: null,
    },
    status: "ACTIVE",
    departure: {
      local: "2026-11-12",
      utcOffset: null,
      precision: "date",
    },
    arrival: {
      local: "2026-12-11",
      utcOffset: null,
      precision: "date",
    },
    transitDays: 29,
    transshipments: 2,
    vessel: {
      name: "Demo Evergreen Vessel 2",
      imo: null,
      callSign: null,
      operator: null,
    },
    voyage: null,
    service: {
      code: null,
      name: null,
    },
    legs: [],
    cutoffs: [],
    firstSeenAt: "2026-11-01T00:00:00Z",
    lastSeenAt: "2026-11-01T00:00:00Z",
  },
];
