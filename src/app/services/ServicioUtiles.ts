import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Platform, ToastController, NavController } from '@ionic/angular';
import { Device, DeviceId, DeviceInfo } from '@capacitor/device';
import moment from 'moment';
import { ServicioParametrosApp } from './ServicioParametrosApp';
import { environment } from '../../environments/environment';
import {  DiaSemana } from '../interfaces/DiaSemana'
import { Semana } from '../interfaces/Semana'
import { Cita, Evento } from '../interfaces/cita-eventos.iterface';
import { ServicioGeo } from './ServicioGeo';
import { NavigationExtras } from '@angular/router';


@Injectable()
export class ServicioUtiles { 

    private readonly RUN_REGEX = /^[0-9]{1,8}[0-9kK]$/;
    private readonly RUN_INVALID_CHARS = /[^\d. -kK]/g;

    private readonly ESTADOS_CITA: { [key: string]: string } = {
        'CANCELLED': 'Cancelada',
        'PROPOSED': 'Propuesta',
        'BOOKED': 'Reservada',
        'CONFIRMED': 'Confirmada',
        'FULLFILED': 'Finalizada',
        'NOSHOW': 'No se presentó'
    } as const;

    plataforma: any;
	versionAppName: any;
    versionNumber: any;
    infoAplicacion = {
        VersionAppName: '',
        VersionNumnber: '',
        Plataforma: ''
    }
    pais: any;
    provincia: any;
    region: any;
    comuna: any;
    semana = {
        start: '',
        end: '',
        texto:'',
        semanas: []
    }
    semanas: any = [];

    //pruebas con ionic storage
    tiempoSegundosActualizacionAntecedentes = 300;
    tiempoSegundosActualizacionVacunas = 300;

    constructor(
        public platform: Platform,
        public toastController: ToastController,
        public navCtrl: NavController,
        private parametros: ServicioParametrosApp,
        private servicioGeo: ServicioGeo
    ) {
        moment.locale('es');
    }

    private readonly FAMILIA_KEYS = {
        ACEPTADA: 'FAMILIA-ACEPTADA',
        RECHAZADA: 'FAMILIA-RECHAZADA'
    } as const;

private tieneFamiliaKey(key: string): boolean {
    try {
        const data = localStorage.getItem(key);
        if (!data) return false;

        const familia = JSON.parse(data);
        return Array.isArray(familia) && familia.length > 0;
    } catch (error) {
        console.error(`Error al verificar ${key}:`, error);
        return false;
    }
}

    /// Determina si la app se está ejecutando en un dispositivo móvil nativo
    isAppOnDevice(): boolean {
        return Capacitor.isNativePlatform();
    }

    /// Procesa la respuesta del servicio de mapas para extraer información geográfica
    procesarRespuestaMapa(objeto: any): boolean {
        const components = objeto?.results?.[0]?.address_components;

        if (!components) return false;

        try {
            const mapping: { [key: string]: string } = {
                'administrative_area_level_3': 'comuna',
                'administrative_area_level_1': 'region',
                'administrative_area_level_2': 'provincia',
                'country': 'pais'
            };

            components.forEach((element: any) => {
                const typeFound = element.types.find((t: string) => mapping[t]);

                if (typeFound) {
                    const key = mapping[typeFound];
                    const value = element.long_name;

                    (this as any)[key] = value;

                    localStorage.setItem(key, value);
                }
            });

            return true;
        } catch (error) {
            console.error('Error al procesar mapa:', error);
            return false;
        }
    }

    /// Muestra un toast con un mensaje personalizado
    async presentToast(
        message: string,
        position: 'top' | 'middle' | 'bottom' = 'bottom',
        duration: number = 2000
    ) {
        const toast = await this.toastController.create({
            message,
            position,
            duration
        });

        await toast.present();
    }

    /// Inserta un guion antes del dígito verificador en un RUT chileno
    insertarGuion(rut: string): string {
        if (!rut || rut.length < 2) return rut;

        const rutLimpio = rut.replace(/[^0-9kK]/g, '');

        if (rutLimpio.length < 2) return rutLimpio;

        const cuerpo = rutLimpio.slice(0, -1);
        const dv = rutLimpio.slice(-1);

        return `${cuerpo}-${dv}`;
    }

    /// Genera un mensaje de bienvenida basado en la hora del día
    textoBienvenida(nombre: string): string {
        const horas = new Date().getHours();
        let saludo = '';

        if (horas < 12) {
            saludo = 'Buenos días';
        } else if (horas < 20) {
            saludo = 'Buenas tardes';
        } else {
            saludo = 'Buenas noches';
        }

        return `${saludo} ${nombre}`;
    }

