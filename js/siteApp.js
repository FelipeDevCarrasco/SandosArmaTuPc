// Public WebUtil.js

var jsonDataObjecto = null;

(function ($) {
  "use strict";

  initJSBind();
  initEyePassword();

  bindObject(getObjectoJSON());

})(jQuery);

function sphinxLog(data) {
  if (data instanceof jQuery) {
    console.log(data.prop('outerHTML'));
  } else {
    console.log(data);
  }
}

function getPageAction() {
  let obj = getObjectoJSON();
  if (typeof obj.ACTION == "string") {
    return obj.ACTION;
  }
  return null;
}

function getPageUrl() {
  let obj = getObjectoJSON();
  if (typeof obj.URL == "string") {
    return obj.URL;
  }
  return null;
}

function getObjectoJSON() {
  if (jsonDataObjecto != null) {
    return jsonDataObjecto;
  }
  let $json = $("#ObjectoJSON").val();
  if (typeof $json != "undefined") {
    $json = JSON.parse($json);
  } else {
    $json = {};
  }
  jsonDataObjecto = $json;
  return $json;
}

function getObjectValor($obj, prop) {
  let item = null;
  let valor = "";

  if (typeof prop == "undefined" || prop == null || prop == "") {
    return valor;
  }

  if (prop.indexOf(".") != -1) {
    item = prop.substring(0, prop.indexOf("."));
    prop = prop.substring(prop.indexOf(".") + 1);
    if (typeof $obj[item] != "undefined") {
      item = $obj[item];
    } else {
      item = null;
    }
  } else {
    item = $obj;
  }

  if (item != null && typeof item[prop] != "undefined") {
    valor = item[prop];
  }
  return valor;
}

function bindObject($obj) {
  if ($obj == null || typeof $obj == "undefined") {
    return;
  }

  $("[inplace-to]").each(function () {
    let obj = $(this);
    obj.replaceWith(getObjectValor($obj, obj.attr("inplace-to")));
  });
}

function initJSBind() {
  $("[js-web-inplace]").each(function () {
    let obj = $(this);
    obj.replaceWith(obj.attr("js-web-inplace"));
  });
}

function initEyePassword() {
  let use = false;
  if (typeof sphinxUseEye == "function") {
    use = sphinxUseEye();
  }
  if (!use) {
    return;
  }
  $(":input[type=password]").each(function () {
    let obj = $(this);

    let eye = $("<i/>")
      .addClass("fas fa-eye-slash")
      .attr("aria-hidden", "true")
      .css({ "margin-left": "-30px", "cursor": "pointer" })
      .click(function () {
        obj.attr("type", obj.attr("type") == "password" ? "text" : "password");
        eye.toggleClass('fa-eye-slash fa-eye');
      });

    obj.after(eye);
  });
}

function fmtNumber(number) {
  if (number == null) return "";
  let nf = new Intl.NumberFormat('es-CL');
  return "$" + nf.format(number);;
}

function jumpAnchor(anchor) {
  let top = document.getElementById(anchor);
  if (top == null) return;
  window.scrollTo(0, top.offsetTop);
}

function pushHistoria(data) {
  let url = location.pathname;
  let param = "?";
  Object.keys(data).forEach(function (key) {
    if (key == "tipo" || key == "idFamilia") { key = null; }
    if ((key == 'page' && data[key] == "1")) { key = null; }
    if (key != null) {
      if (param != "?") {
        param += "&";
      }
      if (!Array.isArray(data[key])) {
        param += key + "=" + data[key];
      } else {
        param += key + "=" + JSON.stringify(data[key]);
      }
    }
  });
  if (param != "?") {
    url += param;
  }
  history.pushState(null, "Pagina", url);
}
// Public WebArmaTuPc.js

const WebArmaTuPc = {
  plataforma: null,
  idSucursal: null,
  producto: [],
  ok: false,
  errores: null
};

WebArmaTuPc.validar = function (callBack) {
  let param = {};
  param.plataforma = WebArmaTuPc.plataforma;
  param.idSucursal = WebArmaTuPc.idSucursal;
  param.producto = WebArmaTuPc.producto;
  WebAxios.sendPOST('/servicio/armatupc', param, null).then(resp => {
    if (resp.isOK()) {
      let data = resp.data.resultado;
      WebArmaTuPc.ok = data.ok;
      WebArmaTuPc.errores = data.errores;
      if (typeof callBack === 'function') {
        callBack(true, data);
      } else {
        console.log("OK");
      }
    } else {
      WebArmaTuPc.ok = false;
      let data = resp.data.resultado;
      if (typeof callBack === 'function') {
        callBack(false, data);
      } else {
        console.log("ERROR");
      }
    }
  });
};

WebArmaTuPc.addToCarro = function (callBack) {
  let param = {};
  if (!WebArmaTuPc.ok) {
    console.log("Hay problema en el armado, no se debe agregar al carro");
  }
  param.accion =  'armatupc';
  param.plataforma = WebArmaTuPc.plataforma;
  param.idSucursal = WebArmaTuPc.idSucursal;
  param.producto = WebArmaTuPc.producto;
  WebAxios.sendPOST('/servicio/carro', param, null).then(resp => {
    if (resp.isOK()) {
      WebCarro.dibuja(resp);
      if (typeof callBack === 'function') {
        callBack(true, "OK");
      } else {
        console.log("OK");
      }
    } else {
      if (typeof callBack === 'function') {
        callBack(false, resp.data.mensaje);
      } else {
        console.log(resp.data.mensaje);
      }
    }
  });
};
// Public WebAxios.js

const WebAxios = {
  // Configuración de base URL para consumir endpoints
  // Para usar producción desde local, cambia a: 'https://sandos.cl'
  // Para usar local, deja como '' o undefined
  // También puedes usar: window.location.origin para usar el dominio actual
  baseURL: (function() {
    // Si estás en localhost o file://, puedes forzar producción aquí
    const isLocal = window.location.hostname === 'localhost' || 
                    window.location.hostname === '127.0.0.1' || 
                    window.location.protocol === 'file:';
    
    // Si estás en localhost, usar proxy local para evitar CORS
    if (isLocal) {
      // Usar proxy local (recomendado para desarrollo)
      return 'http://localhost:3000';
      
      // Si no usas proxy, descomenta esta línea:
      // return 'https://sandos.cl';
    }
    
    // Por defecto, usa el dominio actual (relativo)
    return '';
  })()
};
WebAxios.getTemplate = function (resp) {

  resp = resp || {};
  resp.data = resp.data || {};

  let template = "MensajeError";
  if (resp.data.codigo == 0 && WebRender.existsTemplate("MensajeExito")) {
    template = "MensajeExito";
  }

  return template;

}

WebAxios.dibujaMensaje = function (resp) {
  WebAxios.error(resp);
}

WebAxios.error = function (resp) {
  if (typeof resp == "undefined" || typeof resp.divError == "undefined") {
    return false;
  }
  resp.data = resp.data || {};

  if (typeof resp.data.mensaje == "undefined") {
    resp.data.mensaje = "Sin respuesta del Servidor";
  }

  if (typeof resp.data.codigo == "undefined") {
    resp.data.codigo = -1;
  }

  let mensaje = resp.data.mensaje;

  let template = WebAxios.getTemplate(resp);
  if (resp.data.codigo == 0) {
    mensaje = "";
  }

  if (mensaje != "") {
    console.log("Error en llamada: " + mensaje);
    if ($(resp.divError).length > 0) {
      let tp = WebRender.template(template);
      if (tp != null) {
        let data = {};
        data.error = mensaje;
        mensaje = WebRender.dibuja($(tp), data);
      }
    }
  }

  $(resp.divError).html(mensaje);

  return false;
}


WebAxios.sendPOST = function (url, data, divError, silent) {
  return WebAxios.get(silent, divError).post(url, data);
};

WebAxios.sendGET = function (url, data, divError, silent) {
  return WebAxios.get(silent, divError).get(url, { params: data });
};

WebAxios.sendPUT = function (url, data, divError, silent) {
  return WebAxios.get(silent, divError).put(url, data);
};

WebAxios.sendPATCH = function (url, data, divError, silent) {
  return WebAxios.get(silent, divError).patch(url, data);
};

WebAxios.sendDELETE = function (url, data, divError, silent) {
  return WebAxios.get(silent, divError).delete(url, { data: data });
};

