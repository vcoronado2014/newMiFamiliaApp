import { Injectable } from '@angular/core';
import { Platform, ToastController, AlertController } from '@ionic/angular';
import  moment from 'moment';
import { LocalNotifications } from '@capacitor/local-notifications';
import { ServicioUtiles } from '../../app/services/ServicioUtiles';
import { ServicioParametrosApp } from '../../app/services/ServicioParametrosApp';

@Injectable()
export class ServicioNotificaciones {
    citasArr = [];
    vacunasCovid = [];

    private clickSubs: any[] = [];

    constructor(
        public platform: Platform,
        public toast: ToastController,
        private utiles: ServicioUtiles,
        public parametrosApp: ServicioParametrosApp,
        private alertController: AlertController,
    ) {
        // Inicializamos valores
        moment.locale('es');
        localStorage.removeItem('NOTIFICACIONES_LOCALES_EVENTOS');

        // Inicializar listeners y permisos
        this.initLocalNotifications();
    }

    private async initLocalNotifications() {
        if (this.utiles.isAppOnDevice()) {
            // Solicitar permisos
            await LocalNotifications.requestPermissions();

            // Listener para clicks/actions (foreground/background/terminated)
            this.clickSubs.push(
                LocalNotifications.addListener('localNotificationActionPerformed', (data) => {
                    console.log('Notif clicked:', data);
                    const extra = data.notification.extra;
                    if (extra?.url && extra?.paciente) {
                        const paciente = typeof extra.paciente === 'string' 
                            ? JSON.parse(extra.paciente) 
                            : extra.paciente;
                        this.utiles.autentificarDirectoLogin(extra.url, paciente);
                    }
                })
            );

            // Listener para received en foreground
            this.clickSubs.push(
                LocalNotifications.addListener('localNotificationReceived', (notification) => {
                    console.log('Notif received in foreground:', notification);
                })
            );
        }
    }

    // Helper para convertir trigger Ionic Native a ms
    private msFromTrigger(inValue: number, unit: 'second' | 'minute' | 'hour'): number {
        switch (unit) {
            case 'second': return inValue * 1000;
            case 'minute': return inValue * 60 * 1000;
            case 'hour': return inValue * 60 * 60 * 1000;
            default: return inValue * 1000;
        }
    }

    async lanzarNotificacionPrueba() {
        if (this.utiles.isAppOnDevice()) {
            await LocalNotifications.schedule({
                notifications: [{
                    id: 1,
                    title: 'Titulo prueba',
                    body: 'Notificación simple',
                    schedule: {
                        at: new Date(Date.now() + 1000), // ~1 segundo
                    },
                }]
            });
        }
    }

    async crearNotificacion(id: number, titulo: string, texto: string) {
        if (this.utiles.isAppOnDevice()) {
            await LocalNotifications.schedule({
                notifications: [{
                    id,
                    title: titulo,
                    body: texto,
                    schedule: {
                        at: new Date(Date.now() + this.msFromTrigger(3, 'second')), // 3 segundos
                    },
                    // foreground REMOVIDO - no existe en Capacitor
                }]
            });
        } else {
            // Web
            this.utiles.presentToast(titulo + '\r\n' + texto, 'bottom', 10000);
        }
    }

    async crearNotificacionEvento(id: number, titulo: string, texto: string, url: string, paciente: any) {
        console.log(paciente);
        if (this.utiles.isAppOnDevice()) {
            await LocalNotifications.schedule({
                notifications: [{
                    id,
                    title: titulo,
                    body: texto,
                    schedule: {
                        at: new Date(Date.now() + this.msFromTrigger(1, 'minute')), // 1 minuto
                    },
                    // foreground REMOVIDO
                    extra: { 
                        url, 
                        paciente: typeof paciente === 'object' ? JSON.stringify(paciente) : paciente 
                    }
                }]
            });
        } else {
            // Web
            this.utiles.presentToastWithOptions(titulo, texto, 'top', url, paciente);
        }
    }

    async notificacionCita(accion: string, data: any) {
        if (this.utiles.isAppOnDevice()) {
            if (accion === 'booked') {
                console.log(data);
            } else if (accion === 'confirmed') {
                console.log(data);
            } else if (accion === 'cancelled') {
                console.log(data);
            }
        }
    }

    // Cleanup
    unsub() {
        this.clickSubs.forEach(sub => sub?.remove());
        this.clickSubs = [];
    }

    async presentAlert(data: string) {
        const alert = await this.alertController.create({
            header: 'Alert',
            message: data,
            buttons: ['OK']
        });
        await alert.present();
    }