    /// Recupera el color personalizado del usuario desde el almacenamiento local
    entregaMiColor(): string {
        const miColor = localStorage.getItem('MI_COLOR');
        return (miColor && miColor !== '') ? miColor : '#757575';
    }

    /// Cambia el color del usuario en el almacenamiento de sesión
    cambiaColorLocalStorage(color: string): void {
        const data = sessionStorage.getItem('UsuarioAps');

        if (data) {
            try {
                const usuarioAps = JSON.parse(data);
                if (usuarioAps) {
                    usuarioAps.Color = color;
                    sessionStorage.setItem('UsuarioAps', JSON.stringify(usuarioAps));
                }
            } catch (error) {
                console.error('Error al parsear UsuarioAps:', error);
            }
        }
    }

    /// Verifica si el usuario tiene habilitada la agenda web según sus parámetros
    entregaParametroUsaAgenda(): boolean {
        try {
            const data = sessionStorage.getItem('UsuarioAps');
            if (!data) return false;

            const usuarioAps = JSON.parse(data);
            const parametros = usuarioAps?.ParametrosRayen;

            if (!Array.isArray(parametros)) return false;

            return parametros.some(param =>
                param.Descripcion === 'DISPONIBILIZA_AGENDA_WEB' && param.Valor === '1'
            );

        } catch (error) {
            console.error('Error al leer parámetros de agenda:', error);
            return false;
        }
    }

    /// Verifica si el usuario tiene familias aceptadas o rechazadas almacenadas
    tieneFamiliaAceptada(): boolean {
        return this.tieneFamiliaKey(this.FAMILIA_KEYS.ACEPTADA);
    }

    tieneFamiliaRechazada(): boolean {
        return this.tieneFamiliaKey(this.FAMILIA_KEYS.RECHAZADA);
    }

    entregaMenuPages(): any[] {
        const usaAgenda = this.entregaParametroUsaAgenda();
        const arrPages: any[] = [];

        const pagUno = {
            title: 'Actualizar datos',
            visible: true,
            icon: 'cloud-upload',
            src: 'familia',
            esSubMenu: false,
            parrafo: 'En el centro de salud'
        };
        arrPages.push(pagUno);

        if (this.tieneFamiliaAceptada() || this.tieneFamiliaRechazada()) {
            const pagQuitarIntegrantes = {
                title: 'Configurar familia',
                visible: false,
                icon: 'people',
                src: 'quitar-familia',
                esSubMenu: false
            };
            arrPages.push(pagQuitarIntegrantes);
        }

        const usaContacto = this.parametros.ENVIA_CORREO_CONTACTO();  // ← Llamada al servicio
        if (usaContacto) {
            const pagDos = {
                title: 'Contacto',
                visible: true,
                src: 'contacto',
                icon: 'mail',
                esSubMenu: false
            };
            arrPages.push(pagDos);
        }

        return arrPages;
    }

    entregaMiImagen(): string {
        const defaultImg = `${environment.URL_FOTOS}/Recursos/logousuario.png`;
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');  // sessionStorage
        if (!usuarioAps) return '';

        let retorno = defaultImg;
        if (usuarioAps.UrlImagen && usuarioAps.UrlImagen !== '') {
            const miImagen = localStorage.getItem('MI_IMAGEN') || '';
            if (miImagen && miImagen !== usuarioAps.UrlImagen) {  // UrlImagen vs MI_IMAGEN
                retorno = `${environment.URL_FOTOS}${miImagen}`;
            } else {
                retorno = `${environment.URL_FOTOS}${usuarioAps.UrlImagen}`;
            }
        }

        return retorno.includes('logousuario.png') ? '' : retorno;
    }

    entregaColor(usuarioAps: any): string {
        return usuarioAps?.Color && usuarioAps.Color !== '' ? usuarioAps.Color : '#757575';
    }

    entregaImagen(usuarioAps: any): string {
        const defaultImg = `${environment.URL_FOTOS}/Recursos/logousuario.png`;
        if (!usuarioAps) return '';

        let retorno = defaultImg;
        if (usuarioAps.UrlImagen && usuarioAps.UrlImagen !== '') {
            retorno = `${environment.URL_FOTOS}${usuarioAps.UrlImagen}`;
        }

        if (retorno.includes('logousuario.png') || retorno === `${environment.URL_FOTOS}Recursos/`) {
            retorno = '';
        }
        return retorno;
    }

