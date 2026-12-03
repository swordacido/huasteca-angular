import { Component } from '@angular/core';

@Component({
  selector: 'app-cookies',
  standalone: true,
  template: `
  <div class="legal-page">
    <h1>Política de Cookies</h1>
    <p>Usamos cookies y almacenamiento local para el funcionamiento de Huasteca.</p>
    <h2>Cookies/almacenamiento necesarios</h2>
    <p>Se usan para sesión, autenticación, carrito, preferencias (como tema) y seguridad. Sin estos, la plataforma no funciona correctamente.</p>
    <h2>Cookies opcionales</h2>
    <p>Actualmente no activamos cookies de publicidad de terceros. Si se agregan analítica o marketing, solicitaremos consentimiento previo cuando aplique.</p>
    <h2>Consentimiento</h2>
    <p>Al ingresar, mostramos un banner para aceptar o rechazar cookies opcionales. Las cookies necesarias se usan siempre para operar el servicio.</p>
    <h2>Control</h2>
    <p>Puedes borrar cookies/almacenamiento desde tu navegador. También puedes cambiar tu elección eliminando el consentimiento guardado en tu navegador.</p>
  </div>`,
  styles:[`.legal-page{max-width:900px;margin:40px auto;padding:24px;background:var(--blanco,#fff);color:var(--cafe-oscuro,#3b2a1d);border-radius:8px} h1,h2{color:var(--cafe-oscuro,#3b2a1d)} h2{margin-top:24px} p{line-height:1.7}`]
})
export class Cookies {}