WebAxios.sendUPLOAD = function (url, formData, divError, silent) {
  return WebAxios.get(silent, divError).post(url, formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
};

WebAxios.show = function (loader) {
  if (typeof loader == "object") {
    loader.show();
  } else {
    $(loader).show();
  }
}

WebAxios.hide = function (loader) {
  if (typeof loader == "object") {
    loader.hide();
  } else {
    $(loader).hide();
  }
}

WebAxios.get = function (silent, divError) {
  let loader = "#loader";
  if (typeof sphinxLoader == "function") {
    loader = sphinxLoader();
  }
  if (typeof silent == "undefined") {
    silent = false;
  }
  WebRender.error(divError, "");

  // Configurar axios con baseURL si está definida
  const axiosConfig = {};
  if (WebAxios.baseURL) {
    axiosConfig.baseURL = WebAxios.baseURL;
  }
  
  let instance = axios.create(axiosConfig);

  instance.interceptors.request.use(function (config) {
    if (!silent) {
      WebAxios.show(loader);
    }
    return config;
  }, function (error) {
    console.log(error);
    if (!silent) {
      WebAxios.hide(loader);
    }
    WebRender.error(divError, "Error");
    return Promise.reject(error);
  });

  instance.interceptors.response.use(function (response) {
    if (!silent) {
      WebAxios.hide(loader);
    }
    response.divError = divError;
    response.isOK = function () {
      return this.data.codigo == 0;
    }
    WebAxios.error(response);
    return response;
  }, function (error) {
    console.log(error);
    if (!silent) {
      WebAxios.hide(loader);
    }
    WebRender.error(divError, "Error en la llamada al Servidor");
    return Promise.reject(error);
  });

  return instance;
};
// Public WebCarro.js


const WebCarro = {
  accion: null,
  idSucursal: null,
  idFormaentrega: null,
  idFormapago: null,
  idTransporte: null,
  tipo: null,
  rut: null,
  nombre: null,
  giro: null,
  fono: null,
  email: null,
  notas: null,
  facturacion: { direccion: null, numero: null, adicional: null, idRegion: null, idComuna: null },
  address: false,
  despacho: { direccion: null, numero: null, adicional: null, idRegion: null, idComuna: null },
  acount: false,
  password: null,
};

WebCarro.error = function (data) {
  alert(data.mensaje);
  return data.mensaje;
}

WebCarro.dibuja = function (resp) {
  if (resp.data.codigo != 0) {
    WebCarro.error(resp.data);
    return;
  }

  let data = resp.data.resultado;

  WebCarroMini.dibuja(data);
  WebCarroNormal.dibuja(data);
  WebCarroCheckOut.dibuja(data);
};

WebCarro.getApi = function (item) {
  let api = "";
  if (item.api == 1) {
    api = '<i class="fa-regular fa-hourglass-half fa-flip"></i>';
  }
  return api;
};

WebCarro.getApiNota = function () {
  let p = {};
  p.nombre = "<b>Producto con entrega diferida</b>";
  p.api = 1;
  return "Nota: " + WebCarro.getApi(p) + p.nombre;
};

WebCarro.clear = function (callBack) {
  console.log("Clean Carro");
  WebAxios.sendDELETE('/servicio/carro/todo').then(resp => {
    WebCarro.dibuja(resp);
    if (typeof callBack === 'function') {
      callBack(resp);
    }
  });
};

WebCarro.delProducto = function ($idProducto) {
  $idProducto = parseInt($idProducto);
  if (isNaN($idProducto)) {
    return;
  }
  console.log("Borrando Carro " + $idProducto);

  WebAxios.sendDELETE('/servicio/carro', { id_producto: $idProducto }).then(resp => {
    WebCarro.dibuja(resp);
  });
};

WebCarro.addProducto = function ($idProducto, $cantidad) {
  $idProducto = parseInt($idProducto);
  if (isNaN($idProducto)) {
    return;
  }
  console.log("Agregando Carro [" + $idProducto + "]");

  if (typeof $cantidad == "undefined") {
    $cantidad = 1;
  }
  WebAxios.sendPOST('/servicio/carro', {
    accion: 'agrega',
    id_producto: $idProducto,
    cantidad: $cantidad
  }, null, true).then(resp => {
    WebCarro.dibuja(resp);
    sphinxActionAgregaCarro($idProducto, $cantidad);
  });
};


// Public WebCarroCheckout.js

const WebCarroCheckOut = {
};

// Carro CHECKOUT
WebCarroCheckOut.dibuja = function (data) {
  let param = sphinxCarroVariables().carro.checkout;
  WebCarroCheckOut.error = null;
  if (!$(param.id).length) {
    return;
  }
  let items = $(param.items);
  let api = false;
  items.html("");
  for (let p of data.productos) {
    items.append(WebCarroCheckOut.addItem(p));
    if (p.api == 1) api = true;
  }
  let totales = $(param.totals);
  totales.html("");
  if (data.recargo != 0) {
    totales.append(WebCarroCheckOut.addTotal("Recargo", data.recargo));
  }
  if (data.despacho != 0) {
    totales.append(WebCarroCheckOut.addTotal("Despacho", data.despacho));
  }
  totales.append(WebCarroCheckOut.addTotal("Total", data.total));

  if (api) {
    totales.append(WebCarroCheckOut.addTotal(WebCarro.getApiNota(), null));
  }
  if (data.stock != null) {
    totales.append(WebCarroCheckOut.addTotal(data.stock, null));
    WebCarroCheckOut.error = data.stock;
  }

  WebCarroCheckOut.dibujaDespacho(data);
};

WebCarroCheckOut.addTotal = function (label, total) {

  let tp = WebRender.template("CartCheckoutlTotal");
  if (tp == null) {
    return null;
  }

  let item = {};
  item.label = label;
  item.conTotal = total != null;
  item.total = fmtNumber(total);

  return WebRender.dibuja($(tp), item);
};

WebCarroCheckOut.addItem = function (item) {
  let tp = WebRender.template("CartCheckoutItem");
  if (tp == null) {
    return null;
  }
  item.nombreCompleto = WebCarro.getApi(item) + item.nombre;
  item.precioFmt = fmtNumber(item.precio);
  item.totalFmt = fmtNumber(item.total);
  item.item = item.nombreCompleto + " x " + item.cantidad;

  return WebRender.dibuja($(tp), item);
};

WebCarroCheckOut.save = function (obj) {
  if (typeof obj == "undefined") {
    obj = null;
  }

  let param = sphinxCarroVariables().carro.courier;

  if (obj != null && (obj.name == "facturacion.idComuna" || obj.name == "despacho.idComuna")) {
    if (!($("#formulario-checkout select[name='despacho.idComuna']").is(":visible") && obj.name == "facturacion.idComuna")) {
      WebCarroTarifa.dibuja($(obj).val(), param.id);
    }
  }

  let silent = obj == null || (obj.form != null && "formulario-checkout-pago" != obj.form.id && obj.id != 'idFormaentrega');

  WebAxios.sendPOST('/servicio/carro', WebCarroCheckOut.check("save"), null, silent).then(resp => {
    if (!resp.isOK()) {
      WebCarro.error(resp.data);
      return;
    }

    let data = resp.data.resultado;
    $("#rut").val(data.cliente.rutFull);

    WebCarro.dibuja(resp);
  });
};

WebCarroCheckOut.check = function (accion) {
  let datos = {};
  datos.accion = accion;
  datos.error = false;
  $("#formulario-checkout :input, #formulario-checkout-pago :input").each(function () {
    let obj = $(this);
    if (typeof obj.attr("name") == "undefined") return;
    let valor = obj.val();
    if (obj.prop("type") == "radio") {
      if (!obj.is(":checked")) { return; }
    } else if (obj.prop("type") == "checkbox") {
      valor = obj.is(":checked") ? true : false;
    } else {
      if (accion == "checkout" && !WebForm.check(obj)) {
        datos.error = true;
      }
    }
    datos[obj.attr("name")] = valor;
  });
  if (WebCarroCheckOut.error != null) {
      datos.error = true;
  }
  return datos;
};

WebCarroCheckOut.dibujaDespacho = function (data) {
  let param = sphinxCarroVariables().carro.courier;

  let esBoleta = $("#formulario-checkout select[name='tipo']").val() == "BOLETA";

  WebCarroCheckOut.showCOInput("idSucursal", !data.esDespacho);
  if (data.esDespacho) {
    $(param.panel).show();
  } else {
    $(param.panel).hide();
  }

  let showDireccion = !esBoleta || data.esDespacho;
  WebCarroCheckOut.showCOInput("facturacion.direccion", showDireccion);
  WebCarroCheckOut.showCOInput("facturacion.numero", showDireccion);
  WebCarroCheckOut.showCOInput("facturacion.adicional", showDireccion);
  WebCarroCheckOut.showCOInput("facturacion.idRegion", showDireccion);
  WebCarroCheckOut.showCOInput("facturacion.idComuna", showDireccion);
  WebCarroCheckOut.showCOInput("facturacion.ciudad", showDireccion);
  if (data.esDespacho) {
    if (data.usaOtraDireccion) {
      WebCarroCheckOut.toggleOD(true);
      WebCarroTarifa.dibuja($("select[name='despacho.idComuna']").val(), param.items, data.idTransporte);
    } else {
      WebCarroCheckOut.toggleOD(false);
      WebCarroTarifa.dibuja($("select[name='facturacion.idComuna']").val(), param.items, data.idTransporte);
    }
  } else {
    WebCarroCheckOut.toggleOD(false);
  }
  if (data.creaCuenta) {
    $('#collapseCuenta').addClass("show");
    $('#collapseCuenta').collapse('show');
  }
};

WebCarroCheckOut.toggleOD = function ($show) {
  $("[name^='despacho.']").each(function () {
    let obj = $(this);
    WebInputs.toggle(obj, $show);
    WebInputs.toggle(obj.parent(), $show);
    //if (visible) obj.show(); else obj.hide();
  });
};

WebCarroCheckOut.showCOInput = function ($name, $show) {

  WebInputs.toggle($("#formulario-checkout label[for='" + $name + "']"), $show);
  WebInputs.toggle($("#formulario-checkout :input[name='" + $name + "']"), $show);
  WebInputs.toggle($("#formulario-checkout :input[name='" + $name + "']").closest("div"), $show);
  
};

// Public WebCarroMini.js

const WebCarroMini = {
};

WebCarroMini.dibuja = function (data) {
  let param = sphinxCarroVariables().carro.mini;

  $(param.count).html(data.count);
  if (typeof param.countPrice != "undefined") {
    $(param.countPrice).html(fmtNumber(data.total));
  }

  let items = $(param.items);
  let totales = $(param.totals);
  let api = false;
  items.html("");
  for (let p of data.productos) {
    items.append(WebCarroMini.addItem(p));
    if (p.api == 1) api = true;
  }

  totales.html("");
  if (data.recargo != 0) {
    totales.append(WebCarroMini.addTotal("Recargo:", data.recargo));
  }
  if (data.despacho != 0) {
    totales.append(WebCarroMini.addTotal("Despacho:", data.despacho));
  }
  totales.append(WebCarroMini.addTotal("Total:", data.total));
  if (api) {
    totales.append(WebCarroMini.addTotal(WebCarro.getApiNota(), null));
  }

  if (param.total != null) {
    totales.append(param.total);
  }

};

WebCarroMini.addTotal = function (label, total) {
  let tp = WebRender.template("CartMiniTotal");
  if (tp == null) {
    return null;
  }

  let item = {};
  item.label = label;
  item.conTotal = total != null;
  item.total = fmtNumber(total);

  return WebRender.dibuja($(tp), item);
};

WebCarroMini.addItem = function (item) {
  let tp = WebRender.template("CartMiniItem");
  if (tp == null) {
    return null;
  }

  item.nombreCompleto = WebCarro.getApi(item) + item.nombre;
  item.precioFmt = fmtNumber(item.precio);
  item.totalFmt = fmtNumber(item.total);

  item.remove = function () {
    WebCarro.delProducto(item.id_producto);
  };

  return WebRender.dibuja($(tp), item);
};


// Public WebCarroNormal.js

const WebCarroNormal = {
};

// Carro Normal
WebCarroNormal.dibuja = function (data) {
  let param = sphinxCarroVariables().carro.normal;
  if (typeof param.totals == "undefined") {
    param.totals = ".carro_total";
  }
  if (typeof param.notas == "undefined") {
    param.notas = ".carro_notas";
  }
  if (typeof param.error == "undefined") {
    param.error = ".shopping_cart_area .form-messege";
  }

  let carro = $(param.id);
  if (carro.length == 0) {
    return;
  }
  let items = $(param.items);
  let api = false;
  items.html("");
  for (let p of data.productos) {
    items.append(WebCarroNormal.addItem(p));
    if (p.api == 1) {
      api = true;
    }
  }
  if (api) {
    let notas = $(param.notas);
    notas.html("");
    notas.append(WebCarroNormal.addTotal(WebCarro.getApiNota(), null));
  }

  let totales = $(param.totals);
  totales.html("");
  if (data.recargo != 0) {
    totales.append(WebCarroNormal.addTotal("Recargo:", data.recargo));
  }
  if (data.despacho != 0) {
    totales.append(WebCarroNormal.addTotal("Despacho:", data.despacho));
  }
  totales.append(WebCarroNormal.addTotal("Total:", data.total));

  WebRender.error(param.error, data.stock == null ? "" : data.stock);
};

WebCarroNormal.addTotal = function (label, total) {
  let tp = WebRender.template("CarroNormalTotal");
  if (tp == null) {
    return null;
  }

  let item = {};
  item.label = label;
  item.conTotal = total != null;
  item.total = fmtNumber(total);

  return WebRender.dibuja($(tp), item);
};

WebCarroNormal.addItem = function (item) {
  let tp = WebRender.template("CarroNormalItem");
  if (tp == null) {
    return null;
  }

  item.nombreCompleto = WebCarro.getApi(item) + item.nombre;
  item.precioFmt = fmtNumber(item.precio);
  item.totalFmt = fmtNumber(item.total);

  item.incrementa = function () {
    item.cantidad++;
    WebAxios.sendPUT('/servicio/carro', {
      id_producto: item.id_producto,
      cantidad: item.cantidad
    }).then(resp => {
      WebCarro.dibuja(resp);
    });
  }

  item.decrementa = function () {
    if (item.cantidad > 0) {
      item.cantidad--;
      WebAxios.sendPUT('/servicio/carro', {
        id_producto: item.id_producto,
        cantidad: item.cantidad
      }).then(resp => {
        WebCarro.dibuja(resp);
      });
    }
  }

  item.remove = function () {
    WebCarro.delProducto(item.id_producto);
  };

  item.change = function () {
    WebAxios.sendPUT('/servicio/carro', {
      id_producto: item.id_producto,
      cantidad: $(this).val()
    }).then(resp => {
      WebCarro.dibuja(resp);
    });
  };

  return WebRender.dibuja($(tp), item);
};

// Public WebCarroTarifa.js

const WebCarroTarifa = {
};

WebCarroTarifa.dibuja = function(idComuna, divData, defValue) {

  if (idComuna == null || idComuna == "") {
    return;
  }
  if (typeof defValue == "undefined") {
    defValue = null;
  }
  let obj = $(divData);
  if (!obj.is(":visible") || obj.attr("value") == idComuna) {
    return;
  }
  obj.attr("value", null);
  obj.html("Obteniendo valores de Despacho");

  let data = {};
  data.idComuna = idComuna;
  WebAxios.sendGET('/servicio/courier', data, divData).then(resp => {
    if (!resp.isOK()) {
      obj.html("Error : " + WebCarro.error(resp.data));
      return;
    }
    obj.attr("value", idComuna);
    let data = resp.data.resultado;
    obj.html("");
    let found = false;
    let first = null;
    for (let t of data) {
      if (t.idTransporte == null) continue;
      if (first == null) {
        first = t;
      }
      t.checked = defValue == t.idTransporte;
      if (t.checked) { found = true; }
      obj.append(WebCarroTarifa.addItem(t));
    }
    if (!found) {
      if (first != null) {
        $("#idTransporte" + first.idTransporte).attr('checked', true);
      }
      WebCarroCheckOut.save(null);
    }

  });
}

WebCarroTarifa.addItem = function(transporte) {
  let tp = WebRender.template("CartCourierItem");
  if (tp == null) {
    return null;
  }

  transporte.change = function () { WebCarroCheckOut.save(this); };
  transporte.precioFmt = fmtNumber(transporte.precio);

  return WebRender.dibuja($(tp), transporte);
}



// Public WebComuna.js

const WebComuna = {
};

WebComuna.dibuja = function (divError, callBack) {

  if ($("select[name='facturacion.idRegion']").length == 0 || $("select[name='despacho.idRegion']") == 0) {
    if (typeof callBack === 'function') {
      callBack();
    }
    return;
  }

  WebAxios.sendGET('/servicio/comuna', null, true, divError).then(resp => {
    if (resp.isOK()) {
      let res = resp.data.resultado;

      WebComuna.execComuna(res, $("select[name='facturacion.idRegion']"), $("select[name='facturacion.idComuna']"));
      WebComuna.execComuna(res, $("select[name='despacho.idRegion']"), $("select[name='despacho.idComuna']"));

      if (typeof callBack === 'function') {
        callBack();
      }

    }
  });
};

WebComuna.execComuna = function (data, cbxRegion, cbxComuna) {

  cbxRegion.html("");
  cbxComuna.html("");
  let defComuna = cbxComuna.attr("value");
  let defRegion = "";
  if (typeof defComuna == "undefined" || defComuna == "") {
    defComuna = "";
  }

  for (let p of data.comuna) {
    if (p.id_comuna == defComuna) {
      defRegion = p.id_region;
      break;
    }
  }

  let opc = $("<option/>").attr("value", "").append("<-- Seleccione Region -->");
  cbxRegion.append(opc);
  for (let p of data.region) {
    opc = $("<option/>").attr("value", p.id_region).append(p.region);
    if (p.id_region == defRegion) {
      opc.attr("selected", "selected");
    }
    cbxRegion.append(opc);
  }

  opc = $("<option/>").attr("value", "").append("<-- Seleccione Comuna -->");
  cbxComuna.append(opc);
  for (let p of data.comuna) {
    if (p.id_region == defRegion) {
      opc = $("<option/>").attr("value", p.id_comuna).append(p.comuna);
      if (p.id_comuna == defComuna) {
        opc.attr("selected", "selected");
      }
      cbxComuna.append(opc);
    }
  }

  WebInputs.mkCombo(cbxRegion);
  WebInputs.mkCombo(cbxComuna);

  cbxRegion.change(function () {
    let opcRegion = $(this).val();
    cbxComuna.html("");
    let opc = $("<option/>").attr("value", "").append("<-- Seleccione Comuna -->");
    cbxComuna.append(opc);
    for (let p of data.comuna) {
      if (p.id_region == opcRegion) {
        let opc = $("<option/>").attr("value", p.id_comuna).append(p.comuna);
        cbxComuna.append(opc);
      }
    }
    WebInputs.mkCombo(cbxComuna);
  });

};

// Public WebFormulario.js

const WebForm = {
};

WebForm.execute = function (formulario, callBack) {
  let data = {};
  let error = false;

  $(formulario + " :input").each(function () {
    let obj = $(this);
    let n = WebForm.getName(obj);

    if (n == null || n == "") return;
    if (n.endsWith("[]")) n = n.substring(0, n.length - 2);

    if (obj.prop("type") == "checkbox") {
      if (obj.is(":checked")) {
        if (typeof data[n] == "undefined") {
          data[n] = [];
        }
        data[n].push(obj.val());
      }
    } else {
      if (!WebForm.check(obj)) {
        error = true;
      }
      if (n.indexOf(".") == -1) {
        if (obj.val() != '' || obj.prop("type") == 'hidden') {
          data[n] = obj.val();
        }
      } else {
        let o = n.substring(0, n.indexOf("."));
        let p = n.substring(n.indexOf(".") + 1);
        if (typeof data[o] == "undefined") {
          data[o] = {};
        }
        if (obj.val() != '' || obj.prop("type") == 'hidden') {
          data[o][p] = obj.val();
        }
      }
    }
  });

  if (error) {
    WebRender.error(formulario + " .form-messege", "Formulario con problemas");
    return;
  }

  if (typeof data["g-recaptcha-response"] != "undefined" && typeof SphinxGoogleRecaptcha != "undefined" && SphinxGoogleRecaptcha != "") {
    WebRender.error(formulario + " .form-messege", "Obteniendo Captcha");
    if (typeof grecaptcha == "undefined") {
      WebRender.error(formulario + " .form-messege", "Faltan Componente ReCaptcha");
      return;
    }
    grecaptcha.ready(function () {
      grecaptcha.execute(SphinxGoogleRecaptcha, { action: 'homepage' }).then(function (token) {
        data["g-recaptcha-response"] = token;
        $(formulario + " input[name='g-recaptcha-response']").val(token);
        WebRender.error(formulario + " .form-messege", "Enviando ...");
        callBack(data);
      })
    });
    return;
  }

  WebRender.error(formulario + " .form-messege", "Enviando ...");
  callBack(data);
};

WebForm.getName = function (obj) {
  let n = obj.prop("name");
  if (n == null || typeof n == "undefined") {
    n = obj.prop("id");
  }
  if (typeof obj.attr("bindName") != "undefined") {
    n = obj.attr("bindName");
  }
  return n;
};

WebForm.check = function (obj) {
  if (obj.attr("placeholder") != null && obj.is(":visible")) {
    if (obj.attr("placeholder").endsWith("*")) {
      if (obj.val() == "") {
        console.log("Falta " + obj.attr("name"));
        WebForm.toggleLabel(obj, true, "Falta");
        return false;
      } else {
        WebForm.toggleLabel(obj, false, "Falta");
      }
    }
  }
  if (obj.attr("name") == "rut" && obj.val() != "") {
    if (!WebRut.isValid(obj.val())) {
      console.log("Rut Invalido " + obj.attr("name"));
      WebForm.toggleLabel(obj, true, "Inválido");
      return false;
    } else {
      obj.val(WebRut.getRutClean(obj.val()));
      WebForm.toggleLabel(obj, false, "Inválido");
    }
  }
  return true;
};

WebForm.toggleLabel = function (obj, onoff, hint) {
  let name = obj.attr("id");
  if (typeof name == "undefined" || name == "") {
    name = obj.attr("name");
  }
  if (onoff) {
    console.log("> " + name + " - " + hint);
  }
  let label = $('label[for="' + name + '"]');
  if (label.length == 0) {
    console.log("No encontre Label para " + name + " -> " + hint + " " + (onoff ? "Activar" : "Desactivar"));
  } else {
    WebForm.toogle(label, onoff, hint);
  }
}

WebForm.toogle = function (obj, onoff, hint) {
  if (obj == null || obj.length == 0) {
    console.log(hint);
    return;
  }
  if (onoff) {
    if (!obj.html().endsWith(" - " + hint)) {
      obj.html(obj.html() + " - " + hint);
    }
    obj.addClass("faltaInput");
  } else {
    if (obj.html().endsWith(" - " + hint)) {
      obj.html(obj.html().substring(0, obj.html().length - (" - " + hint).length));
    }
    obj.removeClass("faltaInput");
  }
};

// Public WebInputs.js

const WebInputs = {

};

WebInputs.objecto = function () {
  if (typeof sphinxComboSelect != "undefined") {
    return sphinxComboSelect();
  }

  let param = {};
  param.mkCombo = function ($cbx) {
  };
  param.show = function ($cbx) {
    if (typeof $cbx == "object") {
      $cbx.show();
    }
  };
  param.hide = function ($cbx) {
    if (typeof $cbx == "object") {
      $cbx.hide();
    }
  };
  return param;
}

WebInputs.mkCombo = function ($cbx) {
  WebInputs.objecto().mkCombo($cbx);
}

WebInputs.toggle = function ($cbx, $show) {
  if ($show) {
    WebInputs.objecto().show($cbx);
  } else {
    WebInputs.objecto().hide($cbx);
  }
}

WebInputs.show = function ($cbx) {
  WebInputs.objecto().show($cbx);
}

WebInputs.hide = function ($cbx) {
  WebInputs.objecto().hide($cbx);
}

// Public WebMiCuenta.js

const WebMiCuenta = {
};

WebMiCuenta.ordenes = function (page) {
  let param = sphinxMiCuenta();
  let tp = WebRender.template("MiCuentaPedido");
  if (tp == null) {
    return;
  }
  if (typeof page == "undefined") {
    page = 1;
  }

  let ordenes = $(param.orden);
  ordenes.html("");

  WebAxios.sendPOST('/servicio/documento', { page: page }, param.ordenMensaje).then(resp => {
    if (!resp.isOK()) {
      return;
    }
    let data = resp.data.resultado;

    $(param.ordenPaginacion).html(WebMiCuenta.dibujaPaginacion(data));
    
    for (let doc of data.retorno) {
      doc.showPedido = doc.idWeb != null;
      doc.urlPedido = "/pedido/" + doc.idWeb;

      doc.showPDF = doc.estado != "Pendiente";
      doc.urlPDF = "/servicio/documento/" + doc.idDoc;

      doc.showSeguimiento = doc.urlSeguimiento != null;

      doc.showAnular = doc.estado == "Pendiente";
      doc.anular = function (e) {
        e.preventDefault();
        if (confirm("Esta seguro de Anular ?")) {
          sendDELETE('/servicio/documento', { idDoc: doc.idDoc }, "#account-orders .form-messege").then(resp => {
            if (!resp.isOK()) {
              return;
            }
            WebOrdenes.dibuja();
          });
        }
      };
      
      doc.doc = doc.orden + " / " + doc.documento;
      doc.totalFmt = fmtNumber(doc.total);

    }

    ordenes.html(WebRender.dibuja($(tp), data));

  });

};

WebMiCuenta.dibujaPaginacion = function (param) {

  let tp = WebRender.template("MiCuentaPaginacion");
  if (tp == null) {
    return null;
  }
  let data = {};
  data.paginacion = [];
  let n;

  n = {};
  n.activo = false;
  n.name = "«";
  n.click = function () {
    if (param.paginacion.page - 1 > 0) {
      WebMiCuenta.dibuja(param.paginacion.page - 1);
    }
  }
  data.paginacion.push(n);

  for (let p = 1; p <= param.paginacion.maxPage; p++) {
    n = {};
    n.activo = p == param.paginacion.page;
    n.name = p;
    n.click = function () {
      WebMiCuenta.dibuja(p);
    };
    data.paginacion.push(n);
  }

  n = {};
  n.activo = false;
  n.name = "»";
  n.click = function () {
    if (data.paginacion.page + 1 <= data.paginacion.maxPage) {
      WebMiCuenta.dibuja(data.paginacion.page + 1);
    }
  }
  data.paginacion.push(n);

  return WebRender.dibuja($(tp), data);
}
// Public WebRender.js

const WebRender = {
};

WebRender.error = function (div, mensaje) {
  if (typeof div == "undefined") {
    return;
  }
  if (mensaje != "") {
    let tp = WebRender.template("MensajeError", false);
    if (tp != null) {
      let data = {};
      data.error = mensaje;
      mensaje = WebRender.dibuja($(tp), data);
    }
  }
  if ($(div).length == 0 && mensaje != "") {
    console.log(mensaje);
  }
  $(div).html(mensaje);
}

WebRender.dibuja = function (tp, $data, inicial) {

  let reprocesa = false;

  if (tp == null) {
    return null;
  }
  if (typeof inicial == "undefined") {
    inicial = true;
  }

  // Repeat
  tp.find("*").each(function () {
    let node = this;
    WebRender.repeat(node, $data);
  });

  tp.each(function () {
    let node = this;
    WebRender.repeat(node, $data);
  });

  // Data-Component
  tp.find("*").each(function () {
    let node = this;
    if (WebRender.process(node, $data)) {
      reprocesa = true;
    }
  });

  tp.each(function () {
    let node = this;
    if (WebRender.process(node, $data)) {
      reprocesa = true;
    }
  });

  if (inicial && reprocesa) {
    return WebRender.dibuja(tp, $data, false);
  }

  return tp;
};

WebRender.getValor = function ($attr, $data) {
  if ($data == null) {
    return null;
  }
  let value = $data[$attr];
  if (typeof value == "undefined") {
    if ($attr.indexOf(".") != -1) {
      let v = $attr.substring(0, $attr.indexOf("."));
      let o = $attr.substring($attr.indexOf(".") + 1);
      value = $data[v];
      if (typeof value != "undefined") {
        value = value[o];
        if (typeof value != "undefined") {
          return value;
        }
      }
    }
    console.log("[Valor no definido para " + $attr + "]");
    console.log($data);
    value = "";
  }
  return value;
};

WebRender.repeat = function (node, $data) {
  let $obj = $(node);
  let attrs = node.attributes;
  let value;
  let repetir;
  let ok = false;

  if (typeof attrs == "undefined") {
    return;
  }

  for (let i = attrs.length - 1; i >= 0; i--) {
    let n = attrs[i].name;
    let v = attrs[i].value;

    if (n == "data-component-repeat") {
      ok = true;
      value = WebRender.getValor(v, $data);
      if (!Array.isArray(value)) {
        console.log(n + " - " + v + " no es arreglo");
        console.log(value);
        continue;
      }

      repetir = $obj.clone();
      repetir.removeAttr(n);

      $obj.children().remove();

      for (let rs of value) {
        let n = WebRender.dibuja(repetir.clone(), rs);
        $obj.append(n.children());
      }

      $obj.removeAttr(n);
      break;
    }
  }
  return ok;
};

WebRender.process = function (node, $data) {
  let $obj = $(node);
  let value;
  let neg = false;
  let attrs = node.attributes;
  let reprocesa = false;

  if (typeof attrs == "undefined") {
    return;
  }

  for (let i = attrs.length - 1; i >= 0; i--) {
    let n = attrs[i].name;
    let v = attrs[i].value;

    if (!n.startsWith("data-component-")) {
      continue;
    }

    if (n == "data-component-showif") {
      if (v.startsWith("!")) {
        neg = true;
        v = v.substring(1);
      } else {
        neg = false;
      }
    }

    value = WebRender.getValor(v, $data);

    if (n == "data-component-showif") {
      if (neg) value = !value;
      $obj.removeAttr(n);
      if (!value) {
        $obj.remove();
        //break;
      }
    } else if (n == "data-component-change") {
      if (value != null) {
        $obj.change(value);
      }
    } else if (n == "data-component-click") {
      if (value != null) {
        $obj.click(value);
      }
    } else if (n == "data-component-inplace") {
      if (value == null) {
        value = "";
      }
      $obj.replaceWith(value);
    } else if (n == "data-component-bind") {
      if (value == null) {
        value = "";
      }
      if ($obj.html() != null && $obj.html().indexOf("$data") != -1) {
        if ($obj.html().indexOf("data-component-") != -1) {
          reprocesa = true;
        }
        value = $obj.html().replace("$data", value);
      }
      $obj.html(value);
    } else if (n.startsWith("data-component-attr-")) {
      if (value == null) {
        value = "";
      }
      if ($obj.attr(n.substring(20)) != null && $obj.attr(n.substring(20)).indexOf("$data") != -1) {
        value = $obj.attr(n.substring(20)).replace("$data", value);
      }
      $obj.attr(n.substring(20), value);
    } else {
      console.log("data-component no definido (" + n + "/" + v + " = " + value + " [" + (typeof value) + "]" + ")");
    }

    $obj.removeAttr(n);
  }

  return reprocesa;
};

WebRender.template = function ($pagina, $warning) {
  if (typeof $warning == "undefined") {
    $warning = true;
  }
  let data = getObjectoJSON();
  if (typeof data.TEMPLATE != "undefined") {
    for (let rs of data.TEMPLATE) {
      if (rs.pagina == $pagina) {
        return rs.contenido;
      }
    }
    if ($warning) {
      console.error("No existe template " + $pagina);
    }
  }
  return null;
};


WebRender.existsTemplate = function ($pagina) {
  let data = getObjectoJSON();
  if (typeof data.TEMPLATE != "undefined") {
    for (let rs of data.TEMPLATE) {
      if (rs.pagina == $pagina) {
        return true;
      }
    }
  }
  return false;
};

// Public WebRut.js

const WebRut = {
};

WebRut.cleanRut = function (rut) {
  let r = "";
  rut = "" + rut;
  for (let i = 0; i < rut.length; i++) {
    if ('0123456789kK'.indexOf(rut.charAt(i)) !== -1)
      r = r + rut.charAt(i);
  }
  return r;
};

WebRut.getRutClean = function (rut) {
  if (WebRut.isValid(rut)) {
    rut = WebRut.cleanRut(rut);
    rut = rut.substring(0, rut.length - 1) + "-" + rut.substring(rut.length - 1);
    return rut;
  } else {
    return "";
  }
};

WebRut.getRutDv = function (rut) {
  let r;
  rut = WebRut.cleanRut(rut);
  r = "";
  for (let i = 0; i < rut.length; i++) {
    if (rut.charAt(i) != '-')
      r = r + rut.charAt(i);
  }
  if (r.length == 0)
    return "";
  else
    return r + "-" + WebRut.calculaDv(r);
};

WebRut.isValid = function (rut) {
  rut = WebRut.cleanRut(rut);
  if (rut.length < 2 || rut.length > 9)
    return false;
  else
    return rut.charAt(rut.length - 1).toUpperCase() == WebRut.calculaDv(rut.substring(0, rut.length - 1));
};

WebRut.calculaDv = function (rut) {
  if (rut == null) {
    return null;
  } else {
    let suma = 0;
    rut = "" + rut;
    for (let i = (rut.length - 1); i >= 0; i--) {
      suma += parseInt(rut.charAt(i)) * (((rut.length - i - 1) % 6) + 2);
    }
    switch (11 - suma % 11) {
      case 10:
        return "K";
      case 11:
        return "0";
      default:
        return (11 - suma % 11).toString();
    }
  }
};
// Public WebSphinxFiltro.js

const WebSphinxFiltro = {
};

WebSphinxFiltro.configure = function () {
  let param = sphinxShopFiltro();
  if (typeof param.sort != "undefined") {
    let cbx = $(param.sort);
    cbx.on("change", function (e) {
      e.preventDefault();
      $('#filtroShop input[name="sort"]').val($(this).val());
      $('#filtroShop').submit();
      jumpAnchor('PageListaProducto');
    });
    if ($('#filtroShop input[name="sort"]').length == 0) {
      $('#filtroShop').append($("<input/>").attr("type", "hidden").attr("name", "sort"));
    }
  }

  if (typeof param.count != "undefined") {
    let cbx = $(param.count);
    cbx.on("change", function (e) {
      e.preventDefault();
      $('#filtroShop input[name="count"]').val($(this).val());
      $('#filtroShop').submit();
      jumpAnchor('PageListaProducto');
    });
    if ($('#filtroShop input[name="count"]').length == 0) {
      $('#filtroShop').append($("<input/>").attr("type", "hidden").attr("name", "count"));
    }
  }
}

WebSphinxFiltro.dibuja = function (resp) {

  if (resp.data.codigo != 0) {
    WebCarro.error(resp.data);
    return;
  }

  let param = sphinxShopFiltro();
  let data = resp.data.resultado;

  $(param.titulo).html(data.titulo);
  if (data.productos.count == 0) {
    $(param.divProductos).hide();
  } else {
    $(param.divProductos).show();
  }

  if (typeof param.sort != "undefined") {
    let cbx = $(param.sort);
    cbx.html("");
    for (let opc of data.orden) {
      let n = $("<option/>").attr("value", opc.value).append(opc.name);
      if (opc.selected) {
        n.attr("selected", "selected");
      }
      cbx.append(n);
    }
  }

  if (typeof param.count != "undefined") {
    let cbx = $(param.count);
    cbx.html("");
    for (let opc of data.registros) {
      let n = $("<option/>").attr("value", opc.value).append(opc.name);
      if (opc.selected) {
        n.attr("selected", "selected");
      }
      cbx.append(n);
    }
  }

  for (let t of param.totales) {
    $(t).html("Mostrando " + data.productos.ini + "-" + data.productos.fin + " de " + data.productos.count + " productos");
  }

  $(param.mensaje).html(data.mensaje);
  let seccion;

  seccion = $(param.productos);
  seccion.html("");

  if (typeof param.getCaluga == "function") {
    for (let p of data.items) {
      seccion.append(param.getCaluga(p));
    }
  }

  $(param.paginacion).html(WebSphinxFiltro.dibujaPaginacion(data));

  // Filtros
  let filtroDiv = $(param.filtros);
  if (param.filtros == param.filtrosItem) {
    filtroDiv.html("");
  } else {
    $(param.filtrosItem).remove();
  }
  for (let filtro of data.filtro) {
    filtroDiv.append(WebSphinxFiltro.dibujaFiltro(filtro.titulo, filtro.param, filtro.datos));
  }
  if (data.filtro.length == 0) {
    filtroDiv.hide();
  } else {
    filtroDiv.show();
  }

  if (typeof param.postCaluga == "function") {
    param.postCaluga();
  }

};

WebSphinxFiltro.dibujaPaginacion = function (param) {

  let tp = WebRender.template("ShopFiltroPaginacion");
  if (tp == null) {
    return null;
  }
  for (let p of param.paginacion) {
    p.click = function (e) {
      e.preventDefault();
      if (typeof p.pagina != "undefined") {
        $('#filtroShop input[name="page"]').val(p.pagina);
        $('#filtroShop').submit();
        jumpAnchor('PageListaProducto');
      }
    }
  }
  return WebRender.dibuja($(tp), param);
}

WebSphinxFiltro.dibujaFiltro = function (titulo, nombre, filtro) {
  let tp = WebRender.template("ShopFiltro");
  if (tp == null) {
    return null;
  }
  let param = {};
  param.titulo = titulo;
  param.nombre = nombre;
  param.filtro = filtro;
  for (let p of filtro) {
    p.nombre = nombre;
    p.id = nombre + p.value;
    p.opcion = p.name + " (" + p.cuenta + ")";
    p.change = function (e) {
      e.preventDefault();
      $('#filtroShop input[name="page"]').val(1);
      $("#filtroShop").submit();
      jumpAnchor('PageListaProducto');
    };
    p.click = function (e) {
      e.preventDefault();
      let chk = $("#" + p.id);
      chk.prop("checked", !chk.prop("checked"));
      chk.change();
    };
  }
  return WebRender.dibuja($(tp), param);
};

WebSphinxFiltro.dibujaCaluga = function (producto, template) {
  if (typeof template == "undefined") {
    template = "ProductoCaluga";
  }
  let tp = WebRender.template(template);
  if (tp == null) {
    return null;
  }
  producto.precioFmt = fmtNumber(producto.precio);
  producto.precioNormalFmt = fmtNumber(producto.precio_normal);
  producto.showLabel = producto.label != '';
  producto.agrega = function (e) {
    e.preventDefault();
    WebCarro.addProducto(producto.id_producto, 1);
  };

  return WebRender.dibuja($(tp), producto);
};
// Public WebSphinxLanding.js

const WebSphinxLanding = {
};

WebSphinxLanding.dibuja = function (param) {
  let div = $(".landing");
  div.html("");

  let col = $('<div/>').addClass("col-lg-12 mt-5 mb-5").addClass("col-md-12 mt-5 mb-5");
  div.append(col);

  if (param.path_imagen != null) {
    col.append(
      $("<img/>")
        .attr("src", param.path_imagen)
        .addClass("img-fluid")
        .addClass("d-none")
        .addClass("d-lg-block")
        .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
    );
    col.append(
      $("<img/>")
        .attr("src", param.path_imagen_mobile)
        .addClass("img-fluid")
        .addClass("d-lg-none")
        .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
    );
  } else {
    col.append($("<div/>").addClass("shop_title").append($("<h1/>").append(param.landing)));
  }

  for (let ds of param.datasource) {
    if (ds.path_imagen != null) {
      col.append(
        $("<img/>")
          .attr("src", ds.path_imagen)
          .addClass("img-fluid")
          .addClass("d-none")
          .addClass("d-lg-block")
          .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
      );
      col.append(
        $("<img/>")
          .attr("src", ds.path_imagen_mobile)
          .addClass("img-fluid")
          .addClass("d-lg-none")
      );
    }
    let productos = $("<div/>").addClass("row").addClass("shop_wrapper").addClass("grid_4").addClass("page_producto");
    col.append(productos);
    for (let p of ds.producto) {
      productos.append($("<div/>").addClass("col-lg-3").addClass("col-md-4").addClass("col-sm-6").append(WebSphinxFiltro.dibujaCaluga(p)));
    }
  }
};
// Public WebTarifajs

const WebTarifa = {
};

WebTarifa.calcula = function (idComuna, idProducto, callBack) {

  if (idComuna == null || idComuna == "" || idProducto == null || idProducto == "") {
    return;
  }

  let data = {};
  data.idComuna = idComuna;
  data.idProducto = idProducto;
  WebAxios.sendGET('/servicio/tarifa-despacho', data, null).then(resp => {
    if (!resp.isOK()) {
      if (typeof callBack === "function") {
        callBack(false, "Error : " + WebCarro.error(resp.data));
      } else {
        console.log("Error : " + WebCarro.error(resp.data));
      }
      return;
    }
    let data = resp.data.resultado;

    if (typeof callBack === "function") {
      callBack(true, data);
    } else {
      console.log(data);
    }

  });
};



// Public seguimientoCompra.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageSeguimientoDespacho") return;

  $('#formulario-seguimiento :input:enabled:visible:first').focus();

  $("#formulario-seguimiento").submit(function (e) {
    e.preventDefault();
    let resultado = $("#resultado-seguimiento");
    resultado.html("");
    WebForm.execute("#formulario-seguimiento", function (data) {
      WebAxios.sendGET('/servicio/seguimiento', data, "#formulario-seguimiento .form-messege").then(resp => {
        WebRender.error("#formulario-seguimiento .form-messege", resp.data.mensaje);
        if (resp.isOK()) {
          let data = resp.data.resultado;
          resultado.append($("<h2/>").append("Seguimiento"));
          if (data.mensaje != null) {
            resultado.append($("<p/>").append(data.mensaje));
          }
          if (data.transferencia) {
            if (data.urlTransferencia != null) {
              resultado.append($("<p/>").append("Para validar su transferencia, favor hacer click en ").append($("<a target='_blank'/>").addClass("btn btn-primary").attr("href", data.urlTransferencia).append("Valida Transferencia")));
            }
          }
          if (data.folio > 0 && data.despacho) {
            if (data.nroSeguimiento == null) {
              resultado.append($("<p/>").append("Procesando Orden"));
            } else {
              resultado.append($("<p/>").append("Nro de Seguimiento " + data.nroSeguimiento));
            }
          }
          if (data.fechaEstimada != null) {
            resultado.append($("<p/>").append("Fecha Estimada " + data.fechaEstimada));
          }
          if (data.operador != null) {
            resultado.append($("<p/>").append("Transporte " + data.operador));
          }
          if (data.origen != null) {
            resultado.append($("<p/>").append("Origen " + data.origen + ", " + data.origenRegion));
          }
          if (data.destino != null) {
            resultado.append($("<p/>").append("Destino " + data.destino + ", " + data.destinoRegion));
          }

          if (data.pasos != null) {
            resultado.append($("<p/>").append("Detalle"));
            let ul = $("<ul/>");
            for (let paso of data.pasos) {
              let li = $("<li/>").append(paso.estado + " - " + paso.fecha);
              ul.append(li);
            }
            resultado.append(ul);
          }

          if (data.urlSeguimiento != null) {
            resultado.append($("<a target='_blank'/>").addClass("btn btn-primary").attr("href", data.urlSeguimiento).append("Mas información"));
          }

        }
      });
    });
  });


})(jQuery);	
// Public seguimientoContacto.js

