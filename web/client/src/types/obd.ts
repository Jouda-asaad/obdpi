// OBD Types - migrated from Angular models

export interface OBDCommand {
  name: string;
  desc: string;
  command: string;
  bytes: number;
  fast: boolean;
  ecu: string;
  mode: number;
  pid: number;
}

export interface OBDResponse {
  command: OBDCommand;
  value: number | string | null;
  unit: string;
  time: number;
}

export interface ResponseSet {
  [commandName: string]: OBDResponse;
}

export interface Protocol {
  id: string;
  name: string;
}

export interface DTC {
  code: string;
  description: string;
}
