import { Injectable } from "@angular/core";
import { Platform, ToastController, NavController } from '@ionic/angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, from, Observable } from 'rxjs';
import { App } from '@capacitor/app';
import { CapacitorHttp, HttpOptions, Capacitor } from '@capacitor/core';
import { environment } from '../../environments/environment';
import * as moment from 'moment';


@Injectable()
export class ServicioParametrosApp{
    constructor(
        public platform: Platform,
        public toastController: ToastController,
        public navCtrl: NavController,
        private httpClient: HttpClient
    ) {
        moment.locale('es');
     }
    
    HORAS_FECHA_INICIO(): number {
        const valor = this.obtenerValorParametro('HORAS_FECHA_INICIO');
        if (!valor) return 3;

        const numero = parseInt(valor, 10);
        return isNaN(numero) ? 3 : numero;
    }

    USA_CLAVE_UNICA(): boolean {
        const valor = this.obtenerValorParametro('USA_CLAVE_UNICA');
        return valor === '1';
    }

    USA_ENTIDAD_CONTRATANTE(): boolean {
        const valor = this.obtenerValorParametro('USA_ENTIDAD_CONTRATANTE');
        return valor === '1';
    }

    USA_LOGIN_ENROLAMIENTO(): boolean {
        const valor = this.obtenerValorParametro('USA_LOGIN_ENROLAMIENTO');
        return valor === '1';
    }

    USA_API_MANAGEMENT(): boolean {
        const valor = this.obtenerValorParametro('USA_API_MANAGEMENT');
        return valor === null ? true : valor === '1';
    }

    USA_LOG_MODULOS(): boolean {
        const valor = this.obtenerValorParametro('USA_LOG_MODULOS');
        return valor === '1';
    }

    DIAS_LOG_MODULOS(): number {
        const valor = this.obtenerValorParametro('DIAS_LOG_MODULOS');
        if (!valor) return 3;

        const numero = parseInt(valor, 10);
        return isNaN(numero) ? 3 : numero;
    }

    INTENTOS_INSCRIPCION(): number {
        const valor = this.obtenerValorParametro('INTENTOS_INSCRIPCION');
        if (!valor) return 3;

        const numero = parseInt(valor, 10);
        return isNaN(numero) ? 3 : numero;
    }

    MINUTOS_ULTIMO_INTENTO(): number {
        const valor = this.obtenerValorParametro('MINUTOS_ULTIMO_INTENTO');
        if (!valor) return 1440; // 24 horas por defecto

        const numero = parseInt(valor, 10);
        return isNaN(numero) ? 1440 : numero;
    }

    URL_ACEPTA_CONDICIONES(): string {
        const valor = this.obtenerValorParametro('URL_ACEPTA_CONDICIONES');
        return valor || '#';
    }

    URL_POLITICAS_PRIVACIDAD(): string {
        const valor = this.obtenerValorParametro('URL_POLITICAS_PRIVACIDAD');
        return valor || '#';
    }

    INTENTOS_RECUPERAR_CLAVE(): number {
        const valor = this.obtenerValorParametro('INTENTOS_RECUPERAR_CLAVE');
        if (!valor) return 3;

        const numero = parseInt(valor, 10);
        return isNaN(numero) ? 3 : numero;
    }

    MUESTRA_CODIGO_ERROR_CORREO(): boolean {
        const valor = this.obtenerValorParametro('MUESTRA_CODIGO_ERROR_CORREO');
        return valor === '1';
    }

    RECUPERA_CLAVE_CON_PREGUNTAS_ERROR_CORREO(): boolean {
        const valor = this.obtenerValorParametro('RECUPERA_CLAVE_CON_PREGUNTAS_ERROR_CORREO');
        return valor === '1';
    }

    getParametrosNodo(): Observable<any> {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        const nodId = usuarioAps?.NodId ?? 0;
        const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodId;
        return this.makeHttpGet(url);
    }

    getParametrosNodoNative(): Observable<any> {
        const usuarioAps = this.getLocalItem<any>('UsuarioAps');
        const nodId = usuarioAps?.NodId ?? 0;
        const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodId;
        return this.makeCapacitorGet(url);
    }

