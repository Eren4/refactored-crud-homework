import { Component } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { ProductApi } from '../../DataAccess/product-api';
import { inject } from '@angular/core';
import { ProductResponseModel } from '../../Models/Products/ProductResponseModel';
import { signal } from '@angular/core';
import { createProductForm, toCreateProductRequest } from '../../Validations/Products/CreateProductFormFactory';
import { toUpdateProductRequest, updateProductForm } from '../../Validations/Products/UpdateProductFormFactory';

@Component({
  selector: 'app-product-operation',
  imports: [ReactiveFormsModule],
  templateUrl: './product-operation.html',
  styleUrl: './product-operation.css',
})
export class ProductOperation {
  private productAPI = inject(ProductApi);

  protected products = signal<ProductResponseModel[]>([]);
  protected selectedProduct = signal<ProductResponseModel | null>(null);

  // UI state formlarımız
  protected createForm = createProductForm();
  protected updateForm = updateProductForm();

  private async refreshProducts(): Promise<void> {
    try {
      const values = await this.productAPI.getAll();
      this.products.set(values);      
    }
    catch(error) {
      console.log("Ürün listesi alınamadı:", error);
    }
  }

  async ngOnInit(): Promise<void> {
    await this.refreshProducts();
  }

  // Create işlemleri
  async onCreate(): Promise<void> {
    if(this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const req = toCreateProductRequest(this.createForm);

    await this.productAPI.create(req);

    this.createForm.reset();

    await this.refreshProducts();
  }

  // Update işlemleri
  startUpdate(product: ProductResponseModel) {
    this.selectedProduct.set(product);

    this.updateForm.patchValue({
      id: product.id,
      productName: product.productName,
      unitPrice: product.unitPrice,
      categoryId: product.categoryId
    },
    { emitEvent: false }
  );
  }

  cancelUpdate() {
    this.selectedProduct.set(null);
    this.updateForm.reset({ id: 0, productName: '', unitPrice: 0, categoryId: 0});
  }

  async onUpdate() {
    if(this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      return;
    }

    const req = toUpdateProductRequest(this.updateForm);

    await this.productAPI.update(req);

    this.cancelUpdate();

    await this.refreshProducts();
  }

  // Delete
  async onDelete(id: number): Promise<void> {
    const confirmDelete = window.confirm(`Id'si ${id} olan ürünü silmek istediğinize emin misiniz?`);

    if(!confirmDelete)
      return;

    try {
      const message = await this.productAPI.deleteById(id);
      console.log('Delete mesajı', message);

      this.products.update((x) => x.filter((p) => p.id !== id));

      const selected = this.selectedProduct();
      if(selected && selected.id === id) {
        this.selectedProduct.set(null);
      }
    } catch (error) {
      console.log(error);
    }
  }

  protected labels: Record<string, string> = {
    productName: 'Ürün Adı',
    unitPrice: 'Fiyat',
    id: 'ID',
    categoryId: 'Kategori numarası'
  };

  protected getErrorMessage(control: AbstractControl | null, label='Bu alan'): string | null {
    if(!control || (!control.touched && !control.dirty) || !control.invalid)
      return null;

    else if(control.hasError('required'))
      return `${label} zorunludur`;

    else if(control.hasError('minlength')) {
      const e = control.getError('minlength'); // requiredlength, actualLength
      return `${label} en az ${e.requiredLength} karakter olmalıdır`;
    }
    else if(control.hasError('maxlength')) {
      const e = control.getError('maxlength');
      return `${label} en fazla ${e.requiredLength} karakter olmalıdır`;
    }

    return `${label} geçersiz`;
  }

  protected getErrorMessageByName(form: { controls: Record<string, AbstractControl> }, controlName: string):
  string | null {
    const control = form.controls[controlName];
    const label = this.labels[controlName] ?? controlName;

    return this.getErrorMessage(control, label);
  }
}