    entregaMiNombre(): string {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        if (!usuarioAps) return '';

        const nombreInicial = `${usuarioAps.Nombres} ${usuarioAps.ApellidoPaterno}`.trim();
        if (!nombreInicial) return '';

        const miNombre = localStorage.getItem('MI_NOMBRE') || '';
        return miNombre && miNombre !== nombreInicial ? miNombre : nombreInicial;
    }

    construyeSemana(runPaciente: string, organization: string, fechaInicio: Date): void {
        this.semanas = [];  // ← Usa la propiedad existente
        this.semana = { start: '', end: '', texto: '', semanas: [] };

        const inicioSemanaM = moment(fechaInicio).add(1, 'day').startOf('day');
        const inicioSemanaH = moment(fechaInicio).add(7, 'day').endOf('day');

        console.log('Inicio:', inicioSemanaM.format());
        console.log('Fin:', inicioSemanaH.format());

        this.semana.start = inicioSemanaM.format();
        this.semana.end = inicioSemanaH.format();
        this.semana.texto = `Semana entre el ${inicioSemanaM.format('DD-MM-YYYY')} hasta ${inicioSemanaH.format('DD-MM-YYYY')}`;

        for (let i = 0; i < 7; i++) {
            const fechaDia = inicioSemanaM.clone().add(i, 'day');
            const entidad: DiaSemana = {
                start: fechaDia.startOf('day').format(),
                end: fechaDia.endOf('day').format(),
                organization,
                patient: runPaciente,
                serviceType: '346',
                texto: fechaDia.format('DD'),
                diaStr: fechaDia.format('ddd'),
                selected: i === 0,
                horaInicio: fechaDia.format('HH:mm'),
                horaTermino: fechaDia.format('HH:mm')
            };
            this.semanas.push(entidad);
        }

        this.semana.semanas = this.semanas;
        console.log(this.semanas);
    }

    insertaCitasAEventos(arrCitas: Cita[], arrEventos: Evento[], nombrePaciente: string): void {
        if (!arrEventos?.length || !arrCitas?.length) return;

        // Track citas usadas (evita duplicados)
        const citasUsadas = new Set<string>();

        arrEventos.forEach(evento => {
            const fechaEvento = moment(evento.FechaCompleta).format('YYYY-MM-DD');

            arrCitas.forEach(cita => {
                const citaId = `${cita.FechaHoraInicio}-${cita.NombresMedico}`;  // ID único
                if (citasUsadas.has(citaId)) return;  // Skip duplicado

                const fechaCita = moment(cita.FechaHoraInicio).format('YYYY-MM-DD');
                if (fechaEvento === fechaCita) {
                    const entidadEventoAgregar = {
                        Color: "#FF6666",
                        HoraInicioFin: moment(cita.FechaHoraInicio).format('HH:mm'),
                        Imagen: "cita.png",
                        ListaFarmacos: null,
                        NombrePrincipal: "Consulta Médica Web",
                        NombreSecundario: "Consulta Médica Web",
                        DetalleEventoMes: {
                            DescripcionPrincipal: `Profesional: ${cita.NombresMedico} ${cita.ApellidosMedico}`,
                            DescripcionSecundaria: "Consulta Médica Web",
                            FechaHora: cita.FechaHoraInicio,
                            Lugar: cita.Servicio.Nombre,
                            NombrePaciente: nombrePaciente,
                            Subtitulo: "Próxima Cita",
                            Titulo: "Cita"
                        }
                    };
                    evento.Eventos.push(entidadEventoAgregar);
                    citasUsadas.add(citaId);  // Marca como usada
                }
            });
        });
    }

    traduceString(entrada: string): string {
        return this.ESTADOS_CITA[entrada.toUpperCase()] || '';
    }

    convertirHoraInt(hora: number, minuto: number): number {
        const minutoStr = minuto < 10 ? `0${minuto}` : minuto.toString();
        return parseInt(`${hora}${minutoStr}`, 10);
    }

    encriptar(texto: string) {
        return btoa(unescape(encodeURIComponent(texto)));
    }

    desencriptar(texto: string) {
        return decodeURIComponent(escape(atob(texto)));
    }

    validaRut(rutTexto: string): { valido: boolean; formateado?: string } {
        const rutLimpio = rutTexto.replace(this.RUN_INVALID_CHARS, '').toUpperCase();

        if (!this.RUN_REGEX.test(rutLimpio) || rutLimpio.length < 2) {
            return { valido: false };
        }

        const [cuerpo, dv] = [rutLimpio.slice(0, -1), rutLimpio.slice(-1)];
        if (!this.revisarDigitoVerificador(cuerpo, dv)) {
            return { valido: false };
        }

        const formateado = this.formatearRut(rutLimpio);
        return { valido: true, formateado };
    }

