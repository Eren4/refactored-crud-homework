import { FormControl, FormGroup, Validators } from "@angular/forms";
import { UpdateProductRequestModel } from "../../Models/Products/UpdateProductRequestModel";
import { baseProductForm } from "./BaseProductFormFactory";

export type UpdateProductForm = FormGroup<{
    id: FormControl<number>;
    productName: FormControl<string>;
    unitPrice: FormControl<number>;
    categoryId: FormControl<number>;
}>;

export function updateProductForm() {
    const base = baseProductForm();

    // #region
    // Create're dikkat ederseniz maxLength yok... Update'de validation logic değişiyor...
    // Aynı FormControl
    // #endregion

    base.productName.addValidators([Validators.maxLength(50)]);

    base.productName.updateValueAndValidity({ emitEvent: false });
    /*
        updateValueAndValidity anlamı: Validator set'i artık değişti
        Angular'a kendini tekrar bir validate et.
        emitEvent:false => valueChanges tekrar tetiklenmesin diye...

        Aksi halde form açıldığı zaman UI'da gereksiz validation event'leri olur
    */

    return new FormGroup({
        id: new FormControl(0, {
            nonNullable: true,
            validators: [Validators.required, Validators.min(1)]
        }),
        ...base
    });
}

export function toUpdateProductRequest(form : UpdateProductForm) : UpdateProductRequestModel {
    return {
        id: form.controls.id.value,
        productName: form.controls.productName.value,
        unitPrice: form.controls.unitPrice.value,
        categoryId: form.controls.categoryId.value
    };
}