    getParametrosNodoNodId(nodId: number): Observable<any> {
        const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodId;
        return this.makeHttpGet(url);
    }

    getParametrosNodoNativeNodId(nodId: number): Observable<any> {
        const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodId;
        return this.makeCapacitorGet(url);
    }

    getParametrosNodoNodIdFork(nodos: any[]): Observable<any[]> {
        const arrDatos: Observable<any>[] = [];
        if (nodos && nodos.length > 0) {
            nodos.forEach(nodo => {
                const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodo.id;
                arrDatos.push(this.makeHttpGet(url));
            });
        }
        return forkJoin(arrDatos);
    }

    getParametrosNodoNodIdForkNative(nodos: any[]): Observable<any[]> {
        const arrDatos: Observable<any>[] = [];
        if (nodos && nodos.length > 0) {
            nodos.forEach(nodo => {
                const url = environment.API_ENDPOINT + 'ParametrosNodo?NodId=' + nodo.id;
                arrDatos.push(this.makeCapacitorGet(url));
            });
        }
        return forkJoin(arrDatos);
    }

    ENVIA_CORREO_CONTACTO(): boolean {
        return this.getParametroValor('ENVIA_CORREO_CONTACTO') === '1';
    }

    URL_CORREO_CONTACTO(): string {
        return this.getParametroValor('URL_CORREO_CONTACTO') || '';
    }

    USA_CAPSULAS_EDUCATIVAS(): boolean {
        return this.getParametroValor('USA_CAPSULAS_EDUCATIVAS') === '1';
    }

    entregaMotivosContacto(): any[] {
        const motivos = this.getLocalItem<any[]>('MOTIVOS_CONTACTO');
        return motivos || [];
    }

    ENVIA_CORREO_CITAS_EXTERNAS(): boolean {
        return this.getParametroValor('ENVIA_CORREO_CITAS_EXTERNAS') === '1';
    }

    TIEMPO_EXPIRACION_TOKEN_FCM(): number {
        const valor = this.getParametroValor('TIEMPO_EXPIRACION_TOKEN_FCM');
        return valor ? parseInt(valor, 10) : 5;
    }

    USA_NOTIFICACION_FCM(): boolean {
        return this.getParametroValor('USA_NOTIFICACION_FCM') === '1';
    }

    PERMITE_CITAR_OTROS_NODOS(): boolean {
        return this.getParametroValor('PERMITE_CITAR_OTROS_NODOS') === '1';
    }

    OCULTA_BOTON_RESERVA(parametrosNodo: any): boolean {
        if (parametrosNodo?.ParametrosNodo?.length > 0) {
            const param = parametrosNodo.ParametrosNodo.find((p: any) => p.Nombre === 'OCULTA_BOTON_RESERVA');
            if (param && param.Id > 0) {
                return parseInt(param.Valor, 10) === 1;
            }
        }
        return false;
    }


    // Helpers privados (mismas firmas, lógica interna moderna)
    private readonly PARAMETROS_KEY = 'PARAMETROS_APP';
    
    private obtenerParametros(): any[] {
        try {
            const datos = localStorage.getItem(this.PARAMETROS_KEY);
            if (!datos) return [];

            const parametros = JSON.parse(datos);
            return Array.isArray(parametros) ? parametros : [];
        } catch {
            return [];
        }
    }

    private obtenerValorParametro(nombre: string): string | null {
        const parametros = this.obtenerParametros();
        if (parametros.length === 0) return null;

        const parametro = parametros.find(p => p.Nombre === nombre);
        return parametro?.Valor || null;
    }

    private makeHttpGet(url: string): Observable<any> {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        });
        return this.httpClient.get(url, { headers });
    }

    private makeCapacitorGet(url: string): Observable<any> {
        const options: HttpOptions = {
            url,
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        };
        return from(CapacitorHttp.get(options).then(res => res.data));
    }

    private getLocalItem<T>(key: string): T | null {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) as T : null;
    }

    private getParametroValor(nombre: string): string | null {
        const elementos = this.getLocalItem<any[]>('PARAMETROS_NODO');
        if (elementos && elementos.length > 0) {
            const param = elementos.find((p: any) => p.Nombre === nombre);
            return param && param.Id > 0 ? param.Valor : null;
        }
        return null;
    }

}