    async entregaIdDispositivo(): Promise<string> {
        const STORAGE_KEY = 'token_dispositivo';
        const token = localStorage.getItem(STORAGE_KEY);

        if (token) {
            return token;
        }

        let nuevoToken: string;
        if (this.isAppOnDevice()) {
            const deviceId = await Device.getId();
            nuevoToken = deviceId.identifier || 'unknown_device'; 
        } else {
            nuevoToken = `${Math.floor(Math.random() * 1000000)}web`;
        }

        localStorage.setItem(STORAGE_KEY, nuevoToken);
        return nuevoToken;
    }

    async obtenerParametrosApp(esProduccion: string): Promise<void> {
        const strProd = esProduccion;  // Ya es string ('0'/'1')

        if (!this.isAppOnDevice()) {
            this.servicioGeo.getParametros(strProd).subscribe((response: any) => {
                console.log('Parámetros app obtenidos con éxito.');
                localStorage.setItem('PARAMETROS_APP', JSON.stringify(response));
            }, error => {
                console.log('Error al obtener los parámetros de la app');
                console.error(error);
            });
        } else {
            this.servicioGeo.getParametrosNative(strProd).then((response: any) => {
                const data = JSON.parse(response.data);
                localStorage.setItem('PARAMETROS_APP', JSON.stringify(data));
                console.log('Parámetros app obtenidos con éxito.');
            }, error => {
                console.log('Error al obtener los parámetros de la app');
                console.error(error);
            });
        }
    }

    async registrarMovimiento(rssId: any, modulo: string): Promise<void> {
        if (!this.isAppOnDevice()) {
            // Llamada web
            this.servicioGeo.postMovimientoApp(rssId, modulo).subscribe((response: any) => {
                console.log('Movimiento registrado ' + modulo + ' Id: ' + response);
            });
        } else {
            // Llamada nativa
            this.servicioGeo.postMovimientoAppNative(rssId, modulo).then((response: any) => {
                const data = JSON.parse(response.data);
                console.log('Movimiento registrado ' + modulo + ' Id: ' + data);
            });
        }
    }

    entregaTokenFCM(): string {
        const token = localStorage.getItem('TOKEN_FIREBASE_MESSAGE') || '';
        return token;
    }

    entregaArregloHome(data: any[]): any[] {
        return data?.map(elemento => ({
            ...elemento,
            Favorito: elemento.Orden === 1 || elemento.Orden === 2,
            Imagen: this.getImagenModulo(elemento.NombreModulo),
            ClaseImagen: 'imgs-home'
        })) || [];
    }

    actualizarContactabilidad(contactabilidad: any): void {
        this.actualizarUsuarioAps(contactabilidad);
        this.actualizarUsuariosFamilia(contactabilidad);
    }

    tieneFamilia(): boolean {
        const usuarios = this.getLocalItem<any[]>('UsuariosFamilia');
        return !!(usuarios && usuarios.length > 0);
    }

    entregaUsuario(id: any): any {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        if (usuarioAps?.Id === id) {
            return usuarioAps;
        }

        const usuariosFamilia = this.getLocalItem<any[]>('UsuariosFamilia') || [];
        const usuario = usuariosFamilia.find(u => u.Id === id);

        if (usuario?.Parentezco == null) {
            usuario.Parentezco = { Id: 0, Nombre: 'No informado' };
        }

        return usuario || null;
    }

    entregaUsuarioNombre(nombre: string): any {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        if (usuarioAps && this.nombreCompleto(usuarioAps).toUpperCase() === nombre.toUpperCase()) {
            return usuarioAps;
        }

        const usuariosFamilia = this.getLocalItem<any[]>('UsuariosFamilia') || [];
        return usuariosFamilia.find(u => this.nombreCompleto(u).toUpperCase() === nombre.toUpperCase()) || null;
    }

    entregaArregloUsuarios(): any[] {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        const usuariosFamilia = this.getLocalItem<any[]>('UsuariosFamilia') || [];
        return usuarioAps ? [usuarioAps, ...usuariosFamilia] : usuariosFamilia;
    }


    async crearTokenPlano(): Promise<{
        tokenDispositivo: string;
        versionAppName: string;
        versionNumber: string;
        plataforma: string;
    }> {
        const entidad = await this.generarTokenInfo();

        localStorage.setItem('token_dispositivo', entidad.tokenDispositivo);
        localStorage.setItem('version_app_name', entidad.versionAppName);
        localStorage.setItem('version_number', entidad.versionNumber);
        localStorage.setItem('plataforma', entidad.plataforma);

        return entidad;
    }

