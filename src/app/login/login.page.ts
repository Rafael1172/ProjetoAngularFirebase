import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  credenciais = {
    email: '',
    password: ''
  };

  mensagem: string = ''; // 🔹 variável para exibir mensagem no HTML

  private apiUrl = 'http://127.0.0.1:8000/api/usuario'; // base da API Laravel

  constructor(
    private router: Router,
    private http: HttpClient,
    private toastCtrl: ToastController
  ) {}

  async loginUsuario() {
    this.mensagem = ''; // limpa mensagem antes de tentar login
    this.http.post(`${this.apiUrl}/login`, this.credenciais).subscribe({
      next: async (res: any) => {
        localStorage.setItem('token', res.token);

        const toast = await this.toastCtrl.create({
          message: 'Login realizado com sucesso!',
          duration: 2000,
          color: 'success'
        });
        toast.present();

        this.router.navigate(['/perfil']);
      },
      error: async (err) => {
        this.mensagem = 'Credenciais inválidas'; // 🔹 mensagem para o ion-text

        const toast = await this.toastCtrl.create({
          message: err.error?.message || 'Erro ao fazer login',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }

  irParaCadastro() {
    this.router.navigate(['/']);
  }
}
