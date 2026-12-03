import { Component } from '@angular/core';

@Component({
  selector: 'app-terminos',
  standalone: true,
  template: `
  <div class="legal-page">
    <h1>Términos y Condiciones</h1>
    <p>Última actualización: 2026. Al usar Huasteca aceptas estos términos.</p>
    <h2>Uso de la plataforma</h2>
    <p>Huasteca es un marketplace para comprar y vender productos. Debes proporcionar información veraz, no realizar actividades fraudulentas y respetar a otros usuarios.</p>
    <h2>Cuentas</h2>
    <p>Eres responsable de tu cuenta y credenciales. Podemos suspender cuentas por fraude, abuso, incumplimiento o actividad ilegal.</p>
    <h2>Compras y pagos</h2>
    <p>Los precios, disponibilidad y condiciones de envío son definidos por vendedores/plataforma. Los pagos en línea pueden estar sujetos a disponibilidad; algunas opciones son demostrativas o por coordinar.</p>
    <h2>Devoluciones</h2>
    <p>Puedes solicitar devolución por descontento dentro de los primeros 10 minutos después de realizar la compra, desde tu historial de pedidos. La solicitud será visible y evaluada por el vendedor del producto y/o el administrador.</p>
    <h2>Contenido y propiedad</h2>
    <p>Los vendedores son responsables de la veracidad, legalidad y calidad de sus productos y contenido publicado.</p>
    <h2>Limitación</h2>
    <p>Huasteca actúa como intermediario tecnológico. En la medida permitida por ley, no somos responsables por daños indirectos derivados del uso de la plataforma.</p>
  </div>`,
  styles:[`.legal-page{max-width:900px;margin:40px auto;padding:24px;background:var(--blanco,#fff);color:var(--cafe-oscuro,#3b2a1d);border-radius:8px} h1,h2{color:var(--cafe-oscuro,#3b2a1d)} h2{margin-top:24px} p{line-height:1.7}`]
})
export class Terminos {}
