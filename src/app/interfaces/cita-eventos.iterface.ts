export interface Evento {
  FechaCompleta: string | Date;
  Eventos: any[]; 
}

export interface Cita {
  FechaHoraInicio: string | Date;
  NombresMedico: string;
  ApellidosMedico: string;
  Servicio: { Nombre: string };
}

export interface DetalleEventoMes {
  DescripcionPrincipal: string;
  DescripcionSecundaria: string;
  FechaHora: string;
  Lugar: string;
  NombrePaciente: string;
  Subtitulo: string;
  Titulo: string;
}
