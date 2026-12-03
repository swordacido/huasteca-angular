import { Component } from '@angular/core';

@Component({
  selector: 'app-privacidad',
  standalone: true,
  template: `
  <div class="legal-page">
    <h1>Política de Privacidad</h1>
    <p>Huasteca recopila y trata datos personales para operar la plataforma.</p>
    <h2>Datos que recopilamos</h2>
    <p>Nombre, correo, foto de perfil, ubicación de entrega, historial de pedidos, mensajes de soporte, datos de productos y registros técnicos necesarios para seguridad.</p>
    <h2>Uso de datos</h2>
    <p>Usamos tus datos para autenticar cuentas, procesar pedidos, comunicación, prevención de fraude, soporte y mejora del servicio.</p>
    <h2>Compartición</h2>
    <p>Compartimos información necesaria con vendedores/compradores para completar pedidos, y con proveedores tecnológicos (hosting, autenticación, base de datos) bajo medidas razonables.</p>
    <h2>Seguridad</h2>
    <p>Aplicamos medidas como hash de contraseñas, control de acceso por roles, sesiones y validaciones. Ningún sistema es 100% infalible.</p>
    <h2>Derechos</h2>
    <p>Puedes solicitar acceso, corrección o eliminación de tu cuenta/datos según corresponda, contactando al soporte/administrador.</p>
    <h2>Conservación</h2>
    <p>Conservamos datos mientras sean necesarios para la operación, obligaciones legales o resolución de disputas.</p>
  </div>`,
  styles:[`.legal-page{max-width:900px;margin:40px auto;padding:24px;background:var(--blanco,#fff);color:var(--cafe-oscuro,#3b2a1d);border-radius:8px} h1,h2{color:var(--cafe-oscuro,#3b2a1d)} h2{margin-top:24px} p{line-height:1.7}`]
})
export class Privacidad {}