    removeCitaNotificacionesLocales(idCita: any): void {
        const lista = this.getLocalItem<any[]>('NOTIFICACIONES_LOCALES_EVENTOS') || [];
        const filtrada = lista.filter(e => e.Id !== idCita);

        if (filtrada.length) {
            localStorage.setItem('NOTIFICACIONES_LOCALES_EVENTOS', JSON.stringify(filtrada));
        } else {
            localStorage.removeItem('NOTIFICACIONES_LOCALES_EVENTOS');
        }
    }

    necesitaActualizarDatosPaciente(uspId: any): boolean {
        return this.necesitaActualizar('ANTECEDENTES', uspId, 'FECHA_ACTUALIZACION_ANTECEDENTES');
    }

    necesitaActualizarAlergiasPacientes(uspId: any): boolean {
        return this.necesitaActualizar('ALERGIAS', uspId, 'FECHA_ACTUALIZACION_ALERGIAS');
    }

    necesitaActualizarMorbidosPacientes(uspId: any): boolean {
        return this.necesitaActualizar('MORBIDOS', uspId, 'FECHA_ACTUALIZACION_MORBIDOS');
    }

    entregaArregloDatosPaciente(uspId: any): any[] {
        return this.entregaArregloPorUsuario('ANTECEDENTES', uspId, 'Mediciones');
    }

    entregaArregloAlergiasPaciente(uspId: any): any[] {
        return this.entregaArregloPorUsuario('ALERGIAS', uspId, 'Alergias');
    }

    entregaArregloMorbidosPaciente(uspId: any): any[] {
        return this.entregaArregloPorUsuario('MORBIDOS', uspId, 'Morbidos');
    }

    isAppIOS(): boolean {
        return this.platform.is('ios');
    }

    guardarLogin(userName: string, password: string, recordarme: boolean): void {
        localStorage.setItem('NOMBRE_USUARIO_LOGUEADO', userName);
        localStorage.setItem('PASS_USUARIO_LOGUEADO', this.encriptar(password));
        localStorage.setItem('RECORDARME', recordarme.toString());
    }

    tieneUsuarioYPassword(): boolean {
        return !!(this.getLocalItem<string>('NOMBRE_USUARIO_LOGUEADO') &&
            this.getLocalItem<string>('PASS_USUARIO_LOGUEADO'));
    }

    getNombreUsuario(): string {
        return this.getLocalItem<string>('NOMBRE_USUARIO_LOGUEADO') || '';
    }

    getPassword(): string {
        const passEncriptado = localStorage.getItem('PASS_USUARIO_LOGUEADO') || '';
        return passEncriptado ? this.desencriptar(passEncriptado) : '';
    }

    getMiNombre(): string {
        return localStorage.getItem('MI_NOMBRE') || '';
    }

    entregaUsuarioRut(rut: string): any {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        if (usuarioAps?.Rut === rut) return usuarioAps;

        const usuariosFamilia = this.getLocalItem<any[]>('UsuariosFamilia') || [];
        return usuariosFamilia.find(u => u.Rut === rut) || null;
    }

    entregaMiImagenLogin(): string {
        const miImagen = localStorage.getItem('MI_IMAGEN');
        return miImagen
            ? `${environment.URL_FOTOS}${miImagen}`
            : `${environment.URL_FOTOS}/Recursos/logousuario.png`;
    }

    entregaInfoApp(): {
        Version: string;
        EsProduccion: boolean;
        Nombre: string;
        Ambiente: string;
    } {
        const ambiente = environment.API_ENDPOINT.includes('https://preapp.')
            ? 'Pre-producción'
            : environment.API_ENDPOINT.includes('https://app.')
                ? 'Producción'
                : 'Desarrollo';

        const version = this.isAppIOS()
            ? environment.VERSION_IOS || localStorage.getItem('version_number') || '1.3.6'
            : environment.VERSION_ANDROID_WEB || localStorage.getItem('version_number') || '1.0.7';

        return {
            Version: version,
            EsProduccion: !!environment.production,  // boolean seguro
            Nombre: environment.APP_NAME || localStorage.getItem('version_app_name') || 'Mi salud familiar',
            Ambiente: ambiente
        };
    }

    obtenerRegistro(): any {
        return this.getLocalItem<any>('REGISTRO');
    }

    limpiarCache(): void {
        localStorage.clear();
        sessionStorage.clear();
    }