    private agregarEntidadLocal(titulo: string, nombreCompleto: string, indice: number, id: number, contenido: string): void {
        const entidad: any = {
            Titulo: titulo,
            Subtitulo: nombreCompleto,
            Contenido: contenido,
            Id: id,
            Indice: indice
        };

        const listaExistente = localStorage.getItem('NOTIFICACIONES_LOCALES_EVENTOS');
        let lista: any[] = [];

        if (listaExistente) {
            lista = JSON.parse(listaExistente);
            // Verificar duplicado (más eficiente con find)
            const eventoExiste = lista.find(p => p.Contenido === contenido);
            if (!eventoExiste) {
                lista.push(entidad);
                localStorage.setItem('NOTIFICACIONES_LOCALES_EVENTOS', JSON.stringify(lista));
            }
        } else {
            lista.push(entidad);
            localStorage.setItem('NOTIFICACIONES_LOCALES_EVENTOS', JSON.stringify(lista));
        }
    }

    construyeNotificaciones(todas: any[]): any[] {
        const arr: any[] = [];
        let indice = 1;

        // Usuario principal vacunas COVID
        const usuarioAps = localStorage.getItem('UsuarioAps') ? JSON.parse(localStorage.getItem('UsuarioAps')!) : null;
        if (usuarioAps?.VacunasCovid?.length) {
            usuarioAps.VacunasCovid.forEach((element: any) => {
                arr.push({
                    Titulo: `${element.DescripcionDosis} ${element.DescripcionVacuna}`,
                    Subtitulo: `${usuarioAps.Nombres} ${usuarioAps.ApellidoPaterno} ${usuarioAps.ApellidoMaterno}`,
                    Contenido: `Tienes aplicada esta dosis el día ${moment(element.FechaInmunizacion).format('DD-MM-YYYY')} en el centro de salud ${element.DescripcionEstablecimiento}`,
                    Id: element.Id,
                    Indice: indice++,
                    IrA: null
                });
            });
        }

        // Familiares vacunas COVID
        const usuariosFamilia = localStorage.getItem('UsuariosFamilia') ? JSON.parse(localStorage.getItem('UsuariosFamilia')!) : null;
        if (usuariosFamilia?.length) {
            usuariosFamilia.forEach((usuario: any) => {
                if (usuario?.VacunasCovid?.length) {
                    usuario.VacunasCovid.forEach((element: any) => {
                        arr.push({
                            Titulo: `${element.DescripcionDosis} ${element.DescripcionVacuna}`,
                            Subtitulo: `${usuario.Nombres} ${usuario.ApellidoPaterno} ${usuario.ApellidoMaterno}`,
                            Contenido: `Tienes aplicada esta dosis el día ${moment(element.FechaInmunizacion).format('DD-MM-YYYY')} en el centro de salud ${element.DescripcionEstablecimiento}`,
                            Id: element.Id,
                            Indice: indice++,
                            IrA: null
                        });
                    });
                }
            });
        }

        // Citas (reutiliza lógica de buscarCitasTodas)
        if (todas?.length) {
            todas.forEach((item: any) => {
                if (item.Eventos?.length) {
                    item.Eventos.forEach((evento: any) => {
                        const fecha = moment(evento.DetalleEventoMes.FechaHora).format("DD-MM-YYYY");
                        const hora = evento.HoraInicioFin;
                        const lugar = evento.DetalleEventoMes.Lugar;
                        const id = evento.DetalleEventoMes.IdElemento;
                        const titulo = evento.DetalleEventoMes.Titulo;
                        const texto = `${fecha} ${hora}\n${evento.DetalleEventoMes.DescripcionPrincipal}\n${evento.DetalleEventoMes.DescripcionSecundaria}\n${lugar}`;

                        arr.push({
                            Titulo: titulo,
                            Subtitulo: evento.DetalleEventoMes.NombrePaciente,
                            Contenido: texto,
                            Id: id,
                            Indice: indice++,
                            IrA: null
                        });
                    });
                }
            });
        }

        // Familia por aceptar
        const familiaPorAceptar = localStorage.getItem('FAMILIA-POR-ACEPTAR') ? JSON.parse(localStorage.getItem('FAMILIA-POR-ACEPTAR')!) : null;
        if (familiaPorAceptar?.length) {
            familiaPorAceptar.forEach((familia: any) => {
                arr.push({
                    Titulo: 'Miembro de la familia',
                    Subtitulo: familia.NombreCompleto,
                    Contenido: `Tienes a ${familia.NombreCompleto} que podrías aceptar y ver su información de salud`,
                    Id: familia.Id,
                    Indice: indice++,
                    IrA: 'asociar-familia'
                });
            });
        }

        return arr;
    }

