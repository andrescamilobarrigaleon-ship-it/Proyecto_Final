const $=s=>document.querySelector(s);
const LS={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch{return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const base=document.body.dataset.base||"";
const pg=document.body.dataset.page;
const IVA=0.19;
const fmt=n=>"$"+Number(n).toLocaleString("es-CO");

function portada(l){
  if(l.img) return base+"static/img/portadas/"+l.img;
  const t=l.titulo.length>28?l.titulo.slice(0,26)+"…":l.titulo;
  return "data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 280'><rect width='200' height='280' fill='${l.color}'/><rect x='14' y='14' width='172' height='252' fill='none' stroke='#E3B778' stroke-width='2'/><text x='100' y='130' fill='#fff' font-family='Georgia' font-size='16' text-anchor='middle'>${t}</text><text x='100' y='230' fill='#E3B778' font-family='Georgia' font-size='12' text-anchor='middle'>${l.autor}</text></svg>`);
}

function nav(){
  const u=LS.get("sesion",null);
  const n=LS.get("carrito",[]).reduce((a,i)=>a+i.cant,0);
  $("#nav").innerHTML=`<nav class="navbar navbar-expand-lg navbar-dark nav-lb fixed-top"><div class="container">
  <a class="navbar-brand" href="${base}index_car.html">Librería Marginalia</a>
  <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Menú"><span class="navbar-toggler-icon"></span></button>
  <div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto align-items-lg-center">
   <li class="nav-item"><a class="nav-link" href="${base}index_car.html">Inicio</a></li>
   <li class="nav-item"><a class="nav-link" href="${base}catalogo.html">Catálogo</a></li>
   <li class="nav-item"><a class="nav-link" href="${base}carrito.html">Carrito <span class="badge badge-cart">${n}</span></a></li>
   ${u?`<li class="nav-item"><span class="nav-link">Hola, ${u.nombre}</span></li><li class="nav-item"><a class="nav-link" href="#" id="salir">Salir</a></li>`
      :`<li class="nav-item"><a class="nav-link" href="${base}acceso.html">Ingresar</a></li>`}
  </ul></div></div></nav>`;
  const s=$("#salir"); if(s) s.onclick=e=>{e.preventDefault();localStorage.removeItem("sesion");location.href=base+"index_car.html"};
}

function aviso(t){const d=document.createElement("div");d.className="toast-lb";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2000)}

function agregar(id){
  const c=LS.get("carrito",[]);const it=c.find(i=>i.id===id);
  if(it)it.cant++;else c.push({id,cant:1});
  LS.set("carrito",c);nav();aviso("Libro agregado al carrito");
}
function cambiar(id,d){
  let c=LS.get("carrito",[]);const it=c.find(i=>i.id===id);if(!it)return;
  it.cant+=d;if(it.cant<1)c=c.filter(i=>i.id!==id);
  LS.set("carrito",c);nav();pintarCarrito();
}
function quitar(id){LS.set("carrito",LS.get("carrito",[]).filter(i=>i.id!==id));nav();pintarCarrito()}
function totales(){
  const sub=LS.get("carrito",[]).reduce((a,i)=>a+LIBROS.find(l=>l.id===i.id).precio*i.cant,0);
  const iva=Math.round(sub*IVA);return{sub,iva,total:sub+iva};
}
function pintarCarrito(){
  const c=LS.get("carrito",[]);const cont=$("#carrito");
  if(!c.length){cont.innerHTML=`<div class="alert alert-secondary">Tu carrito está vacío. <a href="catalogo.html">Elige tu próximo libro</a>.</div>`;return}
  const t=totales();
  cont.innerHTML=`<div class="table-responsive"><table class="table tabla-lb align-middle"><thead><tr><th>Libro</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead><tbody>`+
  c.map(i=>{const l=LIBROS.find(x=>x.id===i.id);return `<tr><td><img src="${portada(l)}" width="40" class="me-2" alt="">${l.titulo}</td><td>${fmt(l.precio)}</td>
  <td><button class="btn btn-sm btn-outline-dark" onclick="cambiar(${l.id},-1)">−</button> <strong class="mx-2">${i.cant}</strong> <button class="btn btn-sm btn-outline-dark" onclick="cambiar(${l.id},1)">+</button></td>
  <td>${fmt(l.precio*i.cant)}</td><td><button class="btn btn-sm btn-outline-danger" onclick="quitar(${l.id})">Quitar</button></td></tr>`}).join("")+
  `</tbody></table></div><div class="text-end"><p>Subtotal: ${fmt(t.sub)}<br>IVA (19%): ${fmt(t.iva)}<br><strong class="fs-4">Total: ${fmt(t.total)}</strong></p>
  <button class="btn btn-outline-dark me-2" onclick="LS.set('carrito',[]);nav();pintarCarrito()">Vaciar</button>
  <a href="factura.html" class="btn btn-brass">Finalizar compra</a></div>`;
}

const card=l=>`<div class="col-6 col-md-4 col-lg-3"><div class="card libro h-100"><img src="${portada(l)}" class="card-img-top" alt="Portada de ${l.titulo}">
<div class="card-body d-flex flex-column"><span class="badge bg-dark align-self-start mb-1">${l.cat}</span><h6>${l.titulo}</h6><small class="text-muted">${l.autor}</small>
<strong class="my-2">${fmt(l.precio)}</strong><button class="btn btn-brass mt-auto" onclick="agregar(${l.id})">Agregar al carrito</button></div></div></div>`;
function pintarCatalogo(){
  const q=$("#buscar").value.toLowerCase(),c=$("#categoria").value;
  const r=LIBROS.filter(l=>(c==="todas"||l.cat===c)&&(l.titulo+l.autor).toLowerCase().includes(q));
  $("#lista").innerHTML=r.length?r.map(card).join(""):`<p class="text-muted">No hay libros con ese filtro. Prueba con otro título o categoría.</p>`;
}

function slider(){
  const s=document.querySelectorAll(".slide");if(!s.length)return;let i=0;
  const ir=n=>{s[i].classList.remove("on");i=(n+s.length)%s.length;s[i].classList.add("on")};
  $("#prev").onclick=()=>ir(i-1);$("#next").onclick=()=>ir(i+1);
  setInterval(()=>ir(i+1),4000);
}

function acceso(){
  $("#frmRegistro").onsubmit=e=>{e.preventDefault();
    const us=LS.get("usuarios",[]),correo=$("#rCorreo").value.trim().toLowerCase();
    if(us.some(u=>u.correo===correo)){$("#msgR").innerHTML=`<div class="alert alert-danger">Ese correo ya está registrado. Ingresa desde la otra pestaña.</div>`;return}
    us.push({nombre:$("#rNombre").value.trim(),correo,clave:$("#rClave").value});LS.set("usuarios",us);
    $("#msgR").innerHTML=`<div class="alert alert-success">Cuenta creada. Ya puedes ingresar.</div>`;e.target.reset();
  };
  $("#frmLogin").onsubmit=e=>{e.preventDefault();
    const u=LS.get("usuarios",[]).find(x=>x.correo===$("#lCorreo").value.trim().toLowerCase()&&x.clave===$("#lClave").value);
    if(!u){$("#msgL").innerHTML=`<div class="alert alert-danger">Correo o contraseña incorrectos.</div>`;return}
    LS.set("sesion",{nombre:u.nombre,correo:u.correo});location.href="catalogo.html";
  };
}

function factura(){
  const c=LS.get("carrito",[]),u=LS.get("sesion",null);
  if(u){$("#fNombre").value=u.nombre;$("#fCorreo").value=u.correo}
  if(!c.length){$("#zonaForm").innerHTML=`<div class="alert alert-secondary">No hay libros en el carrito. <a href="catalogo.html">Ir al catálogo</a>.</div>`}
  $("#frmFactura").onsubmit=e=>{e.preventDefault();
    const ventas=LS.get("ventas",[]),t=totales();
    const v={num:String(ventas.length+1).padStart(4,"0"),fecha:new Date().toLocaleString("es-CO"),
      cliente:$("#fNombre").value,doc:$("#fDoc").value,correo:$("#fCorreo").value,dir:$("#fDir").value,pago:$("#fPago").value,
      items:c.map(i=>{const l=LIBROS.find(x=>x.id===i.id);return{titulo:l.titulo,precio:l.precio,cant:i.cant}}),...t};
    ventas.push(v);LS.set("ventas",ventas);LS.set("carrito",[]);nav();mostrarFactura(v);
  };
}
function mostrarFactura(v){
  $("#zonaForm").style.display="none";
  $("#resultado").innerHTML=`<div class="factura"><h3>Factura de venta N.º ${v.num}</h3><p class="mb-1">Librería Marginalia · ${v.fecha}</p>
  <p><strong>Cliente:</strong> ${v.cliente} (${v.doc})<br><strong>Correo:</strong> ${v.correo}<br><strong>Envío a:</strong> ${v.dir}<br><strong>Pago:</strong> ${v.pago}</p>
  <div class="table-responsive"><table class="table tabla-lb"><thead><tr><th>Libro</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>`+
  v.items.map(i=>`<tr><td>${i.titulo}</td><td>${i.cant}</td><td>${fmt(i.precio)}</td><td>${fmt(i.precio*i.cant)}</td></tr>`).join("")+
  `</tbody></table></div><p class="text-end">Subtotal: ${fmt(v.sub)}<br>IVA: ${fmt(v.iva)}<br><strong class="fs-4">Total: ${fmt(v.total)}</strong></p></div>
  <div class="text-end mt-3 no-print"><button class="btn btn-brass" onclick="window.print()">Imprimir factura</button> <a class="btn btn-outline-dark" href="catalogo.html">Seguir comprando</a></div>`;
}

nav();
if(pg==="inicio"){slider();$("#destacados").innerHTML=LIBROS.slice(0,4).map(card).join("")}
if(pg==="catalogo"){$("#buscar").oninput=pintarCatalogo;$("#categoria").onchange=pintarCatalogo;pintarCatalogo()}
if(pg==="carrito")pintarCarrito();
if(pg==="acceso")acceso();
if(pg==="factura")factura();