    async presentToastWithOptions(
        titulo: string,
        mensaje: string,
        posicion: 'top' | 'bottom' | 'middle',
        url: string,
        paciente: any
    ): Promise<void> {
        const toast = await this.toastController.create({
            header: titulo,
            message: mensaje,
            position: posicion,
            buttons: [
                {
                    text: 'Cerrar',
                    role: 'cancel',
                    handler: () => console.log('Toast cancelado')
                },
                {
                    text: 'Ver',
                    side: 'end',
                    handler: () => {
                        console.log('Navegando a:', url);
                        this.autentificarDirectoLogin(url, paciente);
                    }
                }
            ]
        });
        await toast.present();
    }

    autentificarDirectoLogin(url: string, paciente: any): void {
        const correo = this.getNombreUsuario();
        if (!correo) {
            this.presentToast('No ha recordado su nombre de usuario', 'bottom', 4000);
            return;
        }

        const password = this.getPassword();
        if (!password) {
            this.presentToast('No ha recordado su contraseña', 'bottom', 4000);
            return;
        }

        this.irLogin(correo, this.encriptar(password), paciente, url);
    }

    irLogin(user: string, password: string, paciente: any, url?: string): void {
        const navigationExtras: NavigationExtras = {
            queryParams: {
                user,
                password,
                idUsp: paciente.Id,
                ...(url && { url })  
            }
        };
        this.navCtrl.navigateBack(['nuevo-login'], navigationExtras);
    }

    obtenerTdasProfesional(citasFiltradas: any[], nombreProfesional: string): any[] {
        return this.limitarPorGrupos(citasFiltradas, nombreProfesional, 'NombreCompletoMedico', 'TipoAtencion');
    }

    obtenerProfesionalTdas(citasFiltradas: any[], nombreTda: string): any[] {
        return this.limitarPorGrupos(citasFiltradas, nombreTda, 'TipoAtencion', 'NombreCompletoMedico');
    }

    indexarCitas(citasFiltradas: any[]): void {
        if (!citasFiltradas?.length) return;

        citasFiltradas.forEach((cita, index) => {
            cita.indice = index + 1;
        });
    }

    entregaNodId(): number {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        return usuarioAps?.NodId || 0;
    }

    entregaUsuarioLogueado(): any {
        return this.getLocalItem<any>('UsuarioAps');
    }

    necesitaActualizarDatosRayen(fuerzaActualizacion: boolean): boolean {
        if (fuerzaActualizacion) return true;
        const pacientes = this.getSessionItem<any[]>('USUARIOS_RAYEN');
        return !(pacientes && pacientes.length > 0);
    }

    obtenerEstablecimientosRayen(uspId: any): any[] {
        const establecimientos = this.getSessionItem<any[]>('ESTABLECIMIENTOS_USUARIO_RAYEN') || [];
        return establecimientos.filter(e => e.uspId === uspId);
    }

    entregaEstablecimientosUsuariosRayen(): any[] {
        return this.mapearEstablecimientos(this.entregaArregloUsuarios());
    }

    entregaEstablecimientoRayen(nodId: any, uspId: any): any {
        const establecimientos = this.getSessionItem<any[]>('ESTABLECIMIENTOS_USUARIO_RAYEN') || [];
        return establecimientos.find(e => e.nodId === nodId && e.uspId === uspId) || null;
    }

    verificaNodoRayenAgregar(uspId: any, nodId: any): boolean {
        const usuario = this.entregaUsuario(uspId) as any;
        if (!usuario?.EntidadContratante?.length) return false;

        return (usuario.EntidadContratante as any[]).some((contratante: any) =>
            (contratante.RelacionNodos as any[])?.some((rl: any) => rl.NodId === nodId)
        );
    }

    obtenerEstablecimientoRayenPorNodId(nodId: any): any {
        const establecimientos = this.getSessionItem<any[]>('ESTABLECIMIENTOS_USUARIO_RAYEN') || [];
        return establecimientos.find(e => e.nodId === nodId) || null;
    }

    entregaEstablecimientosUsuariosRayenUsp(uspId: any): any[] {
        return this.mapearEstablecimientosFiltrados(this.entregaArregloUsuarios(), uspId);
    }

    construteEstablecimientosLogin(): void {
        const establecimientos = this.mapearEstablecimientos(this.entregaArregloUsuarios());
        if (establecimientos.length > 0) {
            sessionStorage.setItem('ESTABLECIMIENTOS_USUARIO_RAYEN', JSON.stringify(establecimientos));
        }
    }

    entregaTiposAtencionOcupados(): any[] {
        return this.getSessionItem<any[]>('TIPOS_ATENCION_OCUPADOS') || [];
    }

    entregaTiposAtencionOcupadosNodo(nombre: string): any[] {
        return this.entregaTiposAtencionOcupados().filter(t => t.Lugar === nombre);
    }

