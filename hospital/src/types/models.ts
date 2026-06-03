export interface Room {
  numberRoom: number;
  monitored: boolean;
  roomType: string;
}

export interface Patient {
    nif: string;
    fullName: string;
    age: number;
    diagnosis: string;
    monitored: boolean;
    urgencyLevel: number;
}

export interface RoomStatusDTO {
  numberRoom: number;
  roomType: string;
  monitored: boolean;
  status: string;
  patientInfo: string;
}

export interface ActionLog {
  idLog: number;
  timestamp: string;
  action: string;
  detail: string;
  
}