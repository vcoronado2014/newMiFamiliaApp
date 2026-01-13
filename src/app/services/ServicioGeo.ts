import { Injectable } from "@angular/core";
import { CapacitorHttp, HttpOptions, Capacitor } from '@capacitor/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, from, forkJoin } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { ApiService } from "./api.service";

@Injectable()
export class ServicioGeo {
    private readonly REGISTRO_APP_ENDPOINT = 'ObtenerRegistroApp';
    private readonly ENDPOINTS = {
        REGISTRO_APP: 'RegistroApp',
        REGISTRO_FAMILIA: 'RegistroAppFamilia'
    } as const;

    constructor(private httpClient: HttpClient, private apiService: ApiService) { }

    // GET methods (simples)
    getMapaNative(lat: number, lon: number): Promise<any> {
        const params = new URLSearchParams({ latlng: `${lat},${lon}`, location_type: 'APPROXIMATE', key: environment.API_KEY_MAPA });
        return this.apiService.request('GET', `${environment.GOOGLE_MAPS_BASE}?${params.toString()}`);
    }

    getMapaWeb(lat: number, lon: number): Observable<any> {
        return from(this.apiService.request('GET', environment.GOOGLE_MAPS_BASE, {
            latlng: `${lat},${lon}`,
            location_type: 'APPROXIMATE',
            key: environment.API_KEY_MAPA
        }));
    }

    getRegistroApp(idDispositivo: string): Observable<any> {
        return from(this.apiService.request('GET', this.REGISTRO_APP_ENDPOINT, { IdDispositivo: idDispositivo }));
    }

    getRegistroAppNative(idDispositivo: string): Promise<any> {
        return this.apiService.request('GET', this.REGISTRO_APP_ENDPOINT, { IdDispositivo: idDispositivo });
    }

    // POST methods
    postRegistro(objetoRegistro: any): Observable<any> {
        return from(this.apiService.request('POST', this.ENDPOINTS.REGISTRO_APP, objetoRegistro));
    }

    postRegistroNative(objetoRegistro: any): Promise<any> {
        return this.apiService.request('POST', this.ENDPOINTS.REGISTRO_APP, objetoRegistro);
    }

    postRegistroFamilia(objetoRegistro: any): Observable<any> {
        return from(this.apiService.request('POST', this.ENDPOINTS.REGISTRO_FAMILIA, objetoRegistro));
    }

    postRegistroFamiliaNative(objetoRegistro: any): Promise<any> {
        return this.apiService.request('POST', this.ENDPOINTS.REGISTRO_FAMILIA, objetoRegistro);
    }

    getRegistroAppRun(run: string, idDispositivo: string): Observable<any> {
        return from(this.apiService.request('GET', this.ENDPOINTS.REGISTRO_APP, { Run: run, IdDispositivo: idDispositivo }));
    }

    getRegistroAppNativeRun(run: string, idDispositivo: string): Promise<any> {
        return this.apiService.request('GET', this.ENDPOINTS.REGISTRO_APP, { Run: run, IdDispositivo: idDispositivo });
    }