(function ($) {
  "use strict";
  let uuid = null;

  $('#formulario-seguimiento-contacto :input:enabled:visible:first').focus();

  $("#formulario-seguimiento-contacto-agregar").submit(function (e) {
    e.preventDefault();
    WebForm.execute("#formulario-seguimiento-contacto-agregar", function (data) {
      let form = document.getElementById("formulario-seguimiento-contacto-agregar");
      let fd = new FormData(form);
      WebAxios.sendUPLOAD('/servicio/contacto', fd, "#formulario-seguimiento-contacto-agregar .form-messege").then(resp => {
        if (resp.isOK()) {
          $("#formulario-seguimiento-contacto").submit();
        }
      });
    });
  });

  $("#formulario-seguimiento-contacto").submit(function (e) {
    e.preventDefault();
    $("#formulario-seguimiento-contacto-agregar").hide();
    let resultado = $("#resultado-seguimiento-contacto");
    resultado.html("");
    WebForm.execute("#formulario-seguimiento-contacto", function (data) {
      WebAxios.sendGET('/servicio/contacto', data, "#formulario-seguimiento-contacto .form-messege").then(resp => {
        if (resp.isOK()) {
          let data = resp.data.resultado;
          let contacto = data.contacto;
          let obs = data.obs;
          
          contacto.rut = WebRut.getRutDv(contacto.rut)
          if (obs != null && obs.length > 0) {
            for (let paso of obs) {
              paso.responsable = paso.username == null ? "Cliente" : "Empresa";
            }
          }

          let tp = WebRender.template("SeguimientoContacto");
          if (tp != null) {
            resultado.html(WebRender.dibuja($(tp), data));
          } 

          uuid = contacto.uuid;
          $("#formulario-seguimiento-contacto-agregar input[name='uuid']").val(uuid);
          if (contacto.idEstado != 99) {
            $("#formulario-seguimiento-contacto-agregar").show();
          }
        }
      });
    });
  });


})(jQuery);