    actualizaAntecedentes(fechaHoraUltimaActualizacion: string | null): boolean {
        return this.necesitaActualizarPorSegundos(fechaHoraUltimaActualizacion, this.tiempoSegundosActualizacionAntecedentes);
    }

    actualizaVacunas(fechaHoraUltimaActualizacion: string | null): boolean {
        return this.necesitaActualizarPorSegundos(fechaHoraUltimaActualizacion, this.tiempoSegundosActualizacionVacunas);
    }

    actualizaUsuarioAps(nuevoUsuario: any): void {
        this.actualizarUsuarioEnAlmacenamiento('UsuarioAps', nuevoUsuario);
        this.actualizarUsuarioEnAlmacenamiento('UsuariosFamilia', nuevoUsuario, true);
    }

    actualizaUsuarioEnSession(nuevoUsuario: any): void {
        this.actualizarUsuarioEnAlmacenamiento('UsuarioAps', nuevoUsuario, false, sessionStorage);
    }

    // helpers   

    private necesitaActualizarPorSegundos(fechaStr: string | null, segundosMax: number): boolean {
        if (!fechaStr) return true;
        const diffSegundos = moment().diff(moment(fechaStr), 'seconds');
        return diffSegundos > segundosMax;
    }

    private actualizarUsuarioEnAlmacenamiento(
        key: string,
        nuevoUsuario: any,
        esArray: boolean = false,
        storage: Storage = localStorage
    ): void {
        const data = storage.getItem(key);
        if (!data) return;

        const items = JSON.parse(data);
        if (!items) return;

        if (esArray) {
            // Array (UsuariosFamilia)
            const index = (items as any[]).findIndex(u => u.Id === nuevoUsuario.Id);
            if (index !== -1) {
                items[index] = nuevoUsuario;
                storage.setItem(key, JSON.stringify(items));
            }
        } else {
            // Objeto único (UsuarioAps)
            if (items.Id === nuevoUsuario.Id) {
                storage.setItem(key, JSON.stringify(nuevoUsuario));
            }
        }
    }

    private getSessionItem<T>(key: string): T | null {
        const item = sessionStorage.getItem(key);
        return item ? JSON.parse(item) as T : null;
    }

    private mapearEstablecimientos(usuarios: any[]): any[] {
        const establecimientos: any[] = [];
        usuarios.forEach(usuario => {
            usuario.UsuarioNodos?.forEach((nodo: any) =>
                establecimientos.push(this.mapearNodoRayen(nodo))
            );
        });
        return establecimientos;
    }

    private mapearEstablecimientosFiltrados(usuarios: any[], uspId: any): any[] {
        const establecimientos: any[] = [];
        usuarios.forEach(usuario => {
            usuario.UsuarioNodos?.forEach((nodo: any) => {
                if (nodo.UspId === uspId) {
                    establecimientos.push(this.mapearNodoRayen(nodo));
                }
            });
        });
        return establecimientos;
    }

    private mapearNodoRayen(nodo: any): any {
        return {
            codigoDeis2014: nodo.CodigoDeis2014,
            direccion: nodo.Direccion,
            razonSocial: nodo.RazonSocial,
            nodId: nodo.NodId,
            esInscrito: nodo.EsInscrito,
            idFuncionarioPrestadorCabecera: nodo.FnpIdCabecera,
            nombreFuncionarioPrestadorCabecera: nodo.NombreMedicoCabecera,
            uspId: nodo.UspId
        };
    }

    private limitarPorGrupos(
        citas: any[],
        filtroValor: string,
        campoFiltro: string,
        campoGrupo: string
    ): any[] {
        if (!citas?.length) return [];

        const gruposUnicos = Array.from(
            new Set(
                citas
                    .filter(cita => cita[campoFiltro].toLowerCase() === filtroValor.toLowerCase())
                    .map(cita => cita[campoGrupo])
            )
        );

        const cantidadGrupos = gruposUnicos.length;
        if (cantidadGrupos <= 1) {
            this.indexarCitas(citas);
            return citas;
        }

        // Tomar N citas por grupo
        const cantidadPorGrupo = this.calcularCantidadPorGrupo(cantidadGrupos);
        const resultado = gruposUnicos.flatMap(grupo =>
            citas
                .filter(cita => cita[campoGrupo].toLowerCase() === grupo.toLowerCase())
                .slice(0, cantidadPorGrupo)
        );

        this.indexarCitas(resultado);
        return resultado;
    }


    private calcularCantidadPorGrupo(cantidadGrupos: number): number {
        if (cantidadGrupos > 3) return 1;
        if (cantidadGrupos > 2) return 2;
        return 3;
    }