    construyeNotificacionesLocales(todas: any[]): any[] {
        const arr: any[] = [];
        const arrAtencionSesion: any[] = [];
        let indice = 1;

        // Familia por aceptar
        const familiaPorAceptar = localStorage.getItem('FAMILIA-POR-ACEPTAR') ? JSON.parse(localStorage.getItem('FAMILIA-POR-ACEPTAR')!) : null;
        if (familiaPorAceptar?.length) {
            familiaPorAceptar.forEach((familia: any) => {
                arr.push({
                    Titulo: 'Miembro de la familia',
                    Subtitulo: familia.NombreCompleto,
                    Contenido: `Tienes a ${familia.NombreCompleto} que podrías aceptar y ver su información de salud`,
                    Id: familia.Id,
                    Indice: indice++,
                    IrA: 'asociar-familia'
                });
            });
        }

        if (todas?.length) {
            todas.forEach((item: any) => {
                if (item.Eventos?.length) {
                    item.Eventos.forEach((evento: any) => {  
                        const fecha = moment(evento.DetalleEventoMes.FechaHora).format("DD-MM-YYYY");
                        const hora = evento.HoraInicioFin;
                        const lugar = evento.DetalleEventoMes.Lugar;
                        const id = evento.DetalleEventoMes.IdElemento;
                        const titulo = evento.DetalleEventoMes.Titulo;
                        const paciente = this.utiles.entregaUsuarioRut(evento.DetalleEventoMes.NombrePaciente);
                        const nombrePaciente = paciente ? `${paciente.Nombres} ${paciente.ApellidoPaterno} ${paciente.ApellidoMaterno}` : '';
                        const esCita = titulo === 'Cita';
                        const estado = evento.DetalleEventoMes.Estado || '';
                        const origenCita = evento.DetalleEventoMes.OrigenCita || 0;
                        const colaId = evento.DetalleEventoMes.ColaId || 0;
                        const colaVisto = evento.DetalleEventoMes.ColaVisto || 0;

                        // Lógica texto por estado
                        const texto = estado
                            ? (estado === 'cancelled'
                                ? `Su cita para el día ${fecha} a las ${hora} en ${lugar} con ${evento.DetalleEventoMes.DescripcionSecundaria}, ha sido CANCELADA.`
                                : `Tienes una cita para el día ${fecha} a las ${hora} en ${lugar} con ${evento.DetalleEventoMes.DescripcionSecundaria}, recuerda presentarte con anticipación.`
                            )
                            : `${fecha} ${hora}\n${evento.DetalleEventoMes.DescripcionPrincipal}\n${evento.DetalleEventoMes.DescripcionSecundaria}\n${lugar}`;

                        // Entidad principal
                        arr.push({
                            Titulo: titulo,
                            Subtitulo: nombrePaciente,
                            Contenido: texto,
                            Id: id,
                            Indice: indice++,
                            IrA: null,
                            EsCita: esCita,
                            Estado: estado,
                            OrigenCita: origenCita,
                            ColaId: colaId,
                            ColaVisto: colaVisto
                        });

                        // Tipos atención ocupados
                        if (estado && estado !== 'cancelled') {
                            const tipoAten = evento.DetalleEventoMes.DescripcionPrincipal;
                            const existe = arrAtencionSesion.find(c => c.Nombre === tipoAten && c.Lugar === lugar);
                            if (!existe) {
                                arrAtencionSesion.push({ Lugar: lugar, Nombre: tipoAten });
                            }
                        }
                    });
                }
            });
            sessionStorage.setItem('TIPOS_ATENCION_OCUPADOS', JSON.stringify(arrAtencionSesion));
        }

        return arr;
    }

    crearNotificacionesCitas(todas: any[], creaNotificacion: boolean): void {
        let indice = 1000;

        if (!todas?.length) return;

        todas.forEach((item: any) => {
            if (item.Eventos?.length) {
                item.Eventos.forEach((evento: any) => {
                    const fecha = moment(evento.DetalleEventoMes.FechaHora).format("DD-MM-YYYY");
                    const hora = evento.HoraInicioFin;
                    const lugar = evento.DetalleEventoMes.Lugar;
                    const id = evento.DetalleEventoMes.IdElemento;
                    const titulo = evento.DetalleEventoMes.Titulo;
                    const texto = `${fecha} ${hora}\n${evento.DetalleEventoMes.DescripcionPrincipal}\n${evento.DetalleEventoMes.DescripcionSecundaria}\n${lugar}`;

                    const paciente = this.utiles.entregaUsuarioRut(evento.DetalleEventoMes.NombrePaciente);
                    const nombrePaciente = paciente ? `${paciente.Nombres} ${paciente.ApellidoPaterno} ${paciente.ApellidoMaterno}` : '';

                    // Agregar a localStorage
                    this.agregarEntidadLocal(titulo, nombrePaciente, indice++, id, texto);

                    if (creaNotificacion) {
                        this.crearNotificacionEvento(id, titulo, texto, 'calendario', paciente);
                    }
                });
            }
        });
    }

    entregaArregloRutsUsps(): string {
        const usuarios = this.utiles.entregaArregloUsuarios();

        if (!usuarios?.length) return '';

        const arrRuts: string[] = usuarios.map((usuario: any) => {
            const { Rut: run, Id: uspId, NodId: nodId, ComparteInformacion: comparte, VisualizaInformacion: visualiza } = usuario;
            return `${run}|${uspId}|${nodId}|${comparte}|${visualiza}`;
        });

        console.log(arrRuts.join(','));
        return arrRuts.join(',');
    }

}