// Public sphinxBoleta.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageBoletaElectronica") return;

  $('#formulario-boleta :input:enabled:visible:first').focus();

  $("#formulario-boleta").submit(function (e) {
    e.preventDefault();
    let resultado = $("#resultado-boleta");
    resultado.html("");
    WebForm.execute("#formulario-boleta", function (data) {
      WebAxios.sendPOST('/servicio/boleta', data, "#formulario-boleta .form-messege").then(resp => {
        WebRender.error("#formulario-boleta .form-messege", resp.data.mensaje);
        if (resp.isOK()) {
          let data = resp.data.resultado;
          resultado.append($("<iframe/>").attr("src", data).attr("width", "100%").attr("height", "400"));
        }
      });
    });
  });


})(jQuery);	
// Public sphinxCarro.js

(function ($) {
  "use strict";

  $("#formulario-checkout select[name='tipo']").change(function () {
    WebCarroCheckOut.showCOInput("giro", $(this).val() != "BOLETA");
    $("label[for='nombre']").html($(this).val() == "BOLETA" ? "Nombre Completo" : "Razon Social");
  });

  $("#formulario-checkout select[name='tipo']").change();

  $('#formulario-checkout-pago,#formulario-checkout').submit(function (e) {
    // Stop the browser from submitting the form.
    e.preventDefault();

    let frm = "#" + $(this).attr("id") + " .form-messege";
    let data = WebCarroCheckOut.check("checkout");

    if (data.error) {
      WebRender.error(frm, "Faltan campos que ingresar en el formulario");
      return;
    }

    WebAxios.sendPOST('/servicio/carro', data, frm).then(resp => {
      if (resp.data.codigo != 0) {
        WebRender.error(frm, WebCarro.error(resp.data));
        return;
      }
      location.href = resp.data.resultado.urlTermino;
    });
  });

  $("#formulario-checkout :input, #formulario-checkout-pago :input").each(function () {
    $(this).change(function () {
      WebCarroCheckOut.save(this);
    });
  });

  let $carro = getObjectoJSON();
  if (typeof $carro.CARRO != "undefined") {
    let resp = {};
    resp.data = {};
    resp.data.codigo = 0;
    resp.data.resultado = $carro.CARRO;
    WebComuna.dibuja(".form-messege", function () {
      WebCarro.dibuja(resp);
    });
  }

})(jQuery);



// Public sphinxContacto.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageContactar") return;

  $('#formulario-contacto :input:enabled:visible:first').focus();

  $('#formulario-contacto').submit(function (e) {
    e.preventDefault();
    WebForm.execute("#formulario-contacto", function (data) {
      WebAxios.sendPOST('/servicio/contacto', data).then(resp => {
        WebRender.error("#formulario-contacto .form-messege", resp.data.mensaje);
      });
    });
  });

})(jQuery);	
// Public sphinxLanding.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageLanding") return;

  let $obj = getObjectoJSON();
  if (typeof $obj.LANDING == "undefined") {
    return;
  }
  $obj = $obj.LANDING;

  WebAxios.sendGET('/servicio/landing/' + $obj.id_landing, null, "#formulario-landing .form-messege").then(resp => {
    if (resp.isOK()) {
      WebSphinxLanding.dibuja(resp.data.resultado);
    }
  });

})(jQuery);


// Public sphinxLogin.js

(function ($) {
  "use strict";

  //$('#formulario-login :input:enabled:visible:first').focus();

  $("#formulario-login").submit(function (e) {
    e.preventDefault();

    WebForm.execute("#formulario-login", function (data) {
      WebAxios.sendGET('/servicio/usuario', data, "#formulario-login .form-messege").then(resp => {
        if (resp.isOK()) {
          let param = sphinxCarroVariables().carro.checkout;
          if ($(param.id).length) {
            location.reload();
          } else {
            location.href = "/micuenta";
          }
        } 
      });
    });
  });

})(jQuery);	
// Public sphinxMiCuenta.js

(function ($) {
  "use strict";

  if (!(getPageAction() == "PageMicuenta" || getPageAction() == "PageMicuentaDirecciones" || getPageAction() == "PageMicuentaDocumentos")) return;

  if (typeof sphinxMiCuenta == "undefined") {
    return;
  }

  let param = sphinxMiCuenta();

  // Giro solo para Facturas
  $(param.tipoDocumento).change(function () {
    if ($(this).val() == "BOLETA") {
      for (let p of param.giro) {
        $(p).hide();
      }
    } else {
      for (let p of param.giro) {
        $(p).show();
      }
    }
  });
  $(param.tipoDocumento).change();


  // Modificar Datos de Usuario
  $(param.frmDatos).submit(function (e) {
    e.preventDefault();
    WebForm.execute(param.frmDatos, function (data) {
      WebAxios.sendPUT('/servicio/usuario', data, param.frmDatosMensaje).then(resp => {
        WebAxios.error(resp);
        if (resp.isOK()) {
          $("#rut").val(resp.data.resultado.rutFull);
        }
      });
    });
  });

  // Modificar Direcciones de Usuario
  $(param.frmDireccion).submit(function (e) {
    e.preventDefault();
    WebForm.execute(param.frmDireccion, function (data) {
      WebAxios.sendPUT('/servicio/usuario', data, param.frmDireccionMensaje).then(resp => {
        WebAxios.error(resp);
      })
    });
  });
  
  if (typeof param.frmDireccionDespacho != "undefined") {
    $(param.frmDireccionDespacho).submit(function (e) {
      e.preventDefault();
      WebForm.execute(param.frmDireccionDespacho, function (data) {
        WebAxios.sendPUT('/servicio/usuario', data, param.frmDireccionDespachoMensaje).then(resp => {
          WebAxios.error(resp);
        })
      });
    });
    }

  if ($(param.frmDireccion).length > 0) {
    WebComuna.dibuja(param.frmDireccionMensaje);
  }

  WebMiCuenta.ordenes();

  // Cambio de Clave
  $(param.frmClave).submit(function (e) {
    e.preventDefault();
    WebForm.execute(param.frmClave, function (data) {
      if (data.nueva != data.nueva2) {
        WebRender.error(param.frmClaveMensaje, "Clave nueva son diferentes");
        return;
      }
      WebAxios.sendPUT('/servicio/usuario', data, param.frmClaveMensaje).then(resp => {
        WebAxios.error(resp);
      });
    });
  });

})(jQuery);

// Public sphinxOlvido.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageOlvido") return;

  let param = sphinxFormOlvido();

  let par = $(param.seccion);
  if (par.length > 2) {
    let btn = $(param.form + " [type=submit]");

    $(param.form + ' :input:enabled:visible:first').focus();

    $(par[0]).show();
    $(par[1]).hide();
    $(par[2]).hide();


    $(param.form).submit(function (e) {
      e.preventDefault();
      
      WebForm.execute(param.form, function (data) {
        if (!$(par[1]).is(":visible")) {
          delete data.codigo;
          delete data.password;
        }
        WebAxios.sendPATCH('/servicio/usuario', data, param.mensaje).then(resp => {
          if (!resp.isOK() || $(par[1]).is(":visible")) {
            if ($(par[1]).is(":visible")) {
              $(par[0]).hide();
              $(par[1]).hide();
              $(par[2]).hide();
              btn.hide();
            }
            WebRender.error(resp.divError, resp.data.mensaje);
          } else {
            $(par[0]).hide();
            $(par[1]).show();
            $(par[2]).show();
            WebRender.error(resp.divError, "");
            $(param.form + ' :input:enabled:visible:first').focus();
          }
        });
      });
    });

  }

})(jQuery);	
// Public sphinxProductos.js

(function ($) {
  "use strict";

  let initParams = new URLSearchParams(window.location.search);

  $('#filtroShop').submit(function (e) {
    // Stop the browser from submitting the form.
    e.preventDefault();

    WebForm.execute("#filtroShop", function (data) {
      if (initParams != null) {
        for (const [key, value] of initParams) {
          if (key.startsWith("filtro_"))
            try {
              data[key] = JSON.parse(value);
            } catch (e) {
              data[key] = value;
            }
        }
        initParams = null;
      }
      pushHistoria(data);
      WebAxios.sendPOST('/servicio/producto', data).then(resp => {
        WebSphinxFiltro.dibuja(resp);
      });
    });

  });

  // Add to Cart
  if (typeof sphinxCarroAdd == "function") {
    sphinxCarroAdd();
  }

  $("#carro_agregar").click(function (e) {
    e.preventDefault();
    WebCarro.addProducto($(this).attr('prod'), $("#carro_cantidad").val());
  });

  WebSphinxFiltro.configure();

  $('#filtroShop').submit();

})(jQuery);


