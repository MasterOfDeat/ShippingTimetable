
export type SailingStatus = "ACTIVE" | "NOT_IN_LATEST";

export type DatePrecision = "date" | "datetime";

export interface SailingDateTime {
  local: string;
  utcOffset: string | null;
  precision: DatePrecision;
}

export interface Port {
  code: string;
  name: string;
  country: string | null;
  terminal: string | null;
}

export interface Carrier {
  code: string;
  name: string;
}

export interface Vessel {
  name: string;
  imo: string | null;
  callSign: string | null;
  operator: string | null;
}

export interface Service {
  code: string | null;
  name: string | null;
}

export type LegMode =
  | "VESSEL"
  | "FEEDER"
  | "BARGE"
  | "RAIL"
  | "TRUCK";

export interface Leg {
  sequence: number;
  mode: LegMode;

  from: Port;
  to: Port;

  departure: SailingDateTime | null;
  arrival: SailingDateTime | null;

  vessel: Vessel | null;
  voyage: string | null;
  service: Service | null;
}

export type CutoffType =
  | "CY"
  | "SI"
  | "VGM"
  | "DG"
  | "REEFER"
  | "DOC"
  | "OTHER";

export interface Cutoff {
  type: CutoffType;
  at: SailingDateTime;
}

export interface Sailing {
  id: string;

  carrier: Carrier;

  origin: Port;
  destination: Port;

  departure: SailingDateTime;
  arrival: SailingDateTime;

  transitDays: number;
  transshipments: number;

  vessel: Vessel;
  voyage: string | null;
  service: Service;

  legs: Leg[];
  cutoffs: Cutoff[];

  status: SailingStatus;

  firstSeenAt: string;
  lastSeenAt: string;
}
