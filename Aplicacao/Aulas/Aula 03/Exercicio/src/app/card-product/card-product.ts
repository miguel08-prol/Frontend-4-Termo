import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card-product',
  standalone: true,
  templateUrl: './card-product.html',
  styleUrl: './card-product.css'
})
export class CardProduct {
  @Input() titulo: string = 'Produto';
  @Input() descricao: string = 'Descrição do produto';
  @Input() preco: string = 'R$ 0,00';
  @Input() imagem: string = 'https://picsum.photos/200';
}