// Public sphinxRegistro.js

(function ($) {
  "use strict";

  if (getPageAction() != "PageRegistro") return;

  // Registro
  let param = sphinxFormRegistro();
  let par = $(param.seccion);
  if (par.length > 2) {
    $(par[0]).show();
    $(par[1]).show();
    $(par[2]).hide();
  }

  $(param.form).submit(function (e) {
    e.preventDefault();
    WebForm.execute(param.form, function (data) {
      if (!$(par[2]).is(":visible")) {
        delete data.codigo;
      }
      WebAxios.sendPOST('/servicio/usuario', data, param.mensaje).then(resp => {
        if (!resp.isOK() || $(par[2]).is(":visible")) {
          $(par[0]).hide();
          $(par[1]).hide();
          $(par[2]).hide();
          $(param.form+" :input[type=submit]").hide();
          WebRender.error(param.mensaje, resp.data.mensaje);
        } else {
          $(par[0]).hide();
          $(par[1]).hide();
          $(par[2]).show();
          WebRender.error(param.mensaje, "");
        }
      });
    });
  });

})(jQuery);	
// Public sphinxSuscribir.js

(function ($) {
  "use strict";

  $("#mc-form,.mc-form").submit(function (e) {
    e.preventDefault();
    let data = { email: $(this).find("input[type=email]").val() };
    if ($(this).find("input[name='g-recaptcha-response']").length > 0 && typeof SphinxGoogleRecaptcha != "undefined" && SphinxGoogleRecaptcha != "") {
      console.log("CAPTCHA");
      if (typeof grecaptcha == "undefined") {
        alert("Faltan Componente ReCaptcha");
      } else {
        grecaptcha.ready(function () {
          grecaptcha.execute(SphinxGoogleRecaptcha, { action: 'homepage' }).then(function (token) {
            data["g-recaptcha-response"] = token;
            WebAxios.sendPOST('/servicio/suscribirme', data, null, false).then(resp => {
              WebCarro.error(resp.data);
            });
          })
        });
      }

    } else {
      WebAxios.sendPOST('/servicio/suscribirme', data, null, false).then(resp => {
        WebCarro.error(resp.data);
      });
    }
    return false;
  });


})(jQuery);	

// BigDeal Script

/*-----------------------------------------------------------------------------------
 Template Name:Bigdeal
 Template URI: themes.pixelstrap.com/bigdeal
 Description: This is E-commerce website
 Author: Pixelstrap
 Author URI: https://themeforest.net/user/pixelstrap
 ----------------------------------------------------------------------------------- */
// 01. Slick slider
// 02. header js
// 03.footer js
// 04. Image to background js
// 05 toggle nav
// 06 navbar mobile nav
// 07 menu js
// 08. Product page
// 09. category page
// 10. Product page Quantity Counter
// 11. filter sidebar js
// 12. Filter js
// 13. tab js
// 14. RTL & Dark Light
// 15. Add to cart
// 16.  Add to wishlist
// 17. Tap on Top
// 18. loader
// 19. add to cart sidebar js
// 20. Color Picker
// 21. Add to cart quantity Counter

(function($) {
  "use strict";
  /*=====================
   01. Slick slider
   ==========================*/

  $('.slide-1 ').slick({
    autoplay: false,
    autoplaySpeed: 2500,
  });
  $('.slide-1-section').slick({
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 1,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 767,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 490,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }

    ]
  });
  $('.slide-4').slick({
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }

    ]
  });
  $('.slide-5').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    centerPadding: '15px',
    responsive: [
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 820,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      }
    ]
  });
  $('.slide-6').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 6,
    responsive: [
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 767,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      }

    ]
  });
  $('.slide-7').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 7,
    slidesToScroll: 7,
    responsive: [
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 6
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      }
      // You can unslick at a given breakpoint now by adding:
      // settings: "unslick"
      // instead of a settings object
    ]
  });
  $('.slide-10').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 10,
    slidesToScroll: 10,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 8,
          slidesToScroll: 8
        }
      },
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 6
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 800,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      }
      // You can unslick at a given breakpoint now by adding:
      // settings: "unslick"
      // instead of a settings object
    ]
  });
  $('.center-product-4').slick({
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 767,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 2,
          infinite: true
        }
      },

    ]
  });
  $('.team-4').slick({
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 586,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1
        }
      }
    ]
  });
  $('.blog-slide').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 3,
    slidesToScroll: 3,
    responsive: [
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }

    ]
  });
  $('.blog-slide-4').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      },
      {
        breakpoint: 0,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }

    ]
  });
  $('.media-slide').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 577,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },

    ]
  });
  $('.hotdeal-right-slick').slick({
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    fade: true,
    asNavFor: '.hotdeal-right-nav'
  });
  if ($(window).width() > 768) {
    $('.hotdeal-right-nav').slick({
      vertical: true,
      verticalSwiping: true,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.hotdeal-right-slick',
      arrows: false,
      infinite: true,
      dots: false,
      centerMode: false,
      focusOnSelect: true
    });
  }else{
    $('.hotdeal-right-nav').slick({
      vertical: false,
      verticalSwiping: false,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.hotdeal-right-slick',
      arrows: false,
      infinite: true,
      centerMode: false,
      dots: false,
      focusOnSelect: true,
      responsive: [
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1
          }
        }
      ]
    });
  }
  $('.hotdeal-right-slick-1').slick({
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: false,
    arrows: true,
    fade: true,
    asNavFor: '.hotdeal-right-nav-1'
  });
  if ($(window).width() > 575) {
    $('.hotdeal-right-nav-1').slick({
      vertical: true,
      verticalSwiping: true,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.hotdeal-right-slick-1',
      arrows: false,
      infinite: true,
      dots: false,
      centerMode: false,
      focusOnSelect: true
    });
  }else{
    $('.hotdeal-right-nav-1').slick({
      vertical: false,
      verticalSwiping: false,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.hotdeal-right-slick-1',
      arrows: false,
      infinite: true,
      centerMode: false,
      dots: false,
      focusOnSelect: true,
      responsive: [
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1
          }
        }
      ]
    });
  }
  $('.category-slide4').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $('.category-slide5').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 800,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint: 400,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $('.category-slide5two').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },

      {
        breakpoint: 800,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 520,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $('.category-slide6').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint:1200,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint:900,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
        {
        breakpoint:767,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint:525,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint:361,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },

    ]
  });
  $('.category-slide7').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 7,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 1,
          infinite: true
        }
      },

      {
        breakpoint: 992,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:768,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $('.services-slide4').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 850,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
        {
        breakpoint: 575,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $('.services-slide5').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:1120,
        settings: {
          slidesToShow: 3,
          slidesToScroll:1,
          infinite: true
        }
      },
      {
        breakpoint: 800,
        settings: {
          slidesToShow: 2,
          slidesToScroll:1,
          infinite: true
        }
      },

      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll:1,
          infinite: true
        }
      },
      
    ]
  });
  $('.services-slide6').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:1120,
        settings: {
          slidesToShow: 3,
          slidesToScroll:1,
          infinite: true
        }
      },
      {
        breakpoint: 800,
        settings: {
          slidesToShow: 2,
          slidesToScroll:1,
          infinite: true
        }
      },

      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll:1,
          infinite: true
        }
      },
      
    ]
  });
  $('.testimonial-slide3').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
          slidesToScroll:1,
          infinite: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll:1,
          infinite: true
        }
      },

    ]
  });

  $('.gallery-slide').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 992,
        settings: {
            slidesToShow: 3,
            slidesToScroll: 1
        }
    },
    {
        breakpoint: 567,
        settings: {
            slidesToShow: 2,
            slidesToScroll: 1
        }
    },
    ]
  });
   $('.team-slide4').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1471,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:1060,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:769,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });

  $('.pricing-slide4').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll:1,
    responsive: [
        {
            breakpoint:1680,
            settings: {
                slidesToShow: 3,
                slidesToScroll: 1
            }
        },
        {
            breakpoint:881,
            settings: {
                slidesToShow: 2,
                slidesToScroll: 1
            }
        },
         {
            breakpoint:576,
            settings: {
                slidesToShow: 1,
                slidesToScroll: 1
            }
        },
       
    ]
});



 $('.testimonial-top-slide').slick({
  slidesToShow: 1,
  slidesToScroll: 1,
  arrows: false,
  fade: true,
  asNavFor: '.testimonial-bottom-slide'
});
$('.testimonial-bottom-slide').slick({
  slidesToShow: 3,
  slidesToScroll: 1,
  asNavFor: '.testimonial-top-slide', 
  focusOnSelect: true,
  centerPadding: '50px',
});

$('.brand-slide12').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 12,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1680,
        settings: {
          slidesToShow: 10,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 9,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1368,
        settings: {
          slidesToShow: 8,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1199,
        settings: {
          slidesToShow: 7,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 360,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });


$('.brand-slide3').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 1,
    rows: 2,
    className: "center",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          rows:1,
          slidesToShow: 7,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1024,
        settings: {
          rows:1,
          slidesToShow: 5,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 800,
        settings: {
          rows:1,
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 650,
        settings: {
          rows:1,
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  

$('.hotdeal-slide3').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true
        }
      },
      {
        breakpoint:890,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true
        }
      },
       {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });


 $('.pro-top-slide').slick({
  slidesToShow: 1,
  slidesToScroll: 1,
  arrows: false,
  fade: true,
  asNavFor: '.pro-bottom-slide'
});
$('.pro-bottom-slide').slick({
  slidesToShow: 4,
  slidesToScroll: 1,
  asNavFor: '.pro-top-slide',
  dots: false,  
  focusOnSelect: true
});


$('.feature-slide').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 10,
    slidesToScroll: 2,
    responsive: [
      
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 9,
          slidesToScroll: 2
        }
      },

      {
        breakpoint: 992,
        settings: {
          slidesToShow: 8,
          slidesToScroll: 2
        }
      },

      {
        breakpoint: 768,
        settings: {
          slidesToShow: 7,
          slidesToScroll: 2
        }
      },
      
      
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 2
        }
      },
      {
        breakpoint:481,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 2
        }
      } ,  
      ]
  });


  /*=====================
   02. header js
   ==========================*/

// language  block//
  $('.language-dropdown-open').slideUp();
  $('.language-dropdown-click').on('click', function (){
    $('.language-dropdown-open').slideToggle()
  });
  $('.curroncy-dropdown-open').slideUp();
  $('.curroncy-dropdown-click').on('click', function (){
    $('.curroncy-dropdown-open').slideToggle()
  })
  $('.pro-up').hide();
  $('.mor-slide-open').slideUp();
  $('.mor-slide-click').on('click', function (){
    $('.mor-slide-open').slideToggle();
    $('.pro-up').toggle();
    $('.pro-down').toggle();
  })

  $('.category-toggle').on('click', function(e) {
      $('.show').slideToggle()
      $('.category-heandle').toggleClass('open')
      $('.collapse-category').toggleClass('open')
  });

  $('.category-toggle').on('click', function(e) {
      $('.hide').slideToggle()
  });



  // $('.category-toggle').on('click', function(e) {
  //     $(this).siblings().toggleClass("hide");
  // });
 
  $('.mobilecat-toggle').on('click', function(e) {
    $('.collapse-category').toggleClass('open')
      });
      $('.back-btn').on('click', function(e) {
        $('.collapse-category').toggleClass('open')
  });

// mobile search //
  $('.search-overlay').hide();
  $('.close-mobile-search').on('click', function (){
    $('.search-overlay').fadeOut();
  })
  $('.mobile-search').on('click', function (){
    $('.search-overlay').show();
  });

  
  $('.mobile-search').on('click', function (){
    $('.searchbar-input').addClass('open');
  });

  $('.close-searchbar').on('click', function (){
    $('.searchbar-input').removeClass('open');
  });

  


  // sticky header //
  // $(window).scroll(function() {
  // if ($(this).scrollTop() > 400){  
  //     // $('header').addClass("sticky");
  //     $('.product-top-sticky').addClass("sticky");
  //   }
  //   else{
  //     // $('header').removeClass("sticky");
  //     $('product-top-sticky').removeClass("sticky");
  //   }
  // });


    $(window).scroll(function() {
        if ($(this).scrollTop() > 300) {
            $('header').addClass("sticky");
        } else {
            $('header').removeClass("sticky");
        }
    });




   // header category //

   var contentwidth = jQuery(window).width();
    if ((contentwidth) < '1200') {
    jQuery('.cat-title').on('click', function () {
      jQuery(this).parents('li').siblings().children('.collapse-mega').slideUp('normal');
      jQuery(this).parent().siblings().children('.collapse-mega').slideUp('normal');
      jQuery(this).parent().siblings().children('.collapse-mega').children().find('.collapse-mega').slideUp('normal');
      jQuery(this).parents('li').siblings().children('.sub-collapse').slideUp('normal');
      jQuery(this).parent().siblings().children('.sub-collapse').slideUp('normal');
      jQuery(this).parent().siblings().children('.sub-collapse').children().find('.sub-collapse').slideUp('normal');
      if (jQuery(this).next().is(':hidden') == true) {
        jQuery(this).addClass('active');
        jQuery(this).next().slideDown('normal');
      }
    });
    
    jQuery('.sub-collapse').hide();
    jQuery('.collapse-mega').hide();
  } 
  $('span.sub-arrow').on('click',function(){
    $('.categoryone .collapse-mega .mega-box ul').removeClass('open');
    $(this).parent().next().toggleClass('open');
 });




  /*=====================
   03.footer js
   ==========================*/
  var contentwidth = jQuery(window).width();
  if ((contentwidth) < '767') {
    jQuery('.footer-title h5').append('<span class="according-menu"></span>');
    jQuery('.footer-title').on('click', function () {
      jQuery('.footer-title').removeClass('active');
      jQuery('.footer-contant').slideUp('normal');
      if (jQuery(this).next().is(':hidden') == true) {
        jQuery(this).addClass('active');
        jQuery(this).next().slideDown('normal');
      }
    });
    jQuery('.footer-contant').hide();
  } else {
    jQuery('.footer-contant').show();
  }





  /*=====================
   04. Image to background js
   ==========================*/
  $(".bg-top" ).parent().addClass('b-top');
  $(".bg-bottom" ).parent().addClass('b-bottom');
  $(".bg-center" ).parent().addClass('b-center');
  $(".bg_size_content").parent().addClass('b_size_content');
  $(".bg-img" ).parent().addClass('bg-size');

  jQuery('.bg-img').each(function() {

    var el = $(this),
      src = el.attr('src'),
      parent = el.parent();

    parent.css({
      'background-image': 'url(' + src + ')',
      'background-size': 'cover',
      'background-position': 'center',
      'display' : 'block'
    });

    el.hide();
  });

  /*=====================
   05 toggle nav
   ==========================*/
  $('.toggle-nav').on('click', function () {
    $('.sm-horizontal').css("right","0px");
  });
  $(".mobile-back").on('click', function (){
    $('.sm-horizontal').css("right","-410px");
  });

  /*=====================
   06 navbar mobile nav
   ==========================*/
  $('.sm-nav-btn').on('click',function(){
    $('.nav-slide').css("left","0px");
  });
  $(".nav-sm-back").on('click', function (){
    $('.nav-slide').css("left","-410px");
  });

  $('.toggle-nav-desc').on('click', function () {
    $('.desc-horizontal').css("right","0px");
  });
  $(".desc-back").on('click', function (){
    $('.desc-horizontal').css("right","-410px");
  });

  /*=====================
   07 menu js
   ==========================*/

  function openNav() {
    document.getElementById("mySidenav").classList.add('open-side');
  }
  function closeNav() {
    document.getElementById("mySidenav").classList.remove('open-side');
  }
  $(function() {
    $('#main-menu').smartmenus({
      subMenusSubOffsetX: 1,
      subMenusSubOffsetY: -8
    });
    $('#sub-menu').smartmenus({
      subMenusSubOffsetX: 1,
      subMenusSubOffsetY: -8
    });
  });

  /*=====================
   08. Product page
   ==========================*/

  $('.product-slick').slick({
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    fade: true,
    asNavFor: '.slider-nav'
  });

  $('.slider-nav').slick({
    vertical: false,
    slidesToShow: 3,
    slidesToScroll: 1,
    asNavFor: '.product-slick',
    arrows: false,
    dots: false,
    focusOnSelect: true
  });

  $('.product-right-slick').slick({
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    fade: true,
    asNavFor: '.slider-right-nav'
  });
  if ($(window).width() > 575) {
    $('.slider-right-nav').slick({
      vertical: true,
      verticalSwiping: true,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.product-right-slick',
      arrows: false,
      infinite: true,
      dots: false,
      centerMode: false,
      focusOnSelect: true
    });
  }else{
    $('.slider-right-nav').slick({
      vertical: false,
      verticalSwiping: false,
      slidesToShow: 3,
      slidesToScroll: 1,
      asNavFor: '.product-right-slick',
      arrows: false,
      infinite: true,
      centerMode: false,
      dots: false,
      focusOnSelect: true,
      responsive: [
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1
          }
        }
      ]
    });
  }






  /*=====================
   09. category page
   ==========================*/
  $('.collapse-block-title').on('click', function(e) {
    e.preventDefault;
    var speed = 300;
    var thisItem = $(this).parent(),
      nextLevel = $(this).next('.collection-collapse-block-content');
    if (thisItem.hasClass('open')){
      thisItem.removeClass('open');
      nextLevel.slideUp(speed);
    }
    else {
      thisItem.addClass('open');
      nextLevel.slideDown(speed);
    }
  });

  $('.color-selector ul li > div').on('click', function(e) {
    $(".color-selector ul li > div").removeClass("active");
    $(this).addClass("active");
  });

  // $('.size-box ul li').on('click', function(e) {
  //   $(".size-box ul li").removeClass("active");
  //   $(this).addClass("active");
  // });

  $('.image-swatch li ').on('click', function(e) {
    $(".image-swatch li ").removeClass("active");
    $(this).addClass("active");
  });

   $('.show-offer').on('click', function(e) {
    $(".offer-sider").slideToggle();
    $(".more-offer").fadeToggle();
    $(".less-offer").fadeToggle();   
  });



   $('.size-box ul li').on('click', function(e) {   
    $(".size-box ul li").removeClass("active");
    $('#selectSize').removeClass('cartMove');
    $(this).addClass("active");
    $(this).parent().addClass('selected');
});



   $('#cartEffect').on('click', function(e) {
    if ($("#selectSize .size-box ul").hasClass('selected')){
        $('#cartEffect').text("Added to bag ");
        $('.added-notification').addClass("show");
        setTimeout(function(){
            $('.added-notification').removeClass("show");
        },5000);
    } else {
        $('#selectSize').addClass('cartMove');
    }
});







