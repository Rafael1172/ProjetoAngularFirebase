import { Component, OnInit } from '@angular/core';
import { ApiService } from '../shared/api.service';
import { Storage } from '@ionic/storage-angular';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
})
export class PerfilPage implements OnInit {

  usuario: any = {
    name: '',
    email: '',
    password: '',
    status: 'ativo',
    foto: ''
  };

  postagens: any[] = [];
  novaPostagem: string = '';
  fotoSelecionada: File | null = null;
  loading: boolean = false;
  mensagem: string = '';

  token: string = '';

  constructor(
    private apiService: ApiService,
    private storage: Storage
  ) { }

  async ngOnInit() {
    await this.storage.create();
    const user_data = await this.storage.get('user_data');
    const auth_token = await this.storage.get('auth_token');

    if (user_data) this.usuario = { ...this.usuario, ...user_data };
    if (auth_token) this.token = auth_token;

    this.carregarPostagens();
  }

  carregarPostagens() {
    if (!this.token) return;
    this.apiService.getWithToken('postagens', this.token).subscribe({
      next: (resp) => this.postagens = resp,
      error: (err) => console.error('Erro ao carregar postagens:', err)
    });
  }

  atualizarUsuario() {
    if (!this.token) return;
    this.apiService.postWithToken('usuario/editar', this.usuario, this.token).subscribe({
      next: (resp) => {
        console.log('Usuário atualizado!', resp);
        alert('Dados atualizados com sucesso!');
      },
      error: (err) => console.error('Erro ao atualizar usuário:', err)
    });
  }

  enviarPostagem() {
    if (!this.token || !this.novaPostagem.trim()) return;

    this.apiService.postWithToken('postagens', { conteudo: this.novaPostagem }, this.token).subscribe({
      next: (resp) => {
        console.log('Post criado!', resp);
        this.novaPostagem = '';
        this.carregarPostagens();
      },
      error: (err: any) => console.error('Erro ao criar postagem:', err)
    });
  }

  selecionarFoto(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.fotoSelecionada = event.target.files[0];
    }
  }

  uploadFoto() {
    if (!this.token || !this.fotoSelecionada) return;

    const formData = new FormData();
    formData.append('foto', this.fotoSelecionada);

    // Ao atualizar usuário
this.apiService.postWithToken('usuario/editar', this.usuario, this.token).subscribe({
  next: (resp: any) => {
    console.log('Usuário atualizado!', resp);
    alert('Dados atualizados com sucesso!');
  },
  error: (err: any) => console.error('Erro ao atualizar usuário:', err)
});

// Ao criar postagem
this.apiService.postWithToken('postagens', { conteudo: this.novaPostagem }, this.token).subscribe({
  next: (resp: any) => {
    console.log('Post criado!', resp);
    this.novaPostagem = '';
    this.carregarPostagens();
  },
  error: (err: any) => console.error('Erro ao criar postagem:', err)
});

// Ao enviar foto
this.apiService.postWithToken('usuario/foto-upload', formData, this.token).subscribe({
  next: (resp: any) => {
    console.log('Foto enviada!', resp);
    alert('Foto enviada com sucesso!');
    this.usuario.foto = resp.foto; // assumindo que o backend retorna o path
  },
  error: (err: any) => console.error('Erro ao enviar foto:', err)
});


  }
}
