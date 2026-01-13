// api.service.ts ← IMPORTS CORRECTOS
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Capacitor } from '@capacitor/core';
import { 
  CapacitorHttp,
  HttpOptions,               
  HttpResponse 
} from '@capacitor/core';      
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly httpClient = inject(HttpClient);

  async request<T = any>(method: 'GET' | 'POST', endpoint: string, paramsOrBody?: any): Promise<T> {
    const isNative = Capacitor.isNativePlatform();
    const baseUrl = `${environment.API_ENDPOINT}${endpoint}`;
    
    const headers = { 'Content-Type': 'application/json' };

    if (isNative) {
      const options: HttpOptions = {
        url: baseUrl,
        headers,
        ...(method === 'POST' ? { data: paramsOrBody } : {})
      };
      
      const response: HttpResponse = method === 'GET'
        ? await CapacitorHttp.get(options)
        : await CapacitorHttp.post(options);
        
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}: ${JSON.stringify(response.data)}`);
      }
      return typeof response.data === 'string' ? JSON.parse(response.data) : response.data as T;
    } else {
      const httpHeaders = new HttpHeaders(headers);
      const observable = method === 'GET'
        ? this.httpClient.get<T>(baseUrl, { headers: httpHeaders, params: paramsOrBody as HttpParams })
        : this.httpClient.post<T>(baseUrl, paramsOrBody, { headers: httpHeaders });
      return firstValueFrom(observable);
    }
  }
}

