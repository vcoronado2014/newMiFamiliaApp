import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { ServicioUtiles } from './ServicioUtiles';
import { ServicioParametrosApp } from './ServicioParametrosApp';
import { ApiService } from './api.service';
import { from, forkJoin } from 'rxjs';
import moment from 'moment';
import { HttpParams } from '@angular/common/http';

@Injectable()
export class ServicioCitas {
    constructor(
        private utiles: ServicioUtiles,
        private parametros : ServicioParametrosApp,
        private apiService: ApiService
    ) { moment.locale('es'); }

    entregaPorMes(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };
        return from(this.apiService.request('POST', 'Mes', body));
    }

    entregaPorMesNative(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };
        return this.apiService.request('POST', 'Mes', body);
    }

    entregaPorMesNuevo(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };
        return from(this.apiService.request('POST', 'MesNuevo', body));  // ← Endpoint 'MesNuevo'
    }

    entregaPorMesNuevoNative(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };
        return this.apiService.request('POST', 'MesNuevo', body);  // ← Directo Promise
    }

    getDisponibilidad(start: any, end: any, organization: any, patient: any, serviceType: any, status: any, count: any, operacion: any, nodId: any) {
        const params = new HttpParams()
            .set('start', start)
            .set('end', end)
            .set('organization', organization)
            .set('patient', patient)
            .set('serviceType', serviceType)
            .set('status', status)
            .set('count', count)
            .set('operacion', operacion)
            .set('nodId', nodId);

        return this.apiService.request('GET', 'ObtenerDisponibilidad', params);
    }

    getDisponibilidadNative(start: any, end: any, organization: any, patient: any, serviceType: any, status: any, count: any, operacion: any, nodId: any) {
        const queryString = `start=${start}&end=${end}&organization=${organization}&patient=${patient}&serviceType=${serviceType}&status=${status}&count=${count}&operacion=${operacion}&nodId=${nodId}`;
        const urlCorta = `${environment.API_ENDPOINT}ObtenerDisponibilidad?${queryString}`;

        return this.apiService.request('GET', urlCorta.replace(environment.API_ENDPOINT, ''), {});
    }

    getDisponibilidadApi(start: any, end: any, organization: any, patient: any, serviceType: any, status: any, count: any, operacion: any, nodId: any) {
        const params = new HttpParams()
            .set('start', start)
            .set('end', end)
            .set('organization', organization)
            .set('patient', patient)
            .set('serviceType', serviceType)
            .set('status', status)
            .set('count', count)
            .set('operacion', operacion)
            .set('nodId', nodId);

        return this.apiService.request('GET', 'ObtenerDisponibilidadApi', params);
    }

    getDisponibilidadApiNative(start: any, end: any, organization: any, patient: any, serviceType: any, status: any, count: any, operacion: any, nodId: any) {
        const queryString = `start=${start}&end=${end}&organization=${organization}&patient=${patient}&serviceType=${serviceType}&status=${status}&count=${count}&operacion=${operacion}&nodId=${nodId}`;
        const urlCorta = `${environment.API_ENDPOINT}ObtenerDisponibilidadApi?${queryString}`;

        return this.apiService.request('GET', 'ObtenerDisponibilidadApi', {});
    }

    getOperacionCita(idCita: any, idPaciente: any, operacion: any, origenCita: any) {
        //DEBEMOS OBTENER UN PAR DE VALORES REQUERIDOS PARA ENVIAR LOS MENSAJES
        //DE CORREOS A LOS USUARIOS
        let enviaCitaExterna = this.parametros.ENVIA_CORREO_CITAS_EXTERNAS();
        let nodId = this.utiles.entregaNodId();

        const params = new HttpParams()
            .set('idAppoinment', idCita)
            .set('patient', idPaciente)
            .set('operacion', operacion)
            .set('origenCita', origenCita)
            .set('enviaCitaExterna', enviaCitaExterna)
            .set('nodId', nodId);

        return this.apiService.request('GET', 'ReservarCita', params);
    }

    getOperacionCitaNative(idCita: any, idPaciente: any, operacion: any, origenCita: any) {
        //DEBEMOS OBTENER UN PAR DE VALORES REQUERIDOS PARA ENVIAR LOS MENSAJES
        //DE CORREOS A LOS USUARIOS
        let enviaCitaExterna = this.parametros.ENVIA_CORREO_CITAS_EXTERNAS();
        let nodId = this.utiles.entregaNodId();

        const queryString = `idAppoinment=${idCita}&patient=${idPaciente}&operacion=${operacion}&origenCita=${origenCita}&enviaCitaExterna=${enviaCitaExterna}&nodId=${nodId}`;
        const urlCorta = `${environment.API_ENDPOINT}ReservarCita?${queryString}`;

        return this.apiService.request('GET', 'ReservarCita', {});
    }

    entregaPorMesNuevoApi(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString(),
        };

        return this.apiService.request('POST', 'MesNuevoApi', body);
    }

    entregaPorMesNuevoApiNative(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        return this.apiService.request('POST', 'MesNuevoApi', body);
    }

    entregaPorMesNuevoLivianoApi(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };

        return this.apiService.request('POST', 'MesNuevoLivianoApi', body);
    }

    entregaPorMesNuevoLivianoApiNative(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString()
        };

        return this.apiService.request('POST', 'MesNuevoLivianoApi', body);
    }

    entregaPorMesNuevoApiListadoFork(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const bodyMes = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        const bodyVac = {
            UspId: uspId.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        const data = this.apiService.request('POST', 'MesNuevoApi', bodyMes);
        const dataVac = this.apiService.request('POST', 'VacunasApi', bodyVac);
        const dataParam = this.apiService.request('GET', 'ParametrosNodo', { NodId: nodId });

        return forkJoin([data, dataVac, dataParam]);
    }

    entregaPorMesNuevoApiListadoNativeFork(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const bodyMes = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        const bodyVac = {
            UspId: uspId.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        // 3 promesas paralelas → forkJoin
        const data = this.apiService.request('POST', 'MesNuevoApi', bodyMes);
        const dataVac = this.apiService.request('POST', 'VacunasApi', bodyVac);
        const dataParam = this.apiService.request('GET', 'ParametrosNodo', { NodId: nodId });

        return forkJoin([
            from(data),
            from(dataVac),
            from(dataParam)
        ]);
    }

    postCitasWebFuturas(ruts: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const body = {
            ruts: ruts,
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        return this.apiService.request('POST', 'CitaWeb', body);
    }

    postCitasWebFuturasNative(ruts: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();
        //realizar la llamada post nativa
        const body = {
            ruts: ruts,
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        return this.apiService.request('POST', 'CitaWeb', body);
    }

    postColaMensaje(colaId: any, colaVisto: any) {
        const body = {
            Id: colaId.toString(),
            Visto: colaVisto.toString()
        };

        return this.apiService.request('POST', 'Notificacion', body);
    }

    postColaMensajeNative(colaId: any, colaVisto: any) {
        const body = {
            Id: colaId.toString(),
            Visto: colaVisto.toString()
        };

        return this.apiService.request('POST', 'Notificacion', body);
    }

    entregaPorMesNuevoApiListadoForkSinVac(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        const data = this.apiService.request('POST', 'MesNuevoApi', body);
        const dataParam = this.apiService.request('GET', 'ParametrosNodo', { NodId: nodId });

        return forkJoin([data, dataParam]);
    }

    entregaPorMesNuevoApiListadoNativeForkSinVac(uspId: any, idRyf: any, nodId: any, numeroMes: any, annoConsulta: any) {
        var uspIdLogueado = this.utiles.entregaUsuarioLogueado();

        const body = {
            UspId: uspId.toString(),
            IdRyf: idRyf.toString(),
            NodId: nodId.toString(),
            NumeroMes: numeroMes.toString(),
            AnnoConsulta: annoConsulta.toString(),
            UspIdLogueado: uspIdLogueado.Id.toString()
        };

        const data = this.apiService.request('POST', 'MesNuevoApi', body);
        const dataParam = this.apiService.request('GET', 'ParametrosNodo', { NodId: nodId });

        return forkJoin([from(data), from(dataParam)]);
    }
}