//list layout view
  $('.list-layout-view').on('click', function(e) {
    $('.collection-grid-view').css('opacity', '0');
    $(".product-wrapper-grid").css("opacity","0.2");
    $('.shop-cart-ajax-loader').css("display","block");
    $('.product-wrapper-grid').addClass("list-view");
    $(".product-wrapper-grid").children().children().removeClass();
    $(".product-wrapper-grid").children().children().addClass("col-lg-12");
    setTimeout(function(){
      $(".product-wrapper-grid").css("opacity","1");
      $('.shop-cart-ajax-loader').css("display","none");
    }, 500);
  });
//grid layout view
$('.grid-layout-view').on('click', function(e) {
  $('.collection-grid-view').css('opacity', '1');
  $('.product-wrapper-grid').removeClass("list-view");
  $(".product-wrapper-grid").children().children().removeClass();
  $(".product-wrapper-grid").children().children().addClass("col-6 col-md-4 col-xl-3 col-grid-box");

});
$('.product-2-layout-view').on('click', function(e) {
  if($('.product-wrapper-grid').hasClass("list-view")) {}
  else{
    $(".product-wrapper-grid").children().children().removeClass();
    $(".product-wrapper-grid").children().children().addClass("col-6 col-md-6 col-lg-6 col-grid-box");
  }
});
$('.product-3-layout-view').on('click', function(e) {
  if($('.product-wrapper-grid').hasClass("list-view")) {}
  else{
    $(".product-wrapper-grid").children().children().removeClass();
    $(".product-wrapper-grid").children().children().addClass("col-6 col-md-4 col-lg-4 col-grid-box");
  }
});
$('.product-4-layout-view').on('click', function(e) {
  if($('.product-wrapper-grid').hasClass("list-view")) {}
  else{
    $(".product-wrapper-grid").children().children().removeClass();
    $(".product-wrapper-grid").children().children().addClass("col-6 col-md-3 col-lg-3 col-grid-box");
  }
});
$('.product-6-layout-view').on('click', function(e) {
  if($('.product-wrapper-grid').hasClass("list-view")) {}
  else{
    $(".product-wrapper-grid").children().children().removeClass();
    $(".product-wrapper-grid").children().children().addClass("col-6 col-md-4 col-lg-2 col-grid-box");
  }
});


  /*=====================
   10. Product page Quantity Counter
   ==========================*/
  // $('.qty-box .quantity-right-plus').on('click', function () {
  //   var $qty = $('.qty-box .input-number');
  //   var currentVal = parseInt($qty.val(), 10);
  //   if (!isNaN(currentVal)) {
  //     $qty.val(currentVal + 1);
  //   }
  // });
  // $('.qty-box .quantity-left-minus').on('click', function () {
  //   var $qty = $('.qty-box .input-number');
  //   var currentVal = parseInt($qty.val(), 10);
  //   if (!isNaN(currentVal) && currentVal > 1) {
  //     $qty.val(currentVal - 1);
  //   }
  // });


  // var qtyHolders = document.querySelectorAll(".qty-holder");
  var qtyDecs = document.querySelectorAll(".qty-minus");
  var qtyIncs = document.querySelectorAll(".qty-plus");
  qtyDecs.forEach((qtyDec) => {
    qtyDec.addEventListener("click",function(e){
      if(e.target.nextElementSibling.value > 0){
        e.target.nextElementSibling.value--;
      } else {
        // delete the item, etc
      }
    })
  })
  qtyIncs.forEach((qtyDec) => {
    qtyDec.addEventListener("click",function(e){
      e.target.previousElementSibling.value++;
    })
  })



  /*=====================
   11. filter sidebar js
   ==========================*/
  $('.sidebar-popup').on('click', function(e) {
    $('.open-popup').toggleClass('open');
    $('.collection-filter').css("left","0");
  });
  $('.filter-main-btn').on('click', function(e) {
    $('.collection-filter').css("left","0");
  });
  $('.filter-back').on('click', function(e) {
    $('.collection-filter').css("left","-365px");
    $('.sidebar-popup').trigger('click');
  });

  $('.account-sidebar').on('click', function(e) {
    $('.dashboard-left').css("left","0");
  });
  $('.filter-back').on('click', function(e) {
    $('.dashboard-left').css("left","-365px");
  });

  $(function () {
    $(".col-grid-box").slice(0, 8).show();
    $(".loadMore").on('click', function (e) {
      e.preventDefault();
      $(".col-grid-box:hidden").slice(0, 4).slideDown();
      if ($(".col-grid-box:hidden").length == 0) {
        $(".load-more-sec").text('no more products');
      }
    });
  });

  $('.horizontal-filter-toggle').on('click', function(e) {
    $('.horizontal-filter').slideToggle('');
  });

  $('.close-filter').on('click', function(e) {
    $('.horizontal-filter').slideToggle('');
  });




  

  /*=====================
  12. Filter js
   ==========================*/
  $(".filter-button").on('click', function (){
    $(this).addClass('active').siblings('.active').removeClass('active');
    var value = $(this).attr('data-filter');
    if(value == "all")
    {
      $('.filter').show('1000');
    }
    else
    {
      $(".filter").not('.'+value).hide('3000');
      $('.filter').filter('.'+value).show('3000');
    }
  });

  $("#formButton").on('click', function (){
    $("#form1").toggle();
  });


  /*=====================
    13. Tab js
   ==========================*/
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-4').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $(".product-4").slick({
      arrows: true,
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 4,
      slidesToScroll: 1,
      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 3
          }
        },
        {
          breakpoint:991,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2
          }
        },
        {
          breakpoint: 420,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        }
      ]
    });
  });


  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-slide').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $(".product-slide").slick({
      arrows: true,
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 3,
      slidesToScroll: 1,
      responsive: [
        {
          breakpoint:991,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2
          }
        },
        {
          breakpoint: 420,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        }
      ]
    });
  });

  // new tab
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-slide-6').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $(".product-slide-6").slick({
      arrows: true,
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 6,
      slidesToScroll: 6,
      responsive: [
        {
          breakpoint: 1700,
          settings: {
            slidesToShow: 5,
            slidesToScroll: 5,
            infinite: true
          }
        },
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 4,
            slidesToScroll: 4,
            infinite: true
          }
        },
        {
          breakpoint: 991,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 3,
            infinite: true
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2
          }
        }
      ]
    });
  });

  // product-4
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-slide-4').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $(".product-slide-4").slick({
      arrows: true,
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 4,
      slidesToScroll: 4,
      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 3,
            infinite: true
          }
        },
        {
          breakpoint: 900,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2,
            infinite: true
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1,
            infinite: true
          }
        },
      ]
    });
  });


  // product-5
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.slide-5').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $('.slide-5').slick({
      dots: false,
      infinite: true,
      speed: 300,
      slidesToShow: 5,
      centerPadding: '15px',
      responsive: [
        {
          breakpoint: 1470,
          settings: {
            slidesToShow: 4,
            slidesToScroll: 4,
            infinite: true
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 3,
            infinite: true
          }
        },
        {
          breakpoint: 820,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2,
            infinite: true
          }
        },
        {
          breakpoint: 420,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1,
            infinite: true
          }
        }
      ]
    });
  });


  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-slide-5').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
     $(".product-slide-5").slick({
    arrows: true,
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      }
    ]
  });
  });




  // product-3
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.product-slide-3').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $(".product-slide-3").slick({
      arrows: true,
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 3,
      slidesToScroll: 2,
      responsive: [
        {
          breakpoint: 1420,
          settings: {
            slidesToShow:2,
            slidesToScroll: 2,
            infinite: true
          }
        },
        {
          breakpoint: 420,
          settings: {
            slidesToShow:1,
            slidesToScroll: 1,
            infinite: true
          }
        },
        ]
    });
  });


  // gallery slide //
  $("#tab-1").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.gallery-slide').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
    $('.gallery-slide').slick({
      dots: false,
      infinite: true,
      speed: 300,
      slidesToShow: 4,
      slidesToScroll: 4,
      responsive: [
        {
          breakpoint: 992,
          settings: {
              slidesToShow: 3,
              slidesToScroll: 3
          }
      },
      {
          breakpoint: 567,
          settings: {
              slidesToShow: 2,
              slidesToScroll: 2
          }
      },
      ]
    });
  });


  // media product slide 5

  $("#tab-7").css("display", "Block");
  $(".default").css("display", "Block");
  $(".tabs li a").on('click', function () {
    event.preventDefault();
    $('.tab_product_slider').slick('unslick');
    $('.media-slide-5').slick('unslick');
    $(this).parent().parent().find("li").removeClass("current");
    $(this).parent().addClass("current");
    var currunt_href = $(this).attr("href");
    $('#' + currunt_href).show();
    $(this).parent().parent().parent().find(".tab-content").not('#' + currunt_href).css("display", "none");
     $('.media-slide-5').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    centerPadding: '15px',
    responsive: [
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 820,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      }
    ]
  });
  });





 $('.media-slide-5').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 5,
    centerPadding: '15px',
    responsive: [
      {
        breakpoint: 1470,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 820,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      }
    ]
  });





  // new tab
  $(".product-slide-3").slick({
    arrows: true,
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1420,
        settings: {
          slidesToShow:2,
          slidesToScroll:2,
          infinite: true
        }
      },
      {
        breakpoint: 420,
        settings: {
          slidesToShow:1,
          slidesToScroll: 1,
          infinite: true
        }
      },
      ]
  });
  $(".product-slide-4").slick({
    arrows: true,
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 900,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true
        }
      },
    ]
  });
  $(".product-slide-5").slick({
    arrows: true,
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      }
    ]
  });
  $(".product-slide-6").slick({
    arrows: true,
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      }
    ]
  });
  $('.product-4').slick({
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow:2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  });
  $('.product-slide').slick({
    dots: false,
    infinite: true,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 6,
    responsive: [
      {
        breakpoint: 1700,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 5,
          infinite: true
        }
      },
      {
        breakpoint: 1367,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
          infinite: true
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 481,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }

    ]
  });
  $('.product_4').slick({
    infinite: true,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    autoplay: true,
    autoplaySpeed: 5000,
    responsive: [
      {
        breakpoint: 1430,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow:2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  });
  $('.product-6').slick({
    infinite: true,
    speed: 300,
    slidesToShow: 6,
    slidesToScroll: 6,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3
        }
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow:2,
          slidesToScroll: 2
        }
      },
      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  });

  /*=====================
   15. Add to cart
   ==========================*/
  $('.add-cartnoty').on('click', function () {
    WebCarro.addProducto($(this).attr('href').substring(1), 1);
  });

  /*=====================
   16.  Add to wishlist
   ==========================*/
  $('.add-to-wish').on('click', function () {

    $.notify({
      icon: 'fa fa-check',
      title: 'Success!',
      message: 'Item Successfully added in wishlist'
    },{
      element: 'body',
      position: null,
      type: "info",
      allow_dismiss: true,
      newest_on_top: false,
      showProgressbar: true,
      placement: {
        from: "top",
        align: "right"
      },
      offset: 20,
      spacing: 10,
      z_index: 1031,
      delay: 5000,
      animate: {
        enter: 'animated fadeInDown',
        exit: 'animated fadeOutUp'
      },
      icon_type: 'class',
      template: '<div data-notify="container" class="col-xs-11 col-sm-3 alert alert-{0}" role="alert">' +
        '<button type="button" aria-hidden="true" class="btn-close" data-notify="dismiss"></button>' +
        '<span data-notify="icon"></span> ' +
        '<span data-notify="title">{1}</span> ' +
        '<span data-notify="message">{2}</span>' +
        '<div class="progress" data-notify="progressbar">' +
        '<div class="progress-bar progress-bar-{0}" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" style="width: 0%;"></div>' +
        '</div>' +
        '<a href="{3}" target="{4}" data-notify="url"></a>' +
        '</div>'
    });
  });

  /*=====================
     18. loader
     ==========================*/

  $('.loader-wrapper').hide();