    getRegistroAppCorreoPassword(correo: string, password: string): Observable<any> {
        return from(this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, { Correo: correo, Password: password }));
    }

    getRegistroAppNativeCorreoPassword(correo: string, password: string): Promise<any> {
        return this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, { Correo: correo, Password: password });
    }

    verificaEnrolamiento(run: string): Observable<any> {
        return from(this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, { Run: run }));
    }

    verificaEnrolamientoNative(run: string): Promise<any> {
        return this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, { Run: run });
    }

    postRecuperarClave(correo: string): Observable<any> {
        const body = { Correo: correo };
        return from(this.apiService.request('POST', 'RecuperarClave', body));
    }

    postRecuperarClaveNative(correo: string): Promise<any> {
        const body = { Correo: correo };
        return this.apiService.request('POST', 'RecuperarClave', body);
    }

    getValidacionCU(run: string, state: string): Observable<any> {
        return from(this.apiService.request('GET', 'RegistroClaveUnica', { Run: run, State: state }));
    }

    getValidacionCUNative(run: string, state: string): Promise<any> {
        return this.apiService.request('GET', 'RegistroClaveUnica', { Run: run, State: state });
    }

    postValidacionClaveUnica(run: string, state: string): Observable<any> {
        const body = { Run: run, State: state };
        return from(this.apiService.request('POST', 'RegistroClaveUnica', body));
    }

    postValidacionClaveUnicaNative(run: string, state: string): Promise<any> {
        const body = { Run: run, State: state };
        return this.apiService.request('POST', 'RegistroClaveUnica', body);
    }

    postValidarCorreo(correo: string): Observable<any> {
        const body = { Correo: correo };
        return from(this.apiService.request('POST', 'ValidaCorreo', body));
    }

    postValidarCorreoNative(correo: string): Promise<any> {
        const body = { Correo: correo };
        return this.apiService.request('POST', 'ValidaCorreo', body);
    }

    getParametros(esProduccion: string): Observable<any> {
        return from(this.apiService.request('GET', 'ParametrosApp', { EsProduccion: esProduccion }));
    }

    getParametrosNative(esProduccion: string): Promise<any> {
        return this.apiService.request('GET', 'ParametrosApp', { EsProduccion: esProduccion });
    }

    postIngreso(objetoEntrada: any): Observable<any> {
        const body = {
            IdDispositivo: objetoEntrada.Token,
            VersionAppName: objetoEntrada.VersionAppName,
            Plataforma: objetoEntrada.Plataforma,
            VersionAppNumber: objetoEntrada.VersionAppNumber,
            TipoOperacion: objetoEntrada.TipoOperacion,
            Id: objetoEntrada.Id != null ? objetoEntrada.Id.toString() : '0'
        };
        return from(this.apiService.request('POST', 'RegistroSession', body));
    }

    postIngresoNative(objetoEntrada: any): Promise<any> {
        const body = {
            IdDispositivo: objetoEntrada.Token,
            VersionAppName: objetoEntrada.VersionAppName,
            Plataforma: objetoEntrada.Plataforma,
            VersionAppNumber: objetoEntrada.VersionAppNumber,
            TipoOperacion: objetoEntrada.TipoOperacion,
            Id: objetoEntrada.Id != null ? objetoEntrada.Id.toString() : '0'
        };
        return this.apiService.request('POST', 'RegistroSession', body);
    }

    postMovimientoApp(rssId: any, modulo: string): Observable<any> {
        const body = { RssId: rssId, NombreModulo: modulo };
        return from(this.apiService.request('POST', 'MovimientosApp', body));
    }

    postMovimientoAppNative(rssId: any, modulo: string): Promise<any> {
        const body = { RssId: rssId, NombreModulo: modulo };
        return this.apiService.request('POST', 'MovimientosApp', body);
    }

    getMovimientos(cantidadDias: number, idDispositivo: string): Observable<any> {
        return from(this.apiService.request('GET', 'MovimientosApp', { CantidadDias: cantidadDias, IdDispositivo: idDispositivo }));
    }

    getMovimientosNative(cantidadDias: number, idDispositivo: string): Promise<any> {
        return this.apiService.request('GET', 'MovimientosApp', { CantidadDias: cantidadDias, IdDispositivo: idDispositivo });
    }

    postInformarPersona(run: string, nombreSocial: string, email: string, numeroTelefono: string, etiquetaTelefono: string): Observable<any> {
        const body = {
            Run: run,
            NombreSocial: nombreSocial,
            Email: email,
            NumeroTelefono: numeroTelefono,
            EtiquetaTelefono: etiquetaTelefono
        };
        return from(this.apiService.request('POST', 'InformarPersona', body));
    }

    postInformarPersonaNative(run: string, nombreSocial: string, email: string, numeroTelefono: string, etiquetaTelefono: string): Promise<any> {
        const body = {
            Run: run,
            NombreSocial: nombreSocial,
            Email: email,
            NumeroTelefono: numeroTelefono,
            EtiquetaTelefono: etiquetaTelefono
        };
        return this.apiService.request('POST', 'InformarPersona', body);
    }

    getContactabilidad(run: string): Observable<any> {
        return from(this.apiService.request('GET', 'Contactabilidad', { run: run }));
    }

    getContactabilidadNative(run: string): Promise<any> {
        return this.apiService.request('GET', 'Contactabilidad', { run: run });
    }

    verificaEnrolamientoCompleto(run: string, fechaNacimiento: string, email: string): Observable<any> {
        return from(this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, {
            Run: run,
            FechaNacimiento: fechaNacimiento,
            Email: email
        }));
    }

    verificaEnrolamientoCompletoNative(run: string, fechaNacimiento: string, email: string): Promise<any> {
        return this.apiService.request('GET', this.ENDPOINTS.REGISTRO_FAMILIA, {
            Run: run,
            FechaNacimiento: fechaNacimiento,
            Email: email
        });
    }

    validaCodigo(id: number, codigo: string, operacion: string): Observable<any> {
        return from(this.apiService.request('GET', 'ValidarCodigo', {
            Id: id.toString(),
            Codigo: codigo,
            Operacion: operacion
        }));
    }

    validaCodigoNative(id: number, codigo: string, operacion: string): Promise<any> {
        return this.apiService.request('GET', 'ValidarCodigo', {
            Id: id.toString(),
            Codigo: codigo,
            Operacion: operacion
        });
    }

    actualizaFamilia(uspsIds: string, uspIdTitular: string): Observable<any> {
        return from(this.apiService.request('GET', 'Familia', {
            UspsIds: uspsIds,
            UspIdTitular: uspIdTitular
        }));
    }

    actualizaFamiliaNative(uspsIds: string, uspIdTitular: string): Promise<any> {
        return this.apiService.request('GET', 'Familia', {
            UspsIds: uspsIds,
            UspIdTitular: uspIdTitular
        });
    }

    quitarFamilia(uspsIds: string, uspIdTitular: string): Observable<any> {
        return from(this.apiService.request('GET', 'Familia', {
            UspsIds: uspsIds,
            UspIdTitular: uspIdTitular,
            Operacion: 'quitar'
        }));
    }

    quitarFamiliaNative(uspsIds: string, uspIdTitular: string): Promise<any> {
        return this.apiService.request('GET', 'Familia', {
            UspsIds: uspsIds,
            UspIdTitular: uspIdTitular,
            Operacion: 'quitar'
        });
    }

    postContacto(nodId: number, correoOrigen: string, correoDestino: string, nombreEstablecimiento: string, telefono: string, tokenFcm: string, contenido: string, nombreEmisor: string, mcoId: number, eliminado: boolean, run: string): Observable<any> {
        const body = {
            NodId: nodId.toString(),
            CorreoOrigen: correoOrigen,
            CorreoDestino: correoDestino,
            NombreEstablecimiento: nombreEstablecimiento,
            Telefono: telefono,
            TokenFcm: tokenFcm,
            Contenido: contenido,
            NombreEmisor: nombreEmisor,
            McoId: mcoId.toString(),
            Eliminado: eliminado.toString(),
            Run: run
        };
        return from(this.apiService.request('POST', 'Contacto', body));
    }

    postContactoNative(nodId: number, correoOrigen: string, correoDestino: string, nombreEstablecimiento: string, telefono: string, tokenFcm: string, contenido: string, nombreEmisor: string, mcoId: number, eliminado: boolean, run: string): Promise<any> {
        const body = {
            NodId: nodId.toString(),
            CorreoOrigen: correoOrigen,
            CorreoDestino: correoDestino,
            NombreEstablecimiento: nombreEstablecimiento,
            Telefono: telefono,
            TokenFcm: tokenFcm,
            Contenido: contenido,
            NombreEmisor: nombreEmisor,
            McoId: mcoId.toString(),
            Eliminado: eliminado.toString(),
            Run: run
        };
        return this.apiService.request('POST', 'Contacto', body);
    }

    postCapsulas(nodId: number): Observable<any> {
        const body = { NodId: nodId.toString() };
        return from(this.apiService.request('POST', 'CapsulasEducativas', body));
    }

    postCapsulasNative(nodId: number): Promise<any> {
        const body = { NodId: nodId.toString() };
        return this.apiService.request('POST', 'CapsulasEducativas', body);
    }

    postPersonaRayen(uspId: number): Observable<any> {
        const body = { UspId: uspId.toString() };
        return from(this.apiService.request('POST', 'ObtenerPersonaApi', body));
    }

    postPersonaRayenNative(uspId: number): Promise<any> {
        const body = { UspId: uspId.toString() };
        return this.apiService.request('POST', 'ObtenerPersonaApi', body);
    }

    postPersonaRayenFork(usuarios: any[]): Observable<any[]> {
        const arrDatos: Observable<any>[] = [];
        if (usuarios && usuarios.length > 0) {
            usuarios.forEach(usu => {
                const body = { UspId: usu.Id.toString() };
                arrDatos.push(from(this.apiService.request('POST', 'ObtenerPersonaApi', body)));
            });
        }
        return forkJoin(arrDatos);
    }

    postPersonaRayenForkNative(usuarios: any[]): Promise<any[]> {
        const arrDatos: Promise<any>[] = [];
        if (usuarios && usuarios.length > 0) {
            usuarios.forEach(usu => {
                const body = { UspId: usu.Id.toString() };
                arrDatos.push(this.apiService.request('POST', 'ObtenerPersonaApi', body));
            });
        }
        return Promise.all(arrDatos); 
    }

    postEstablecimientosFork(establecimientos: any[]): Observable<any[]> {
        const arrDatos: Observable<any>[] = [];
        if (establecimientos && establecimientos.length > 0) {
            establecimientos.forEach(usu => {
                const body = {
                    NodId: usu.Id.toString(),
                    UspId: usu.UspId.toString(),
                    IdFuncionarioPrestadorCabecera: usu.IdFuncionarioPrestadorCabecera.toString()
                };
                arrDatos.push(from(this.apiService.request('POST', 'ObtenerEstablecimientoApi', body)));
            });
        }
        return forkJoin(arrDatos);
    }

    postEstablecimientosForkNative(establecimientos: any[]): Promise<any[]> {
        const arrDatos: Promise<any>[] = [];
        if (establecimientos && establecimientos.length > 0) {
            establecimientos.forEach(usu => {
                const body = {
                    NodId: usu.Id.toString(),
                    UspId: usu.UspId.toString(),
                    IdFuncionarioPrestadorCabecera: usu.IdFuncionarioPrestadorCabecera.toString()
                };
                arrDatos.push(this.apiService.request('POST', 'ObtenerEstablecimientoApi', body));
            });
        }
        return Promise.all(arrDatos);
    }

    postFuncionarioRayen(fnpId: number): Observable<any> {
        const body = { FnpId: fnpId.toString() };
        return from(this.apiService.request('POST', 'ObtenerFuncionarioApi', body));
    }

    postFuncionarioRayenNative(fnpId: number): Promise<any> {
        const body = { FnpId: fnpId.toString() };
        return this.apiService.request('POST', 'ObtenerFuncionarioApi', body);
    }

    postEventosPrivados(evento: any): Observable<any> {
        return from(this.apiService.request('POST', 'EventosPrivados', evento));
    }

    postEventosPrivadosNative(evento: any): Promise<any> {
        return this.apiService.request('POST', 'EventosPrivados', evento);
    }

    getPreguntas(run: string): Observable<any> {
        return from(this.apiService.request('GET', 'DatosInscripcion', { run: run }));
    }

    getPreguntasNative(run: string): Promise<any> {
        return this.apiService.request('GET', 'DatosInscripcion', { run: run });
    }

    getRegistroCorreoRun(correo: string, run: string): Observable<any> {
        return from(this.apiService.request('GET', 'ValidaCorreo', { run: run, correo: correo }));
    }

    getRegistroCorreoRunNative(correo: string, run: string): Promise<any> {
        return this.apiService.request('GET', 'ValidaCorreo', { run: run, correo: correo });
    }

    verificaEnrolamientoRegistro(run: string, email: string): Observable<any> {
        return from(this.apiService.request('GET', 'PreRegistroApp', { Run: run, Email: email }));
    }

    verificaEnrolamientoRegistroNative(run: string, email: string): Promise<any> {
        return this.apiService.request('GET', 'PreRegistroApp', { Run: run, Email: email });
    }

    getValidaCorreo(correo: string): Observable<any> {
        return from(this.apiService.request('GET', 'ValidaCorreo', { correo: correo }));
    }

    getValidaCorreoNative(correo: string): Promise<any> {
        return this.apiService.request('GET', 'ValidaCorreo', { correo: correo });
    }

    getRecuperarCorreo(correo: string): Observable<any> {
        return from(this.apiService.request('GET', 'recuperarclave', { correo: correo }));
    }

    getRecuperarCorreoNative(correo: string): Promise<any> {
        return this.apiService.request('GET', 'recuperarclave', { correo: correo });
    }

}