    private entregaArregloPorUsuario(key: string, uspId: any, propiedad: string): any[] {
        const datos = this.getLocalItem<any[]>(key) || [];
        const itemUsuario = datos.find(item => item.UsuarioAps?.Id === uspId);
        return itemUsuario ? itemUsuario[propiedad] || [] : [];
    }

    private necesitaActualizar(keyDatos: string, uspId: any, keyFecha: string): boolean {
        const datos = this.getLocalItem<any[]>(keyDatos);
        const tieneDatosUsuario = datos?.some(p => p.UsuarioAps?.Id === uspId) || false;

        if (!tieneDatosUsuario) {
            return true;  // No tiene datos → actualizar
        }

        const fechaStr = localStorage.getItem(keyFecha);
        if (!fechaStr) {
            return true;  // Sin fecha → actualizar
        }

        const diasDiff = moment().diff(moment(fechaStr), 'days');
        return diasDiff >= 1;  // >= 1 día → actualizar
    }

    private async generarTokenInfo(): Promise<any> {
        if (!this.isAppOnDevice()) {
            // Web - igual
            const tokenExistente = localStorage.getItem('token_dispositivo');
            return {
                tokenDispositivo: tokenExistente || (Math.random() * 999999 + 1).toString() + ' web',
                versionAppName: 'Mi salud familiar',
                versionNumber: '1.0.7',
                plataforma: 'Web'
            };
        }

        try {
            const appInfo = await App.getInfo();
            const deviceInfo = await Device.getInfo();
            const deviceId = await Device.getId();

            return {
                tokenDispositivo: deviceId.identifier || 'unknown_device',  // ← identifier NO uuid
                versionAppName: appInfo.name || 'Mi salud familiar',
                versionNumber: appInfo.version || '1.0.7',
                plataforma: deviceInfo.platform.toUpperCase()
            };
        } catch (error) {
            console.error('Error obteniendo info app:', error);
            return { tokenDispositivo: 'unknown_device', versionAppName: 'Mi salud familiar', versionNumber: '1.0.7', plataforma: 'Unknown' };
        }
    }


    
    private nombreCompleto(usuario: any): string {
        return `${usuario.Nombres} ${usuario.ApellidoPaterno} ${usuario.ApellidoMaterno}`.trim();
    }
    private getLocalItem<T>(key: string): T | null {
        const item = localStorage.getItem(key); 
        return item ? (JSON.parse(item) as T) : null;
    }

        private revisarDigitoVerificador(cuerpo: string, dv: string): boolean {
        const digitos = cuerpo.split('').reverse().map(Number);
        let suma = 0;
        let multiplicador = 2;

        for (const digito of digitos) {
            suma += digito * multiplicador;
            multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
        }

        const resto = suma % 11;
        const dvCalculado = resto === 1 ? 'K' :
            resto === 0 ? '0' :
                (11 - resto).toString();

        return dv === dvCalculado;
    }

    private formatearRut(rutLimpio: string): string {
        const cuerpo = rutLimpio.slice(0, -1);
        const dv = rutLimpio.slice(-1);

        const grupos = cuerpo.match(/.{1,3}/g)?.reverse().join('.') || cuerpo;
        return `${grupos}-${dv}`;
    }

    private getImagenModulo(modulo: string): string {
        const imagenes: { [key: string]: string } = {
            'CALENDARIO': './assets/imgs_svg/calendario-01.svg',
            'ANTECEDENTES': './assets/imgs_svg/antecedentes.svg',
            'EXAMENES': './assets/imgs_svg/examenes-de-salud.svg',
            'INTERCONSULTAS': './assets/imgs_svg/interconsulta_desactivado.svg'
        };
        return imagenes[modulo] || '';
    }

        private actualizarUsuarioAps(contactabilidad: any): void {
        const usu = this.getLocalItem<any>('UsuarioAps');
        if (usu?.Rut === contactabilidad.Run) {
            const updated = { ...usu, Contactabilidad: contactabilidad };
            localStorage.setItem('UsuarioAps', JSON.stringify(updated));
        }
    }

    private actualizarUsuariosFamilia(contactabilidad: any): void {
        const usuarios = this.getLocalItem<any[]>('UsuariosFamilia') || [];
        const index = usuarios.findIndex(u => u.Rut === contactabilidad.Run);
        if (index !== -1) {
            usuarios[index] = { ...usuarios[index], Contactabilidad: contactabilidad };
            localStorage.setItem('UsuariosFamilia', JSON.stringify(usuarios));
        }
    }

}