/*
  $('.loader-wrapper').fadeOut('slow', function() {
    $(this).hide();
  });*/


  /*=====================
   19. add to cart sidebar js
   ==========================*/
  function openCart() {
    document.getElementById("cart_side").classList.add('open-side');
  }
  function closeCart() {
    document.getElementById("cart_side").classList.remove('open-side');
  }


  // $(window).scroll(function () {
  //   var scroll = $(window).scrollTop();
  //   var width_content = jQuery(window).width();
  //   if ((width_content) > '576') {
  //   if (scroll >= 800) {
  //       $("body").addClass("stickyCart");
  //   } else {
  //       $("body").removeClass("stickyCart");
  //   }
  // }
  // });


  $(window).on('scroll', function() {
    if ($(this).scrollTop() > 800) {
      $('.bottom-cart-sticky').addClass('open-cart');
    } else {
      $('.bottom-cart-sticky').removeClass('open-cart');
    }
  });





  /*=====================
  20. Color Picker
   ==========================*/
  var body_event = $("body");
  body_event.on("click", ".color1", function() {
    $("#color" ).attr("href", "../assets/css/color1.css" );
    return false;

  });
  body_event.on("click", ".color2", function() {
    $("#color" ).attr("href", "../assets/css/color2.css" );
    return false;
  });
  body_event.on("click", ".color3", function() {
    $("#color" ).attr("href", "../assets/css/color3.css" );
    return false;
  });
  body_event.on("click", ".color4", function() {
    $("#color" ).attr("href", "../assets/css/color4.css" );
    return false;
  });
  body_event.on("click", ".color5", function() {
    $("#color" ).attr("href", "../assets/css/color5.css" );
    return false;
  });
  body_event.on("click", ".color6", function() {
    $("#color" ).attr("href", "../assets/css/color6.css" );
    return false;
  });
  body_event.on("click", ".color7", function() {
    $("#color" ).attr("href", "../assets/css/color7.css" );
    return false;
  });
  body_event.on("click", ".color8", function() {
    $("#color" ).attr("href", "../assets/css/color8.css" );
    return false;
  });
  body_event.on("click", ".color9", function() {
    $("#color" ).attr("href", "../assets/css/color9.css" );
    return false;
  });
  body_event.on("click", ".color10", function() {
    $("#color" ).attr("href", "../assets/css/color10.css" );
    return false;
  });
  body_event.on("click", ".color11", function() {
    $("#color" ).attr("href", "../assets/css/color11.css" );
    return false;
  });
  body_event.on("click", ".color12", function() {
    $("#color" ).attr("href", "../assets/css/color12.css" );
    return false;
  });
  body_event.on("click", ".color13", function() {
    $("#color" ).attr("href", "../assets/css/color13.css" );
    return false;
  });
  body_event.on("click", ".color14", function() {
    $("#color" ).attr("href", "../assets/css/color14.css" );
    return false;
  });
  body_event.on("click", ".color15", function() {
    $("#color" ).attr("href", "../assets/css/color15.css" );
    return false;
  });

  $('.color-picker').animate({right: '-150px'});

  body_event.on("click", ".color-picker a.handle", function(e) {
    e.preventDefault();
    var div = $('.color-picker');
    if (div.css('right') === '-150px') {
      $('.color-picker').animate({right: '0px'});
    }
    else {
      $('.color-picker').animate({right: '-150px'});
    }
  });

  /*=====================
  21. Add to cart quantity Counter
   ==========================*/
  $('button.add-button').on('click',function(){
    $(this).next().addClass("open");
    $(".qty-input").val('1kg');
  });
  $('.quantity-right-plus').on('click',function(){
    var $qty = $(this).siblings(".qty-input");
    var currentVal = parseInt($qty.val());
    if (!isNaN(currentVal)) {
      $qty.val(currentVal + 1 + 'kg');
    }
  });
  $('.quantity-left-minus').on('click',function(){
    var $qty = $(this).siblings(".qty-input");
    var _val =  $($qty).val();
    if(_val == '1kg') {
      var _removeCls = $(this).parents('.cart_qty');
      $(_removeCls).removeClass("open");
    }
    var currentVal = parseInt($qty.val());
    if (!isNaN(currentVal) && currentVal > 0) {
      $qty.val(currentVal - 1 + 'kg');
    }
  });




    /*================================
     22. counter js
    ===================================*/
    
    $('.counter-count').each(function () {
      $(this).prop('Counter',0).animate({
          Counter: $(this).text()
      }, {
        
        //chnage count up speed here
          duration: 4000 ,
          easing: 'swing',
          step: function (now) {
              $(this).text(Math.ceil(now));
          }
      });
  });




    /*=============
     23. Tooltip js
    ===============*/
    tippy('.tooltip-top', {
      content: 'My tooltip!',
      placement: 'top',
    });

    tippy('.tooltip-left', {
      content: 'My tooltip!',
      placement: 'left',
    });

    tippy('.tooltip-right', {
      content: 'My tooltip!',
      placement: 'right',
    });

    tippy('.tooltip-bottom', {
      content: 'My tooltip!',
      placement: 'bottom',
    });


    /*=====================
     26. Cookiebar
     ==========================*/
     window.setTimeout(function(){
        $(".cookie-bar").addClass('show')
    }, 5000);

    $('.cookie-bar .btn, .cookie-bar .btn-close').on('click',function(){
        $(".cookie-bar").removeClass('show')
    });




})(jQuery);

function openCart() {
  document.getElementById("cart_side").classList.add('open-side');
}
function closeCart() {
  document.getElementById("cart_side").classList.remove('open-side');
}


function openAccount() {
  document.getElementById("myAccount").classList.add('open-side');
}
function closeAccount() {
  document.getElementById("myAccount").classList.remove('open-side');
}

function openWishlist() {
  document.getElementById("wishlist_side").classList.add('open-side');
}
function closeWishlist() {
  document.getElementById("wishlist_side").classList.remove('open-side');
}
function openSetting() {
  document.getElementById("mySetting").classList.add('open-side');
}
function closeSetting() {
  document.getElementById("mySetting").classList.remove('open-side');
}

// Form Pedido

(function ($) {
  "use strict";

if ($(".sandos-pedido-card").length == 0) return;


let data = null;
let datos;
let transferencia = {};
console.log("Script pedido.js iniciado");
let dataGlobal = getObjectoJSON();
console.log("DataGlobal:", dataGlobal);
if (typeof dataGlobal.TRANSFERENCIA != "undefined") {
  transferencia = dataGlobal.TRANSFERENCIA;
}
if (typeof dataGlobal.PEDIDO != "undefined") {
  data = dataGlobal.PEDIDO;
}
console.log("Data PEDIDO:", data);
if (data == null) return;

datos = $(".success-text");
if (data.idEstado < 0) datos.addClass("sandos-pedido-error");
datos.html("");

// Crear el contenedor principal del success card
let successCard = $('<div class="sandos-pedido-success-card bg-white"></div>');

// Crear el icono
let successIcon = $('<div class="sandos-pedido-success-icon"></div>');
let icon = $('<i aria-hidden="true"></i>').addClass(data.idEstado < 0 ? "fa fa-circle-xmark text-danger" : "fa fa-check-circle");
successIcon.append(icon);

// Crear el contenido
let successContent = $('<div class="sandos-pedido-success-content"></div>');

// Crear el título
let title = $('<h2 class="sandos-pedido-success-title"></h2>');
if (data.idEstado < 0) {
    title.text("Pedido no finalizado");
} else {
    title.text("Gracias por su Pedido");
}

// Crear el número de pedido
let orderNumber = $('<p class="sandos-pedido-order-number"></p>');
orderNumber.text("Pedido Nº" + data.nroOrden + (data.idEstado < 0 ? " / ANULADO" : ""));

// Agregar título y número al contenido
successContent.append(title);
successContent.append(orderNumber);

// Agregar botón de reintentar si el pedido falló (dentro del contenido)
if (data.idEstado < 0) {
    let retryButton = $('<button class="sandos-pedido-retry-button">Reintentar Pagar</button>');
    retryButton.click(function (e) {
        e.preventDefault();
        location.href = data.urlRetry;
    });
    successContent.append(retryButton);
}

// Agregar icono y contenido al card
successCard.append(successIcon);
successCard.append(successContent);

// Agregar el card completo al contenedor
datos.append(successCard);

    
let $abortada = false;
let $pagada = false;
                
let api = false;

// Contenedor donde se agregarán dinámicamente los productos (PRIMERA CARD - Detalle del Pedido)
let items = $(".col-12:first .sandos-pedido-card .sandos-pedido-card-body");
console.log("Items selector (Detalle del Pedido):", items.length);
items.html(""); // Limpiar contenido anterior

console.log("Productos:", data.productos);
for (let p of data.productos) {
  console.log("Procesando producto:", p);
  items.append(addCartPedidoItem(p));
}

// Agregar información de despacho y total
items.append(`
  <div class="sandos-pedido-shipping-info">
    <div class="row align-items-center">
      <div class="col-6 col-md-8">
        <span class="sandos-pedido-shipping-label">Despacho</span>
      </div>
      <div class="col-6 col-md-4 text-end">
        <span class="sandos-pedido-shipping-price fw-bold text-break">${fmtNumber(data.despacho)}</span>
      </div>
    </div>
  </div>
  <div class="sandos-pedido-total">
    <div class="row align-items-center">
      <div class="col-6 col-md-8">
        <h3 class="sandos-pedido-total-label">Total</h3>
      </div>
      <div class="col-6 col-md-4 text-end">
        <h3 class="sandos-pedido-total-price fw-bold text-break">${fmtNumber(data.total)}</h3>
      </div>
    </div>
  </div>
`);

// Sección de Medio de Pago
let pagoDatos = $(".sandos-pedido-card").filter(function() {
  return $(this).find(".sandos-pedido-card-title").text().includes("Medio de Pago");
}).find(".sandos-pedido-card-body");
pagoDatos.html(""); // Limpiar contenido anterior

// Construir el bloque de información de pago
let pagoInfo = $('<div class="sandos-pedido-payment-info"></div>');

pagoInfo.append(`<p><strong>Comercio:</strong> ${data.comercio}</p>`);
pagoInfo.append(`<p><strong>Web:</strong> <a href="${data.comercioUrl}" target="_blank">${data.comercioUrl}</a></p>`);

if (data.voucher != null) {
  pagoInfo.append(`<p><strong>Medio de Pago:</strong> ${data.voucher.medio ?? ''}</p>`);
  if (data.voucher.codigoRespuesta == 0) {
      if (data.voucher.codAutorizacion)
          pagoInfo.append(`<p><strong>Codigo Autorizacion:</strong> ${data.voucher.codAutorizacion}</p>`);
      if (data.voucher.fechaTransaccion)
          pagoInfo.append(`<p><strong>Fecha Transaccion:</strong> ${data.voucher.fechaTransaccion}</p>`);
      if (data.voucher.glosaTipoPago)
          pagoInfo.append(`<p><strong>Tipo de Pago:</strong> ${data.voucher.glosaTipoPago}</p>`);
      if (data.voucher.numCuotas && data.voucher.numCuotas > 1)
          pagoInfo.append(`<p><strong>Numero de Cuotas:</strong> ${data.voucher.numCuotas}</p>`);
      if (data.voucher.ultDigitos)
          pagoInfo.append(`<p><strong>Ultimos 4 digitos de la Tarjeta:</strong> ${data.voucher.ultDigitos}</p>`);
  } else {
      if (data.esTransferencia && data.urlTransfrencia)
          pagoInfo.append(`<p><strong>Valida:</strong> <a target="_blank" href="${data.urlTransfrencia}">Aqui</a></p>`);
  }
} else {
  pagoInfo.append(`<p><strong>Medio de Pago:</strong> - </p>`);
}


// Insertar el bloque en el contenedor
pagoDatos.append(pagoInfo);

// Sección de Datos del Cliente (SEGUNDA CARD - Datos)
let clienteDatos = $(".sandos-pedido-card").filter(function() {
  return $(this).find(".sandos-pedido-card-title").text().includes("Datos");
}).find(".sandos-pedido-card-body");
console.log("Cliente datos selector (Datos):", clienteDatos.length);
clienteDatos.html("");

if (!$abortada) {
  console.log("Agregando datos del cliente...");
  // Construir la lista de información del cliente
  let clienteInfoList = $('<ul class="sandos-pedido-info-list"></ul>');
  
  clienteInfoList.append(`<li><strong>Rut:</strong> ${data.cliente.rutFull}</li>`);
  clienteInfoList.append(`<li><strong>Nombre:</strong> ${data.cliente.nombre}</li>`);
  clienteInfoList.append(`<li><strong>Direccion:</strong> ${data.cliente.facturacion.direccionCompleta}</li>`);
  clienteInfoList.append(`<li><strong>Tipo Documento:</strong> ${data.idTipo}</li>`);
  
  clienteDatos.append(clienteInfoList);
  console.log("Datos del cliente agregados");
} else {
  console.log("Abortada es true, no se agregan datos del cliente");
}

// Sección de Información de Despacho (TERCERA CARD - Despacho)
let shippingDatos = $(".sandos-pedido-card").filter(function() {
  return $(this).find(".sandos-pedido-card-title").text().includes("Despacho");
}).find(".sandos-pedido-card-body");
console.log("Shipping datos selector (Despacho):", shippingDatos.length);
shippingDatos.html("");

// Construir la lista de información de despacho
let shippingInfoList = $('<ul class="sandos-pedido-info-list"></ul>');

console.log("Agregando datos de despacho...");
console.log("api:", api);
console.log("data.esDespacho:", data.esDespacho);

if (api) {
  shippingInfoList.append(`<li><strong>Nota:</strong> ${WebCarro.getApiNota()}</li>`);
}
if (data.esDespacho) {
  shippingInfoList.append(`<li><strong>Transporte:</strong> ${data.transporte}</li>`);
  shippingInfoList.append(`<li><strong>Despacho:</strong> ${data.cliente.despacho.direccionCompleta}</li>`);
}

shippingDatos.append(shippingInfoList);
console.log("Datos de despacho agregados");



// Sección de Delivery (Despacho a Domicilio)
let deliverySection = $(".sandos-pedido-delivery-section");
deliverySection.html("");

// Construir el título dinámico con el icono
let deliveryTitle = $(`
  <h3 class="sandos-pedido-delivery-title">
    <i class="fas fa-home me-2"></i>
    ${data.formaentrega}
  </h3>
`);

deliverySection.append(deliveryTitle);
  

if (data.idEstado >= 0) {
  // Event snippet for compra conversion
  gtag('event', 'conversion', {
    'send_to': 'AW-16582906462/5lFZCP3z3-4aEN6krOM9',
    'value': parseFloat(data.total) || 0,
    'currency': 'CLP',
    'transaction_id': 'ORD-' + data.nroOrden + '-' + Date.now()
  });
  
  // Enviar evento adicional a Google Analytics
  if (typeof gtag !== 'undefined') {
    gtag('event', 'purchase', {
      'transaction_id': 'ORD-' + data.nroOrden + '-' + Date.now(),
      'value': parseFloat(data.total) || 0,
      'currency': 'CLP',
      'items': data.productos.map(function(producto) {
        return {
          'item_id': producto.codigo,
          'item_name': producto.nombre,
          'quantity': producto.cantidad,
          'price': parseFloat(producto.total) / parseFloat(producto.cantidad)
        };
      })
    });
  }
}
  

})(jQuery);	


