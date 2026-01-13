import { DiaSemana } from "./DiaSemana";

export interface Semana {
  start: string;
  end: string;
  texto: string;
  semanas: DiaSemana[];
}