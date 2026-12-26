/* JASM / NOVACORE - registro-seguridad.js
   Registro seguro del prestamista (dueño de cuenta):
   - Datos obligatorios estipulados por seguridad del sistema
   - Aceptación de Términos y Aviso de Privacidad con fecha/hora
   - Verificación de WhatsApp/correo (código, se conecta a tu proveedor)
   - Referencia única de pago por cuenta (depósito/transferencia)
   - Regla: nombre de quien transfiere debe coincidir con el registro
   No pide INE ni datos bancarios: dato que no tienes, no se filtra.
*/
(function(){
  const $ = s => document.querySelector(s);

  const TERMINOS = `JASM es únicamente una herramienta tecnológica de administración. No es parte de la operación crediticia del usuario, no otorga créditos, no cobra y no responde por actos, daños o perjuicios ocasionados por el usuario o terceros. El usuario es el único responsable de la legalidad de su actividad, de las tasas que aplica y del trato a sus clientes. Queda prohibido usar el sistema para amenazas, extorsión, acoso o cobranza ilegal. El incumplimiento faculta a JASM a suspender la cuenta sin reembolso.`;

  const PRIVACIDAD = `Los datos solicitados se utilizan únicamente para crear y proteger tu cuenta, verificar tu identidad, prevenir fraude y uso indebido del sistema, y brindarte soporte. No se venden ni se comparten con terceros para fines comerciales. Puedes solicitar acceso, corrección o eliminación de tus datos en cualquier momento.`;

  function referenciaPago(idCuenta){
    return 'JASM-' + String(idCuenta).padStart(4,'0');
  }

  function validarRegistro(d){
    const errores = [];
    if(!d.nombre || d.nombre.trim().split(/\s+/).length < 2) errores.push('Nombre completo obligatorio');
    if(!d.negocio) errores.push('Nombre del negocio obligatorio');
    if(!d.ciudad || !d.pais) errores.push('Ciudad y país obligatorios');
    if(!/^\+?\d{10,15}$/.test((d.whatsapp||'').replace(/[\s-]/g,''))) errores.push('WhatsApp válido obligatorio');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo||'')) errores.push('Correo válido obligatorio');
    if(!d.aceptaTerminos) errores.push('Debes aceptar los Términos de Uso');
    if(!d.aceptaPrivacidad) errores.push('Debes aceptar el Aviso de Privacidad');
    return errores;
  }

  // Registro de aceptación: quién, cuándo y qué versión aceptó (tu respaldo legal)
  function registrarAceptacion(d){
    return {
      nombre: d.nombre.trim(), negocio: d.negocio.trim(),
      ciudad: d.ciudad.trim(), pais: d.pais, moneda: d.moneda || 'MXN',
      whatsapp: d.whatsapp, correo: d.correo.toLowerCase(),
      aceptoTerminos: true, aceptoPrivacidad: true,
      fechaAceptacion: new Date().toISOString(),
      versionTerminos: '1.0', versionPrivacidad: '1.0',
      whatsappVerificado: false, correoVerificado: false,
      estadoCuenta: 'pendiente_verificacion' // -> activa tras verificar y pagar
    };
  }

  // Al confirmar pago: si fue transferencia, el nombre debe coincidir.
  // Si fue depósito en efectivo, no hay nombre: vale la referencia única.
  function confirmarPago(cuenta, pago){
    // pago: {metodo:'transferencia'|'deposito', referencia, nombreOrdenante}
    if(pago.referencia !== referenciaPago(cuenta.id)) return {ok:false, motivo:'Referencia no coincide'};
    if(pago.metodo === 'transferencia'){
      const norm = s => (s||'').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      const coincide = norm(pago.nombreOrdenante).includes(norm(cuenta.nombre).split(' ')[0]);
      if(!coincide) return {ok:false, motivo:'Pagó otra persona: pedir explicación y registrarla', requiereRevision:true};
    }
    return {ok:true, metodo:pago.metodo, fecha:new Date().toISOString()};
  }

  window.JASMRegistro = { TERMINOS, PRIVACIDAD, referenciaPago, validarRegistro, registrarAceptacion, confirmarPago };
})();