function addCartPedidoItem(item) {
  const row = $(`
    <div class="sandos-pedido-product-item">
      <div class="row align-items-center">
        <div class="col-2 d-none d-md-block">
          <div class="sandos-pedido-product-info">
            <h4 class="sandos-pedido-label">SKU</h4>
            <h5 class="sandos-pedido-value">${item.codigo}</h5>
          </div>
        </div>
        <div class="col-6 col-md-4">
          <div class="sandos-pedido-product-info">
            <h4 class="sandos-pedido-label">NOMBRE</h4>
            <h5 class="sandos-pedido-value text-truncate" title="${item.codigo} - ${item.nombre}">${item.nombre}</h5>
          </div>
        </div>
        <div class="col-2 col-md-2">
          <div class="sandos-pedido-product-info">
            <h4 class="sandos-pedido-label">CANT</h4>
            <h5 class="sandos-pedido-value text-center">${item.cantidad}</h5>
          </div>
        </div>
        <div class="col-4 col-md-4">
          <div class="sandos-pedido-product-info">
            <h4 class="sandos-pedido-label">PRECIO</h4>
            <h5 class="sandos-pedido-value text-center fw-bold">${fmtNumber(item.total)}</h5>
          </div>
        </div>
      </div>
    </div>
  `);
  return row;
}

function addCartPedido(label, total) {
return $("<p/>").append("<b>"+label + "</b> " + total);
}
      
function addCartPedidoSummary(label, total) {
return $("<li/>").append("<b>"+label + "</b> " + total);
}

// JS SphinxTemplate

  function sphinxLoader() {
    return ".loader-wrapper";
  }

  function sphinxCarroAdd() {
    $(".view_more").on('click', function (e) {
      e.preventDefault();
      WebCarro.addProducto($(this).attr('href').substring(1), 1);
    });
    $('.cart_links_btn a').on('click', function (e) {
      e.preventDefault();
      WebCarro.addProducto($(this).attr('href').substring(1), 1);
    });
   /* $('.add_to_cart a').on('click', function (e) {
      console.log($(this).attr('href').substring(1));
      e.preventDefault();
      WebCarro.addProducto($(this).attr('href').substring(1), 1);
    });*/
  }

  function sphinxActionAgregaCarro($id, $cantidad) {
      $.notify({
        icon: 'fa fa-check',
        title: 'Exito!',
        message: 'Producto ['+$id+'] agregado a tu carro'
      },{
        element: 'body',
        position: null,
        type: "success",
        allow_dismiss: true,
        newest_on_top: false,
        showProgressbar: true,
        placement: {
          from: "top",
          align: "right"
        },
        offset: 20,
        spacing: 10,
        z_index: 1031,
        delay: 2000,
        animate: {
          enter: 'animated fadeInDown',
          exit: 'animated fadeOutUp'
        },
        icon_type: 'class',
        template: '<div data-notify="container" class="col-xs-11 col-sm-3 alert alert-{0}" role="alert">' +
          '<button type="button" aria-hidden="true" class="btn-close" data-notify="dismiss"></button>' +
          '<span data-notify="icon"></span> ' +
          '<span data-notify="title">{1}</span> ' +
          '<span data-notify="message">{2}</span>' +
          '<div class="progress" data-notify="progressbar">' +
          '<div class="progress-bar progress-bar-{0}" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" style="width: 0%;"></div>' +
          '</div>' +
          '<a href="{3}" target="{4}" data-notify="url"></a>' +
          '</div>'
      });

  }


  function sphinxCarroVariables() {
    let ret = {};
    ret.carro = {};
    ret.carro.normal = { id: '.cart-section', items: '.cart-section .cart-table tbody'};
    ret.carro.checkout = { id: '.checkout-page', items: '.checkout-details .qty', totals: '.checkout-details .sub-total'};
    ret.carro.mini = { id: '#cart_side', count: '.item-count-contain', items: '#cart_side .cart_product', totals: '#cart_side .cart_total', total: '<div class="buttons mt-2">  <a href="/carro" class="btn btn-solid btn-sm bg-secondary me-2">Ver Carro</a>     <a href="/carro/checkout" class="btn btn-solid btn-sm bg-danger">Comprar</a>     </div>' };
    ret.carro.courier = { id: '.courier-box ul', panel: '.courier-box', items: '.courier-box ul' };
    return ret;
  }

  function sphinxFormOlvido() {
    let ret = {};
    ret.form = "#formulario-olvido";
    ret.seccion = ret.form + " .form-group";
    ret.mensaje = ret.form + " .form-messege";
    return ret;
  }

  function sphinxFormRegistro() {
    let ret = {};
    ret.form = "#formulario-registro";
    ret.seccion = ret.form + " .form-group";
    ret.mensaje = ret.form + " .form-messege";
    return ret;
  }

  function sphinxShopFiltro() {
    let ret = {};
    ret.titulo = ".shop_title h1";
    ret.divProductos = ".shop_toolbar_wrapper";
    ret.mensaje = ".page_mensaje div";
    ret.paginacion = ".pagination";
  
    ret.totales = [".search-count h5", ".product-search-count-bottom h5"];
    ret.productos = ".product-wrapper-grid .row";
    ret.filtros = "#filtroShop";
    ret.filtrosItem = "#filtroShop .collection-collapse-block";
    ret.getCaluga = function (p, viewMode) {
      return $("<div/>").addClass("col-xl-3").addClass("col-md-4").addClass("col-6").addClass("col-grid-box")
         .append(WebSphinxFiltro.dibujaCaluga(p));
    };
    ret.postCaluga = function () {
      feather.replace();
      $('.collapse-block-title').on('click', function (e) {
        e.preventDefault;
        var speed = 300;
        var thisItem = $(this).parent(),
          nextLevel = $(this).next('.collection-collapse-block-content');
        if (thisItem.hasClass('open')) {
          thisItem.removeClass('open');
          nextLevel.slideUp(speed);
        }
        else {
          thisItem.addClass('open');
          nextLevel.slideDown(speed);
        }
      });
    };
    return ret;
  }

  function sphinxMiCuenta() {
    let param = {};
    param.frmDatos = "#formulario-datos";
    param.frmDatosMensaje = param.frmDatos + " .form-messege";

    param.frmDireccion = "#formulario-direccion";
    param.frmDireccionMensaje = param.frmDireccion + " .form-messege";

    param.frmClave = "#formulario-password";
    param.frmClaveMensaje = param.frmClave + " .form-messege";

    param.tipoDocumento = "#formulario-datos select[name='documento']";
    param.giro = ["#formulario-datos label[for='giro']", "#formulario-datos :input[name='giro']"];

    param.orden = "#account-orders .table";
    param.ordenMensaje = "#orders .form-messege";
    param.ordenPaginacion = "#account-orders .pagination ul";

    return param;
  }

// MiCuenta

(function ($) {
  "use strict";

  $(".box-address").hide();

  $(".box-menu ul li").each(function () {
    let obj = $(this);
    if (typeof obj.attr("tab") == "undefined") return;
    if (obj.hasClass("active")) {
      $("."+obj.attr("tab")).show();
    } else {
      $("."+obj.attr("tab")).hide();
    }
    obj.click(function () {
      $(".box-menu ul li").each(function () {
        let obj = $(this);
        $(this).removeClass("active");
        $("."+obj.attr("tab")).hide();
      });
      let obj = $(this);
      obj.addClass("active");
      $("."+obj.attr("tab")).show();
    });
  });

})(jQuery);

// ============================================================================
// MOCK DEL CARRO PARA DESARROLLO LOCAL
// ============================================================================
// Este código intercepta las peticiones al carro y las maneja localmente
// usando localStorage, permitiendo trabajar sin servidor backend

(function() {
  'use strict';
  
  // Verificar si estamos en local (sin servidor)
  const isLocalMode = window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1' || 
                      window.location.hostname === '' ||
                      window.location.protocol === 'file:';
  
  if (!isLocalMode) {
    return; // No hacer nada si no estamos en local
  }
  
  const STORAGE_KEY = 'sandos_carro_local';
  
  // Función para obtener el carro desde localStorage
  function getLocalCarro() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error al leer carro local:', e);
    }
    // Carro vacío por defecto
    return {
      productos: [],
      count: 0,
      neto: 0,
      iva: 0,
      total: 0,
      despacho: 0,
      recargo: 0
    };
  }
  
  // Función para guardar el carro en localStorage
  function saveLocalCarro(carro) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(carro));
    } catch (e) {
      console.error('Error al guardar carro local:', e);
    }
  }
  
  // Función para calcular totales del carro
  function calcularTotales(carro) {
    let neto = 0;
    let count = 0;
    
    carro.productos.forEach(function(producto) {
      const cantidad = parseInt(producto.cantidad) || 0;
      const precio = parseFloat(producto.precio) || 0;
      const total = cantidad * precio;
      producto.total = total;
      neto += total;
      count += cantidad;
    });
    
    carro.neto = neto;
    carro.iva = Math.round(neto * 0.19); // IVA 19%
    carro.total = neto + carro.iva + (carro.despacho || 0) + (carro.recargo || 0);
    carro.count = count;
    
    return carro;
  }
  
  // Función para obtener información del producto desde la página
  function getProductoInfo(idProducto) {
    // Intentar obtener información del producto desde el DOM
    const button = document.querySelector('[prod="' + idProducto + '"]');
    if (button) {
      const container = button.closest('.product-right') || button.closest('.product-details') || button.closest('form');
      if (container) {
        const nombreEl = container.querySelector('h2, h3, h4, .product-name, [data-product-name]');
        const precioEl = container.querySelector('.price, .product-price, [data-product-price]');
        const fotoEl = container.querySelector('img[src*="fotos"], .product-img img, .product-image img');
        
        let nombre = nombreEl ? nombreEl.textContent.trim() : 'Producto ' + idProducto;
        let precio = 0;
        let foto = fotoEl ? fotoEl.src : '/fotos/nodisponible.png';
        
        if (precioEl) {
          const precioText = precioEl.textContent.replace(/[^0-9]/g, '');
          precio = parseInt(precioText) || 0;
        }
        
        return {
          id_producto: idProducto,
          nombre: nombre,
          precio: precio || 10000, // Precio por defecto si no se encuentra
          foto: foto,
          fotoMini: foto,
          url: window.location.pathname,
          codigo: 'SKU-' + idProducto,
          cantidad: 1,
          api: 0,
          oferta: false
        };
      }
    }
    
    // Valores por defecto si no se encuentra información
    return {
      id_producto: idProducto,
      nombre: 'Producto ' + idProducto,
      precio: 10000,
      foto: '/fotos/nodisponible.png',
      fotoMini: '/fotos/nodisponible.png',
      url: window.location.pathname,
      codigo: 'SKU-' + idProducto,
      cantidad: 1,
      api: 0,
      oferta: false
    };
  }
  
  // Interceptar métodos de WebAxios directamente
  const originalSendPOST = WebAxios.sendPOST;
  const originalSendPUT = WebAxios.sendPUT;
  const originalSendDELETE = WebAxios.sendDELETE;
  const originalSendGET = WebAxios.sendGET;
  
  WebAxios.sendPOST = function(url, data, divError, silent) {
    if (url && url.includes('/servicio/carro')) {
      return handleCarroRequest('post', url, data, divError, silent);
    }
    return originalSendPOST.call(this, url, data, divError, silent);
  };
  
  WebAxios.sendPUT = function(url, data, divError, silent) {
    if (url && url.includes('/servicio/carro')) {
      return handleCarroRequest('put', url, data, divError, silent);
    }
    return originalSendPUT.call(this, url, data, divError, silent);
  };
  
  WebAxios.sendDELETE = function(url, data, divError, silent) {
    if (url && url.includes('/servicio/carro')) {
      // Para DELETE, data puede venir como segundo parámetro o en el body
      const deleteData = data || {};
      return handleCarroRequest('delete', url, deleteData, divError, silent);
    }
    return originalSendDELETE.call(this, url, data, divError, silent);
  };
  
  WebAxios.sendGET = function(url, data, divError, silent) {
    if (url && url.includes('/servicio/carro')) {
      return handleCarroRequest('get', url, data, divError, silent);
    }
    return originalSendGET.call(this, url, data, divError, silent);
  };
  
  // Función para manejar las peticiones al carro
  function handleCarroRequest(method, url, data, divError, silent) {
    // data puede ser un objeto o params según el método
    const requestData = data || {};
    
    let carro = getLocalCarro();
    let responseData = {
      codigo: 0,
      mensaje: 'OK',
      resultado: null
    };
    
    // POST - Agregar producto
    if (method === 'post' && requestData.accion === 'agrega' && requestData.id_producto) {
      const idProducto = parseInt(requestData.id_producto);
      const cantidad = parseInt(requestData.cantidad) || 1;
      
      // Buscar si el producto ya existe
      let productoExistente = null;
      for (let i = 0; i < carro.productos.length; i++) {
        if (carro.productos[i].id_producto === idProducto) {
          productoExistente = carro.productos[i];
          break;
        }
      }
      
      if (productoExistente) {
        // Actualizar cantidad
        productoExistente.cantidad += cantidad;
      } else {
        // Agregar nuevo producto
        const productoInfo = getProductoInfo(idProducto);
        productoInfo.cantidad = cantidad;
        carro.productos.push(productoInfo);
      }
      
      carro = calcularTotales(carro);
      saveLocalCarro(carro);
      responseData.resultado = carro;
    }
    // PUT - Actualizar cantidad
    else if (method === 'put' && requestData.id_producto && requestData.cantidad !== undefined) {
      const idProducto = parseInt(requestData.id_producto);
      const cantidad = parseInt(requestData.cantidad) || 0;
      
      if (cantidad <= 0) {
        // Eliminar producto
        carro.productos = carro.productos.filter(function(p) {
          return p.id_producto !== idProducto;
        });
      } else {
        // Actualizar cantidad
        for (let i = 0; i < carro.productos.length; i++) {
          if (carro.productos[i].id_producto === idProducto) {
            carro.productos[i].cantidad = cantidad;
            break;
          }
        }
      }
      
      carro = calcularTotales(carro);
      saveLocalCarro(carro);
      responseData.resultado = carro;
    }
    // DELETE - Eliminar producto o limpiar carro
    else if (method === 'delete') {
      if (requestData && requestData.id_producto) {
        // Eliminar un producto específico
        const idProducto = parseInt(requestData.id_producto);
        carro.productos = carro.productos.filter(function(p) {
          return p.id_producto !== idProducto;
        });
      } else if (url.includes('/todo')) {
        // Limpiar todo el carro
        carro.productos = [];
      }
      
      carro = calcularTotales(carro);
      saveLocalCarro(carro);
      responseData.resultado = carro;
    }
    // GET - Obtener carro
    else if (method === 'get') {
      responseData.resultado = carro;
    }
    // POST - Otras acciones (checkout, etc.)
    else if (method === 'post') {
      // Para otras acciones, simplemente devolver el carro actual
      responseData.resultado = carro;
    }
    
    // Crear respuesta simulada compatible con WebAxios
    const mockResponse = {
      data: responseData,
      status: 200,
      statusText: 'OK',
      headers: {},
      divError: divError,
      isOK: function() {
        return this.data.codigo === 0;
      }
    };
    
    // Simular delay de red y procesar con WebAxios.error si es necesario
    return new Promise(function(resolve) {
      setTimeout(function() {
        // Procesar error si hay
        if (typeof WebAxios !== 'undefined' && typeof WebAxios.error === 'function') {
          WebAxios.error(mockResponse);
        }
        resolve(mockResponse);
      }, 100);
    });
  }
  
  // Cargar carro inicial al cargar la página
  function initCarroLocal() {
    const carro = getLocalCarro();
    if (carro.count > 0 && typeof WebCarro !== 'undefined' && typeof WebCarro.dibuja === 'function') {
      const mockResp = {
        data: {
          codigo: 0,
          mensaje: 'OK',
          resultado: carro
        },
        isOK: function() { return this.data.codigo === 0; }
      };
      // Esperar un poco para que WebCarro esté listo
      setTimeout(function() {
        WebCarro.dibuja(mockResp);
      }, 500);
    }
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCarroLocal);
  } else {
    setTimeout(initCarroLocal, 500);
  }
  
  console.log('✅ Mock del carro activado para desarrollo local');
})();

