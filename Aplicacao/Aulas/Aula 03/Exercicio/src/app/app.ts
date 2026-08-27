import { Component, signal } from '@angular/core';
import { Header } from './header/header';
import { Sidebar } from './sidebar/sidebar';
import { HeroBanner } from './hero-banner/hero-banner';
import { CardProduct } from './card-product/card-product';
import { Footer } from './footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, Sidebar, HeroBanner, CardProduct, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Exercicio');

  // Lista com os 6 produtos diferentes
  produtos = [
    {
      titulo: 'Curso de Angular',
      descricao: 'Aprenda do zero ao avançado com Projetos Práticos.',
      preco: 'R$ 199,90',
      imagem: 'https://picsum.photos/200/140?random=1'
    },
    {
      titulo: 'Curso de TypeScript',
      descricao: 'Domine a linguagem base do Angular e JS moderno.',
      preco: 'R$ 149,90',
      imagem: 'https://picsum.photos/200/140?random=2'
    },
    {
      titulo: 'HTML5 & CSS3 Flexbox/Grid',
      descricao: 'Crie layouts incríveis e totalmente responsivos.',
      preco: 'R$ 99,90',
      imagem: 'https://picsum.photos/200/140?random=3'
    },
    {
      titulo: 'Formação Frontend Senior',
      descricao: 'Pacote completo: Angular, RXJS e Clean Code.',
      preco: 'R$ 399,90',
      imagem: 'https://picsum.photos/200/140?random=4'
    },
    {
      titulo: 'UI/UX Design para Devs',
      descricao: 'Projete interfaces atraentes e funcionais.',
      preco: 'R$ 129,90',
      imagem: 'https://picsum.photos/200/140?random=5'
    },
    {
      titulo: 'Arquitetura de Software Web',
      descricao: 'Padrões de projeto e boas práticas no Front.',
      preco: 'R$ 249,90',
      imagem: 'https://picsum.photos/200/140?random=6'
    }
  ];
}