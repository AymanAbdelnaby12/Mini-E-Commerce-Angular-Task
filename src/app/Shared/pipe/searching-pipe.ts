import { Pipe, PipeTransform } from '@angular/core'; 
import { iproduct } from '../interfaces/iproducts';

@Pipe({
  name: 'searching'
})
export class SearchingPipe implements PipeTransform {

  transform(productsList: iproduct[], searchTerm: string): iproduct[] { 
    return productsList.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

}
