import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_Config } from "../api.config";
import { last, lastValueFrom } from "rxjs";
import { ProductResponseModel } from "../Models/Products/ProductResponseModel";
import { CreateProductRequestModel } from "../Models/Products/CreateProductRequestModel";
import { UpdateProductRequestModel } from "../Models/Products/UpdateProductRequestModel";

@Injectable({ providedIn: 'root' })
export class ProductApi {
    private http = inject(HttpClient);

    private readonly url = `${API_Config.baseURL}/${API_Config.endpoints.product}`;

    // Get List
    async getAll(): Promise<ProductResponseModel[]> {
        return await lastValueFrom(this.http.get<ProductResponseModel[]>(this.url));
    }

    // Create
    async create(body: CreateProductRequestModel) : Promise<string> {
        return await lastValueFrom(this.http.post(this.url, body, {
            responseType: 'text'
        }));
    }

    // Update
    async update(body: UpdateProductRequestModel): Promise<string> {
        return await lastValueFrom(this.http.put(this.url, body, { responseType: 'text' }));
    }

    // Delete
    async deleteById(id: number): Promise<string> {
        return await lastValueFrom(this.http.delete(this.url, { body: id, responseType: 'text' }));
    }
}