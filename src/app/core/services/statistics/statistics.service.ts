import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {

  constructor(private http: HttpClient) { }
  
  getAllStatistics(): Observable<any>{
    return this.http.get(`${environment.baseUrl}api/v1/statistics`)
  }


  getCategoryStatistics(): Observable<any> {
    return this.http.get(`${environment.baseUrl}api/v1/statistics/categories`)
  }

  getProductStatistics(): Observable<any> {
    return this.http.get(`${environment.baseUrl}api/v1/statistics/products`)
  }


  getOrderStatistics(): Observable<any> {
    return this.http.get(`${environment.baseUrl}api/v1/statistics/orders`)
  }


}
