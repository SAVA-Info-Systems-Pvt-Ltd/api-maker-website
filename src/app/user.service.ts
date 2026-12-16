import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class UserService {

    private apiUrl = 'https://savaapi.com/api/am/contact';

    constructor(private http: HttpClient) {
    }

    addUser(userData: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, userData, {
            headers: {
                'content-type': 'application/json'
            }
        });
    }
}
