import { Injectable } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';
import { ToastController, Platform, NavController } from '@ionic/angular';

export enum ConnectionStatus {
    Online,
    Offline
}

@Injectable({
    providedIn: 'root'
})
export class NetworkService {
    private status: BehaviorSubject<ConnectionStatus> = new BehaviorSubject<ConnectionStatus>(ConnectionStatus.Offline);

    constructor(
        private toastController: ToastController,
        private plt: Platform,
        public navCtrl: NavController
    ) {
        this.plt.ready().then(async () => {
            await this.initializeNetworkEvents();
            const networkStatus = await Network.getStatus();
            const status = networkStatus.connected ? ConnectionStatus.Online : ConnectionStatus.Offline;
            this.status.next(status);
        });
    }

    public async initializeNetworkEvents() {
        Network.addListener('networkStatusChange', async (status) => {
            const newStatus = status.connected ? ConnectionStatus.Online : ConnectionStatus.Offline;
            if (this.status.getValue() !== newStatus) {
                console.log(newStatus === ConnectionStatus.Online ? 'WE ARE ONLINE' : 'WE ARE OFFLINE');
                await this.updateNetworkStatus(newStatus);
            }
        });
    }

    private async updateNetworkStatus(status: ConnectionStatus) {
        this.status.next(status);

        const connection = status === ConnectionStatus.Offline ? 'Offline' : 'Online';
        sessionStorage.setItem('CONEXION', connection);

        const toast = await this.toastController.create({
            message: `Estás ${connection} en internet`,
            duration: 3000,
            position: 'bottom'
        });
        await toast.present();
    }

    public onNetworkChange(): Observable<ConnectionStatus> {
        return this.status.asObservable();
    }

    public getCurrentNetworkStatus(): ConnectionStatus {
        return this.status.getValue();
    }
}

