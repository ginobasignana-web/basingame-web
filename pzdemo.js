/* ───────────────────────────────────────────────────────────────────────────
   LA PIZARRA DE PRUEBA DE LA WEB

   Gino, mirando la primera version: «el demo cuando moves las cosas no anda
   bien, se ve mal, tendria que ser una mini representacion de lo que es el
   programa, tienes que mejorar eso para que ande igual».

   Tenia razon y el problema era de fondo: la primera version REDIBUJABA el
   trazo por su cuenta. Un pase parecido no sirve, porque lo que el visitante
   esta evaluando en una demo es justamente si el dibujo es bueno. Y dos
   dibujos que tienen que coincidir es la forma mas segura de que dejen de
   coincidir en cuanto uno de los dos se toque.

   Asi que esta version NO redibuja nada: trae el motor del Playbook tal cual.
   El bloque de abajo sale de apps/pizarra/BASINGAME_Playbook.html, sacado por
   scripts/sacar_motor.py siguiendo las dependencias desde renderCourt. Son
   las mismas funciones, los mismos numeros, las mismas tres canchas. La onda
   del dribbling, la punta maciza de la flecha, el hand off que no gira, la
   zona sin pintar: todo lo que se corrigio en el producto, mirando la
   referencia, esta aca sin volver a escribirlo.

   NO SE EDITA ESTE ARCHIVO A MANO: se corrige el Playbook y se vuelve a
   sacar. Una correccion escrita aca se pierde en la proxima sacada y, peor,
   mientras tanto hace que la demo mienta sobre el producto.

   Lo unico propio es la capa de arriba: la barra, los tres cuadros, el
   reproducir y las tres salidas. La demo NO trae la biblioteca, ni los
   sistemas cargados, ni el link al jugador, ni el PDF con encabezado y
   escudo. Eso es el producto.

   Las salidas se pueden usar UNA VEZ cada una -lo pidio asi Gino-: alcanza
   para ver que el archivo sale de verdad y no convierte la demo en el
   programa gratis.
   ─────────────────────────────────────────────────────────────────────────── */
(function(){
'use strict';
var raiz = document.getElementById('pzdemo');
if(!raiz) return;

/* ── lo que el motor del Playbook espera encontrar afuera ──
   La demo no guarda nada: LS devuelve siempre el valor por defecto y no
   escribe. Una pizarra de muestra que se acuerda de lo que toco el visitante
   anterior seria un defecto, no una ventaja. */
var L=28, W=15, M=1.9, R=0.72;
var OID=['o1','o2','o3','o4','o5'], DID=['d1','d2','d3','d4','d5'];
var POS=['PG','SG','SF','PF','C'], ZK=['tri','rec','cir'];
var SHP=['n','c','cn','cp','t','tn','s','sn','x'];
var ATT=[[9.5,7.5],[7.5,12.5],[7.5,2.5],[4.8,5.2],[4.8,9.8]];
var UID=0, CURSKIN='bn', LANG='es';
var ST={cur:null, fr:0, plays:[], sel:[], selStroke:null, selZ:null,
        place:null, poly:null, tool:'mover', bn:false};
var LS={get:function(k,d){return d;}, set:function(){}};
function lang(){return 'es';}
function t(k){return {saved:'guardado'}[k]||k;}
function defOf(a){return [a[0]-1.3, a[1]+(7.5-a[1])*.12];}
function toast(){}

/* ═════ EL MOTOR DEL PLAYBOOK — copia generada, no editar ═════ */
function ballSVG(v,xy,sel,int,bn,bid){var q=v.s(xy[0],xy[1]),bf=bn?'#fff':'#f59e0b',bs=bn?'#000':'#7c2d12';
  return '<g data-id="'+(bid||'b')+'" transform="translate('+r2(q[0])+' '+r2(q[1])+')" style="cursor:'+(int?'grab':'default')+'">'+(sel?'<circle r=".7" fill="none" stroke="#f59e0b" stroke-width=".06" stroke-dasharray=".2 .15"/>':'')+'<circle r=".4" fill="'+bf+'" stroke="'+bs+'" stroke-width=".06"/><path d="M-.4 0H.4M0 -.4V.4M-.28 -.28Q0 0 -.28 .28M.28 -.28Q0 0 .28 .28" fill="none" stroke="'+bs+'" stroke-width=".05"/></g>';}

function chaikin(P,n){for(var k=0;k<n;k++){if(P.length<3)break;var Q=[P[0]];for(var i=0;i<P.length-1;i++){var a=P[i],b=P[i+1];Q.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]]);}Q.push(P[P.length-1]);P=Q;}return P;}

function clone(o){return JSON.parse(JSON.stringify(o));}

function courtEls(skin){
  var P=skinP(skin),h=halfLines(P),u=++UID;
  var s='<rect x="0" y="0" width="28" height="15" fill="'+P.fl+'"/>';
  /* LAS TABLAS CORREN A LO LARGO DE LA CANCHA, no a lo ancho. Las mias
     cruzaban de lado a lado y en media cancha -que se dibuja girada- salian
     atravesadas. Gino: «el parque tuyo esta transversal y el otro esta
     perpendicular». Medido en la captura de la referencia: la variacion entre
     columnas es de 6 a 10 veces la que hay entre filas, o sea tablas
     verticales en pantalla, que es lo que da una media cancha girada si las
     tablas van a lo largo. Un solo cambio de eje arregla las dos vistas y
     ademas es como es un piso de verdad.
     La tabla mide .115 -ahi medi las juntas de su captura, no las de .42 que
     tenia- y el patron agrupa ocho con tonos distintos, asi la madera no se
     lee como un rayado regular. */
  if(P.par){
    /* Los tonos salen de la captura, no de la intuicion: ahi la variacion entre
       columnas da una desviacion de 2,5 a 6,5 sobre 255, menos del 3%. Al doble
       la madera se leia rayada y se comia la atencion que va a las lineas. */
    var tb='',ton=[.022,.05,.015,.065,.03,.042,.018,.055];
    for(var k=0;k<8;k++)tb+='<path d="M0 '+r2(k*.115+.0575)+'H28" stroke="rgba(120,78,36,'+ton[k]+')" stroke-width=".115"/>';
    tb+='<path d="M0 0H28" stroke="rgba(104,64,28,.10)" stroke-width=".022"/>';
    s+='<defs><pattern id="pzmad'+u+'" width="28" height=".92" patternUnits="userSpaceOnUse">'+tb+'</pattern></defs>'+
       '<rect x="0" y="0" width="28" height="15" fill="url(#pzmad'+u+')"/>';
  }
  s+='<rect x="0" y="0" width="28" height="15" fill="none" stroke="'+P.ln+'" stroke-width=".09"/>'+
     '<path d="M14 0V15" stroke="'+P.ln+'" stroke-width=".07"/><circle cx="14" cy="7.5" r="1.8" fill="none" stroke="'+P.ln+'" stroke-width=".07"/>';
  return s+'<g>'+h+'</g><g transform="rotate(180 14 7.5)">'+h+'</g>';
}

function cropAR(p){var m=p.cancha==='full',cp=.12;return m?(L+2*cp)/(W+2*cp):(W+2*cp)/(L/2+2*cp);}

function cur(){return ST.plays.filter(function(p){return p.id===ST.cur;})[0]||null;}

function curvar(st,P){
  if(!st||!st.curva||P.length<3)return P;
  /* CATMULL-ROM, NO CHAIKIN. Con chaikin la curva «parece trazada a mano, toda
     movida» -lo dijo Gino-: sobre tres puntos deja nueve, y los quiebres de la
     poligonal se siguen viendo. Catmull-Rom PASA por los puntos dados y entre
     dos de ellos va por una cubica, que es la curva que dibuja la referencia. Se
     devuelven puntos y no un path, porque despues vienen el zigzag del
     dribbling, el recorte de la animacion y el angulo de la punta. */
  var Q=[],N=14,i,j;
  for(i=0;i<P.length-1;i++){
    var p0=P[i-1]||P[0],p1=P[i],p2=P[i+1],p3=P[i+2]||P[P.length-1];
    for(j=0;j<N;j++){var u=j/N,u2=u*u,u3=u2*u;
      Q.push([.5*(2*p1[0]+(-p0[0]+p2[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*u3),
              .5*(2*p1[1]+(-p0[1]+p2[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*u3)]);}}
  Q.push(P[P.length-1]);return Q;}

function cut(P,f){if(f>=1)return P;var tot=plen(P)*f,d=0,Q=[P[0]];for(var i=1;i<P.length;i++){var s=dist(P[i-1],P[i]);if(d+s>=tot){var k=s?(tot-d)/s:0;Q.push([lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k)]);return Q;}Q.push(P[i]);d+=s;}return Q;}

function cutEnd(P,d){
  if(d<=0||P.length<2)return P;
  var tot=0,i;for(i=1;i<P.length;i++)tot+=dist(P[i-1],P[i]);
  if(tot<=d*1.7)return P;
  var obj=tot-d,acc=0,Q=[P[0]];
  for(i=1;i<P.length;i++){var a=P[i-1],b=P[i],sl=dist(a,b);
    if(acc+sl>=obj){var r=(obj-acc)/sl;Q.push([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]);return Q;}
    Q.push(b);acc+=sl;}
  return Q;}

function defaultFrame(tipo,pl){
  var A=ATT.map(function(a){return a.slice();}),D=A.map(defOf);
  return tipo==='def'?mkFrame(D,A,'d1',[],'',pl):mkFrame(A,D,'o1',[],'',pl);
}

function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}

function drawCourt(){var p=cur(),b=$('#pz-court');if(!p||!b)return;b.className='pz-courtbox'+(p.cancha==='half'?' half':'')+(ST.place?' placing':'');b.innerHTML=renderCourt(p,ST.fr,{int:true,sel:ST.sel,selStroke:ST.selStroke});syncCurva(p);if(ST.poly)polyPrev();var u=$('#pz-saved');if(u&&!u.textContent)u.textContent=t('saved');}

function ease(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;}

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clone(o){return JSON.parse(JSON.stringify(o));}
function slug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function r2(n){return Math.round(n*100)/100;}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function lerp(a,b,k){return a+(b-a)*k;}
function ease(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;}
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}};
function $(s,r){return (r||document).querySelector(s);}

/* ═══ vista: coordenadas canónicas en metros (X largo 0..28, Y ancho 0..15, aros a X=1.575 y X=26.425) ═══ */
function mkView(p){
  var m=p.cancha==='full'?'full':(p.lado==='R'?'R':'L'),v={m:m};
  if(m==='full'){v.x=-M;v.y=-M;v.w=L+2*M;v.h=W+2*M;v.s=function(X,Y){return [X,Y];};v.c=function(a,b){return [a,b];};v.tf='';}
  /* MEDIA CANCHA ES HASTA EL MEDIO CAMPO. Mostraba L/2 + M, o sea 1,9 m
     pasando la linea, y como el circulo central tiene radio 1,8 se veia
     ENTERO: parecia media cancha y un pedazo de la otra. En una pizarra de
     verdad -la referencia que eligio Gino- el corte es la
     linea y del circulo se ve la mitad. El alto de la vista pasa de L/2+2*M
     a L/2+M (margen de este lado, nada del otro) y el recorte termina en
     L/2 en vez de L/2+6. */
  else if(m==='L'){v.x=-M;v.y=-M;v.w=W+2*M;v.h=L/2+M;v.s=function(X,Y){return [Y,X];};v.c=function(a,b){return [b,a];};v.tf='matrix(0 1 1 0 0 0)';v.clip=[-6,-6,L/2+.04,W+12];}
  else{v.x=-M;v.y=-M;v.w=W+2*M;v.h=L/2+M;v.s=function(X,Y){return [W-Y,L-X];};v.c=function(a,b){return [L-b,W-a];};v.tf='matrix(0 -1 -1 0 15 28)';v.clip=[L/2-.04,-6,L+6,W+12];}
  return v;
}
function holderPos(v,xy){var s=v.s(xy[0],xy[1]);return v.c(s[0]+.62,s[1]-.62);}

/* ═══ cancha FIBA 28×15 m ═══ */
var CURSKIN='dark';
function skinP(skin){
  /* LA ZONA NO SE PINTA. Es el cambio que mas se nota de los tres y el que
     pidio Gino mirando la referencia: una pizarra de tactica dibuja la zona con su
     contorno, como la cancha de verdad, y el relleno solo le roba atencion a
     las fichas y a los trazos, que son el contenido. */
  if(skin==='bn')return {fl:'#ffffff',ln:'#111111',pt:'transparent',out:'#ffffff',bb:'#111111',tx:'#000000',tl:'#ffffff',df:'#ffffff',ms:'#000000',par:false,bn:true,tinta:'#111111'};
  if(skin==='light')return {fl:'#f8f9fb',ln:'#8a97a8',pt:'transparent',out:'#e5e8ee',bb:'#475569',tx:'#0f172a',tl:'#ffffff',df:'#ffffff',ms:'rgba(15,23,42,.35)',par:false};
  /* PARQUET CLARO. El de antes era un marron medio que se comia las lineas
     blancas; el de una cancha filmada -y el de la referencia- es una madera
     bastante mas clara, y ahi el blanco corta. */
  /* LA MADERA SALE MEDIDA DE LA REFERENCIA, no elegida a ojo: se leyo su captura
     pixel por pixel y la madera promedia #e6c090 -la de antes, #dcb98c, era
     mas apagada-. La zona da #e9c595 ahi tambien: misma madera, sin pintar. */
  /* SOBRE PARQUET SE DIBUJA EN NEGRO, no en el color del ataque. Es lo que
pidio Gino mirando la referencia: lineas de cancha blancas, y jugadores y
trazos negros. Medido en su captura: las lineas dan #ffffff puro, los
trazos #000000 y el tablero #9f0f05, un rojo oscuro -el gris de antes no
existe ahi-. El color elegido no se pierde: sigue guardado y vuelve a
verse en Oscura, que es el modo que lo muestra. */
/* EL FUERA DE BANDA ES CASI LA MISMA MADERA. Medido en su captura: #e1bc8b
   contra #e5bf8e de la cancha. El #c49a67 que tenia era un marco oscuro que
   ahi no existe. */
if(skin==='parq')return {fl:'#e6c090',ln:'#ffffff',pt:'transparent',out:'#dcb684',bb:'#9f0f05',tx:'#f1f5f9',tl:'#0b1220',df:'#0e1727',ms:'rgba(255,255,255,.55)',par:true,tinta:'#111111'};
  return {fl:'#111a2b',ln:'#53678a',pt:'transparent',out:'#0a111e',bb:'#e5e7eb',tx:'#f1f5f9',tl:'#0b1220',df:'#0e1727',ms:'rgba(255,255,255,.55)',par:false};
}
/* Las marcas de rebote de los dos lados de la zona. */
function mrk(P){
/* NO SON TODAS IGUALES: Gino lo vio -«hay lineas mas largas y otras mas
     cortitas»-. Medidas en la captura, las dos primeras dan .07 y .08 de
     alto y las tres siguientes .12. Es la zona neutral: las dos de abajo
     marcan el primer espacio, que es mas corto. */
  var o='',M=[[2.00,.07],[2.30,.08],[3.21,.12],[4.17,.12],[5.14,.12]];
  for(var i=0;i<M.length;i++){var x=M[i][0],g=M[i][1];
    o+='M'+x+' 4.84h'+g+'v.21h-'+g+'zM'+x+' 9.95h'+g+'v.21h-'+g+'z';}
  return '<path d="'+o+'" fill="'+P.ln+'" stroke="none"/>';
}
function halfLines(P){
  /* .08 es el grosor medido en la captura: sus lineas dan de 6 a 7 px con una
   escala de 76,9 px por metro. */
  var o='stroke="'+P.ln+'" stroke-width=".08" fill="none" stroke-linecap="round"';
  return '<rect x="0" y="5.05" width="5.8" height="4.9" fill="'+P.pt+'" stroke="none"/>'+
  '<path d="M0 5.05H5.8V9.95H0" '+o+'/>'+
  '<path d="M5.8 5.7A1.8 1.8 0 0 1 5.8 9.3" '+o+'/>'+
  /* EL CIRCULO DE TIROS LIBRES VA ENTERO. El reglamento lo dibuja punteado
     del lado de la zona, pero la referencia que eligio Gino lo traza continuo
     y el pidio la misma cancha. */
  '<path d="M5.8 5.7A1.8 1.8 0 0 0 5.8 9.3" '+o+'/>'+
  '<path d="M0 .9H2.99A6.75 6.75 0 0 1 2.99 14.1H0" '+o+'/>'+
  /* EL NO-CARGAR VA SIN PATAS. Tenia dos rectas subiendo desde la linea de
     fondo hasta el aro y el conjunto quedaba como una U grande: es lo que
     Gino no quiso. Medido en la referencia, ahi el arco aparece recien a
     1,85 m del fondo y antes no hay nada, o sea es solo el semicirculo.
     El radio tambien sale de ahi: a 1,85 del fondo sus bordes estan a 1,26
     del aro, que es lo que da un radio de 1,30 centrado en el aro. */
  '<path d="M1.575 6.2A1.3 1.3 0 0 1 1.575 8.8" '+o+'/>'+
  /* LAS MARCAS DE REBOTE SON CAJAS, no rayitas: asi las dibuja la referencia
     y asi estan en una cancha de verdad. */
  /* CINCO MARCAS POR LADO, NO TRES, y en las posiciones medidas en la
     captura: a 2,00 - 2,30 - 3,21 - 4,17 y 5,14 m de la linea de fondo. Las
     tres que tenia estaban cada 1,15 m, repartidas a ojo. Cada una sale .21
     hacia afuera de la zona y mide .10 de alto, tambien medido. */
  mrk(P)+
  '<path d="M1.2 6.6V8.4M1.2 7.5H1.35" stroke="'+P.bb+'" stroke-width=".1" stroke-linecap="round"/>'+
  /* EL ARO ES ROJO, no del color del ataque. Naranja sobre parquet claro se
     pierde, y ademas el aro no es de nadie: es cancha. */
  '<circle cx="1.575" cy="7.5" r=".225" fill="none" stroke="'+(P.bn?'#111':'#d93025')+'" stroke-width=".1"/>'+
  /* LA MARCA DE SAQUE DE BANDA. Faltaba entera. Va a 8,43 m de la linea de
     fondo -FIBA la pone a 8,325- y entra .88 desde cada lateral; las dos
     cifras salen medidas de la captura. */
  '<path d="M8.43 0V.88M8.43 15V14.12" '+o+'/>';
}
function courtEls(skin){
  var P=skinP(skin),h=halfLines(P),u=++UID;
  var s='<rect x="0" y="0" width="28" height="15" fill="'+P.fl+'"/>';
  /* LAS TABLAS CORREN A LO LARGO DE LA CANCHA, no a lo ancho. Las mias
     cruzaban de lado a lado y en media cancha -que se dibuja girada- salian
     atravesadas. Gino: «el parque tuyo esta transversal y el otro esta
     perpendicular». Medido en la captura de la referencia: la variacion entre
     columnas es de 6 a 10 veces la que hay entre filas, o sea tablas
     verticales en pantalla, que es lo que da una media cancha girada si las
     tablas van a lo largo. Un solo cambio de eje arregla las dos vistas y
     ademas es como es un piso de verdad.
     La tabla mide .115 -ahi medi las juntas de su captura, no las de .42 que
     tenia- y el patron agrupa ocho con tonos distintos, asi la madera no se
     lee como un rayado regular. */
  if(P.par){
    /* Los tonos salen de la captura, no de la intuicion: ahi la variacion entre
       columnas da una desviacion de 2,5 a 6,5 sobre 255, menos del 3%. Al doble
       la madera se leia rayada y se comia la atencion que va a las lineas. */
    var tb='',ton=[.022,.05,.015,.065,.03,.042,.018,.055];
    for(var k=0;k<8;k++)tb+='<path d="M0 '+r2(k*.115+.0575)+'H28" stroke="rgba(120,78,36,'+ton[k]+')" stroke-width=".115"/>';
    tb+='<path d="M0 0H28" stroke="rgba(104,64,28,.10)" stroke-width=".022"/>';
    s+='<defs><pattern id="pzmad'+u+'" width="28" height=".92" patternUnits="userSpaceOnUse">'+tb+'</pattern></defs>'+
       '<rect x="0" y="0" width="28" height="15" fill="url(#pzmad'+u+')"/>';
  }
  s+='<rect x="0" y="0" width="28" height="15" fill="none" stroke="'+P.ln+'" stroke-width=".09"/>'+
     '<path d="M14 0V15" stroke="'+P.ln+'" stroke-width=".07"/><circle cx="14" cy="7.5" r="1.8" fill="none" stroke="'+P.ln+'" stroke-width=".07"/>';
  return s+'<g>'+h+'</g><g transform="rotate(180 14 7.5)">'+h+'</g>';
}

/* ═══ trazos: suavizado, recorte por progreso, flechas ═══ */
/* RECTO POR DEFECTO, CURVA A PEDIDO. Gino: «si vos cortas y luego te abris al
   corner, yo quiero como entrenador lineas rectas. Despues, si el entrenador
   quiere poner curva, vos tendrias que apretar un boton y que sea curva». Hasta
   aca TODO pasaba por chaikin, asi que un corte en angulo salia redondeado y no
   habia manera de dibujar una esquina. Ahora el suavizado es una propiedad del
   trazo -el boton Curva la prende-, no una ley del dibujo. */
function curvar(st,P){
  if(!st||!st.curva||P.length<3)return P;
  /* CATMULL-ROM, NO CHAIKIN. Con chaikin la curva «parece trazada a mano, toda
     movida» -lo dijo Gino-: sobre tres puntos deja nueve, y los quiebres de la
     poligonal se siguen viendo. Catmull-Rom PASA por los puntos dados y entre
     dos de ellos va por una cubica, que es la curva que dibuja la referencia. Se
     devuelven puntos y no un path, porque despues vienen el zigzag del
     dribbling, el recorte de la animacion y el angulo de la punta. */
  var Q=[],N=14,i,j;
  for(i=0;i<P.length-1;i++){
    var p0=P[i-1]||P[0],p1=P[i],p2=P[i+1],p3=P[i+2]||P[P.length-1];
    for(j=0;j<N;j++){var u=j/N,u2=u*u,u3=u2*u;
      Q.push([.5*(2*p1[0]+(-p0[0]+p2[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*u3),
              .5*(2*p1[1]+(-p0[1]+p2[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*u3)]);}}
  Q.push(P[P.length-1]);return Q;}
/* La linea se corta antes de la punta: su remate redondo -stroke-linecap-
   asomaba por el vertice del triangulo y ahi estaba el «circulito en la punta»
   que vio Gino. No se toca un trazo corto, que quedaria en nada. */
function cutEnd(P,d){
  if(d<=0||P.length<2)return P;
  var tot=0,i;for(i=1;i<P.length;i++)tot+=dist(P[i-1],P[i]);
  if(tot<=d*1.7)return P;
  var obj=tot-d,acc=0,Q=[P[0]];
  for(i=1;i<P.length;i++){var a=P[i-1],b=P[i],sl=dist(a,b);
    if(acc+sl>=obj){var r=(obj-acc)/sl;Q.push([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]);return Q;}
    Q.push(b);acc+=sl;}
  return Q;}
function chaikin(P,n){for(var k=0;k<n;k++){if(P.length<3)break;var Q=[P[0]];for(var i=0;i<P.length-1;i++){var a=P[i],b=P[i+1];Q.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]]);}Q.push(P[P.length-1]);P=Q;}return P;}
function plen(P){var d=0;for(var i=1;i<P.length;i++)d+=dist(P[i-1],P[i]);return d;}
function cut(P,f){if(f>=1)return P;var tot=plen(P)*f,d=0,Q=[P[0]];for(var i=1;i<P.length;i++){var s=dist(P[i-1],P[i]);if(d+s>=tot){var k=s?(tot-d)/s:0;Q.push([lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k)]);return Q;}Q.push(P[i]);d+=s;}return Q;}
/* EL ZIGZAG PARA ANTES DE LA PUNTA. Llegaba hasta el final, y el ultimo
   diente quedaba pegado al triangulo: un pico mas entre los picos, con lo que
   la flecha del dribbling no se leia como flecha. Los ultimos fin metros van
   lisos, y ahi la punta se ve sola. Nunca se come mas de la mitad del trazo,
   para que un dribbling corto siga pareciendo un dribbling. */
function zig(P,fin){
  /* EL DRIBBLING ES UNA ONDA, NO UN SERRUCHO. Estaba hecho con picos alternados
     unidos por rectas, y se leia «muy guaso» -palabras de Gino-: esquinas duras
     que pesan mas que el recorrido que quieren contar. Una onda muestreada fino
     se lee igual de rapido y no grita.
     Se apaga sola en el ultimo ciclo antes del tramo liso: cortarla de golpe
     dejaba un escalon, y ese tramo liso es el que entra derecho a la punta. */
  var tot=plen(P);if(tot<=0)return P;
  /* Onda chica y apretada, la B de las cuatro que eligio Gino: casi una linea
     con textura, la que menos tapa el recorrido que esta contando. */
  var lim=Math.max(tot-(fin||0),tot*.45),ciclo=.55,amp=.12,paso=.075;
  var Q=[],rec=0,i,d;
  for(i=1;i<P.length;i++){
    var a=P[i-1],b=P[i],sl=dist(a,b);if(!sl)continue;
    var ux=(b[0]-a[0])/sl,uy=(b[1]-a[1])/sl;
    for(d=0;d<sl;d+=paso){var t=rec+d,f=0;
      /* El apagado dura MEDIO ciclo, no uno entero: con uno entero la onda
         venia muriendo tan de a poco que sumaba otro medio metro de recta y el
         palito antes de la flecha se leia larguisimo. */
      if(t<lim)f=amp*Math.sin(2*Math.PI*t/ciclo)*Math.min(1,(lim-t)/(ciclo*.5));
      Q.push([a[0]+ux*d-uy*f,a[1]+uy*d+ux*f]);}
    rec+=sl;}
  Q.push(P[P.length-1]);return Q;}
function rdp(P,e){if(P.length<3)return P;var a=P[0],b=P[P.length-1],mx=0,ix=0,l=dist(a,b)||1e-6;for(var i=1;i<P.length-1;i++){var d=Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/l;if(d>mx){mx=d;ix=i;}}if(mx>e){var A=rdp(P.slice(0,ix+1),e),B=rdp(P.slice(ix),e);return A.slice(0,-1).concat(B);}return [a,b];}
function pd(P){var d='M'+r2(P[0][0])+' '+r2(P[0][1]);for(var i=1;i<P.length;i++)d+='L'+r2(P[i][0])+' '+r2(P[i][1]);return d;}
/* UN TRAZO SE EDITA POR SUS PUNTOS. Antes solo se podia borrar y volver a
   dibujar: Gino lo pidio al toque -«la cortina se dibuja con un punto y se
   arrastra hasta el otro; al moverla tendria que poder elegir el punto A y
   el punto B»-. Cada punto guardado es una manija. El primero y el ultimo
   van mas grandes porque son los que se corrigen casi siempre: de donde sale
   y donde termina la flecha. Los del medio son los que curvan el trazo, y
   por eso existen: con dos puntos sale recto, y cada punto intermedio lo va
   doblando -el suavizado de chaikin ya estaba puesto, no hace falta pedir
   «curva» por separado-. */
function selSVG(ss,v,P,conPuntos){
  var cl=P.tx==='#0f172a'?'#0f172a':'#fff';
  var out=ss.tipo==='texto'||ss.p.length<2?'':
    '<path d="'+pd(curvar(ss,ss.p.map(function(p){return v.s(p[0],p[1]);})))+
    '" fill="none" stroke="'+cl+'" stroke-opacity=".45" stroke-width=".4" stroke-linecap="round"/>';
  if(conPuntos&&ss.tipo!=='texto')out+=ss.p.map(function(pt,i){var q=v.s(pt[0],pt[1]),
    bor=(i===0||i===ss.p.length-1);
    return '<circle cx="'+r2(q[0])+'" cy="'+r2(q[1])+'" r="'+(bor?.40:.30)+
      '" fill="#ffffff" stroke="#0f172a" stroke-width=".09" data-hd="'+i+
      '" style="cursor:grab"/>';}).join('');
  return out;
}
function strokeSVG(s,v,col,prog,sid,sw){sw=sw||1;
  if(s.tipo==='texto'){var q=v.s(s.p[0][0],s.p[0][1]);return '<text x="'+r2(q[0])+'" y="'+r2(q[1])+'" font-size=".8" font-weight="700" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+skinP(CURSKIN).tx+'" stroke="'+skinP(CURSKIN).tl+'" stroke-width=".18" paint-order="stroke" '+(sid?'data-sid="'+sid+'" ':'')+'style="cursor:pointer">'+esc(s.texto)+'</text>';}
  /* EL HAND OFF ES UNA MARCA, NO UN RECORRIDO. Lo dijo Gino mirando la
     pizarra de UCONN: «es solo las paralelas, no viene con dribbling o
     cortina». La entrega mano a mano no dibuja por donde va nadie -eso ya lo
     dicen el dribbling del que trae la pelota y el corte del que la recibe-:
     marca el punto donde ocurre. Por eso se coloca con un toque, como el
     texto, y no se arrastra.
     Y NO GIRA. Las dos rayas quedan siempre perpendiculares a la barra y la
     barra siempre horizontal en pantalla, mire para donde mire la jugada: es
     un simbolo, se lee como un simbolo, y uno inclinado se confunde con el de
     la cortina. Lo que viene de v.s() ya esta en el espacio de la pantalla
     -por eso las fichas y el texto no salen de costado-, asi que alcanza con
     dibujarlo recto aca. */
  if(s.tipo==='entrega'){var m=v.s(s.p[0][0],s.p[0][1]),AN=.72,AL=.48,SE=.34;
    return '<g stroke="'+col+'" fill="none" stroke-width=".18" stroke-linecap="round"'+
      (sid?' data-sid="'+sid+'"':'')+' style="cursor:pointer">'+
      '<path d="M'+r2(m[0]-AN)+' '+r2(m[1])+'H'+r2(m[0]+AN)+
           'M'+r2(m[0]-SE)+' '+r2(m[1]-AL)+'V'+r2(m[1]+AL)+
           'M'+r2(m[0]+SE)+' '+r2(m[1]-AL)+'V'+r2(m[1]+AL)+'"/>'+
      '<rect x="'+r2(m[0]-AN)+'" y="'+r2(m[1]-AL)+'" width="'+r2(AN*2)+'" height="'+r2(AL*2)+
      '" fill="transparent" stroke="none"/></g>';}
  var P=curvar(s,s.p.map(function(p){return v.s(p[0],p[1]);})),full=P,P1=P;
  if(prog<1)P1=cut(P,prog);
  var base=s.tipo==='dribbling'?zig(P1,prog>=.985?.85:0):P1;
  var dash=s.tipo==='pase'?' stroke-dasharray=".42 .3"':(s.tipo==='tiro'?' stroke-dasharray=".01 .34"':'');
  var o='<g stroke="'+col+'" fill="none" stroke-width="'+r2((s.tipo==='tiro'?.2:.12)*sw)+'" stroke-linecap="round" stroke-linejoin="round">';
  /* LA LINEA TERMINA EN LA BASE DE LA PUNTA, no adentro. Cortandola 0,62 de
     una punta de 0,90 el palito moria pasada la base y cruzaba las dos caras
     del triangulo -«el palito previo a la punta de la flecha esta sobre una
     cara», y en el dribbling sobre un vertice-. Se corta exactamente el largo
     de la punta: el remate redondo queda del lado de adentro y el triangulo,
     que se dibuja despues, lo tapa. */
  o+='<path d="'+pd(prog>=.985&&s.tipo!=='bloqueo'?cutEnd(base,.68):base)+'"'+dash+'/>';
  if(prog>=.985&&full.length>1){var e=full[full.length-1],f=full[full.length-2],k=full.length-3;while(k>=0&&dist(f,e)<.25){f=full[k];k--;}var an=Math.atan2(e[1]-f[1],e[0]-f[0]);
    /* LA CORTINA ES DE UN SOLO GROSOR. La T del final iba a 0,22 contra 0,12
       de su propia linea: casi el doble, y en la referencia la cortina es siempre
       del mismo grosor de punta a punta. Sin stroke-width propio hereda el
       del grupo, que es el de la linea. */
    if(s.tipo==='bloqueo'){var px=-Math.sin(an)*.6,py=Math.cos(an)*.6;o+='<path d="M'+r2(e[0]+px)+' '+r2(e[1]+py)+'L'+r2(e[0]-px)+' '+r2(e[1]-py)+'"/>';}
    /* LA PUNTA ES MACIZA, no una V de dos trazos. Dibujada con lineas tenia
       el mismo peso que el trazo y a tamano de pantalla no se leia como punta:
       parecia que el recorrido se bifurcaba. Un triangulo relleno se ve de
       lejos, que es como se mira una pizarra, y es lo que hace cualquier
       pizarra de tactica. Va cerrado con Z y con su propio fill, porque el
       grupo que lo contiene trae fill="none". */
    /* Y ES PUNTUDA. A 2,62 rad del eje la apertura era de 60 grados: 0,62 de
       base por 0,54 de largo, mas ancha que larga. Encima el grupo trae
       stroke-linejoin="round", que le redondeaba las tres esquinas -la punta
       incluida-, y lo que quedaba era un borron pegado al final de la linea.
       Gino: «no tiene punta de flecha, tiene una punta media rara». A 2,82 son
       34 grados: 0,60 de base por 0,90 de largo, y con miter la punta cierra
       en angulo. */
    /* MAS DELICADA. A 0,95 medía 0,60 de base por 0,90 de largo: se leia como
       flecha pero pesaba demasiado al lado de una linea de 0,16. A 0,72 son
       0,45 por 0,68, casi tres veces el grosor de la linea y no mas. */
    else{var sz=.72,a1=an+2.82,a2=an-2.82;
      o+='<path d="M'+r2(e[0])+' '+r2(e[1])+'L'+r2(e[0]+Math.cos(a1)*sz)+' '+r2(e[1]+Math.sin(a1)*sz)+
         'L'+r2(e[0]+Math.cos(a2)*sz)+' '+r2(e[1]+Math.sin(a2)*sz)+'Z" fill="'+col+
         '" stroke="'+col+'" stroke-width=".07" stroke-linejoin="miter"/>';}}
  o+='</g>';
  if(sid)o+='<path d="'+pd(P)+'" fill="none" stroke="transparent" stroke-width="1.3" data-sid="'+sid+'" style="cursor:pointer"/>';
  return o;
}

/* ═══ fichas: formas, etiquetas, balón ═══ */
/* «n» ES EL NUMERO PELADO, como la referencia: sin forma alrededor, salvo el que
   tiene la pelota, al que se le dibuja el circulo. Va primero porque es la
   que viene de fabrica. */
var SHP=['n','c','cn','cp','t','tn','s','sn','x'];
/* De fabrica el numero pelado, que es lo que pidio Gino mirando la referencia.
   Una jugada que ya eligio su forma la conserva. */
function shapeOf(p,side){var s=side==='o'?p.sO:p.sD;return SHP.indexOf(s)>=0?s:(p.label==='pos'?'cp':'n');}
function labelOf(play,id,mode){
  var i=(id[0]==='o'?OID:DID).indexOf(id),a=play.asig&&play.asig[id];
  if(mode==='num')return a&&a.dorsal!=null&&a.dorsal!==''?String(a.dorsal):String(i+1);
  return POS[i];
}
/* ═══ FIGURAS: marcar una zona ═══
   Gino las pidio «mas que nada» para dos cosas: una zona que quedo vacia y
   un triangulo defensivo. Se insertan desde el panel, se estiran de los
   puntos y se les cambia relleno, grosor y color.
   El modelo: fr.z = [{id,k,p,col,fill,gr}]. «k» es tri/rec/cir; «p» son los
   puntos que la definen -3 el triangulo, 2 las otras- y son los MISMOS que
   se arrastran, asi que no hay una geometria aparte que mantener. */
var ZK=['tri','rec','cir'];
function zonaPts(z){
  /* Los puntos de la figura ya dibujada. El rectangulo se guarda con dos
     esquinas y se muestra con cuatro manijas; el circulo con centro y borde. */
  if(z.k==='tri')return z.p;
  if(z.k==='rec'){var a=z.p[0],b=z.p[1];return [a,[b[0],a[1]],b,[a[0],b[1]]];}
  return z.p;
}
function zonaPath(z,v){
  var q=function(pt){return v.s(pt[0],pt[1]);};
  if(z.k==='cir'){
    var c=q(z.p[0]),e=q(z.p[1]),r=Math.max(.25,Math.hypot(e[0]-c[0],e[1]-c[1]));
    return {tag:'ellipse',at:'cx="'+r2(c[0])+'" cy="'+r2(c[1])+'" rx="'+r2(r)+'" ry="'+r2(r)+'"'};
  }
  var pts=zonaPts(z).map(q);
  return {tag:'path',at:'d="M'+pts.map(function(x){return r2(x[0])+' '+r2(x[1]);}).join('L')+'Z"'};
}
function zonaFill(z,id){
  /* El rayado y la cuadricula son patrones de verdad, no un relleno con
     opacidad: tienen que leerse igual impresos en blanco y negro. */
  if(z.fill==='solid')return z.col;
  if(z.fill==='diag'||z.fill==='grid')return 'url(#'+id+')';
  return 'none';
}
function zonaDefs(z,id){
  if(z.fill!=='diag'&&z.fill!=='grid')return '';
  /* EL PASO DEL RAYADO ESTA EN METROS DE CANCHA, no en pixeles: la cancha
     mide 28 de ancho, asi que un patron de 4 daba una sola franja gorda
     cruzando toda la figura. 0.62 son unas diez rayas en una zona tipica. */
  var w=.62,l='<path d="M-'+w+' '+w+'L'+w+' -'+w+'M0 '+w*2+'L'+w*2+' 0M-'+w*2+' 0L0 -'+w*2+'" stroke="'+z.col+'" stroke-width=".085" stroke-opacity=".9"/>';
  if(z.fill==='grid')l+='<path d="M-'+w+' -'+w+'L'+w+' '+w+'M0 -'+w*2+'L'+w*2+' 0M-'+w*2+' 0L0 '+w*2+'" stroke="'+z.col+'" stroke-width=".085" stroke-opacity=".9"/>';
  return '<pattern id="'+id+'" width="'+w*2+'" height="'+w*2+'" patternUnits="userSpaceOnUse">'+l+'</pattern>';
}
function zonaSVG(z,v,sel,int,u){
  var g=zonaPath(z,v),pid='zp'+u+'_'+z.id,gr=({1:.08,2:.14,3:.22})[z.gr||2];
  var o='<g data-z="'+z.id+'" style="cursor:'+(int?'move':'default')+'">';
  var d=zonaDefs(z,pid); if(d)o+='<defs>'+d+'</defs>';
  /* UNA CAPA QUE RECIBA EL CLICK. Con fill="none" el interior de la figura
     no recibe eventos -medido con elementFromPoint: devolvia el trazo de
     atras-, asi que solo se podia agarrar por la linea del contorno. Esta
     copia transparente la hace agarrable entera. Va primera: los trazos y
     las fichas estan dibujados encima y siguen ganando. */
  if(int)o+='<'+g.tag+' '+g.at+' fill="transparent" stroke="none"/>';
  o+='<'+g.tag+' '+g.at+' fill="'+zonaFill(z,pid)+'" fill-opacity="'+(z.fill==='solid'?'.22':'1')+
     '" stroke="'+z.col+'" stroke-width="'+gr+'" stroke-linejoin="round"/>';
  if(sel)o+='<'+g.tag+' '+g.at+' fill="none" stroke="'+z.col+'" stroke-opacity=".5" stroke-width="'+(gr+.16)+'" stroke-dasharray=".3 .22"/>';
  return o+'</g>';
}
function zonaManijas(z,v){
  /* Las manijas van FUERA del grupo de la figura, encima de todo: adentro
     quedaban tapadas por el relleno y no se podian agarrar. */
  return z.p.map(function(pt,i){var q=v.s(pt[0],pt[1]);
    return '<circle cx="'+r2(q[0])+'" cy="'+r2(q[1])+'" r=".26" fill="#ffffff" stroke="#0f172a" stroke-width=".09" data-zh="'+i+'" style="cursor:grab"/>';}).join('');
}
function zonaNueva(p,k){
  /* Nace en el medio de lo que se ve, con un tamaño que se nota. */
  var v=mkView(p),cx=v.x+v.w/2,cy=v.y+v.h/2,r=Math.min(v.w,v.h)*.17,pts;
  if(k==='tri')pts=[[cx,cy-r],[cx+r*.95,cy+r*.75],[cx-r*.95,cy+r*.75]];
  else if(k==='rec')pts=[[cx-r,cy-r*.7],[cx+r,cy+r*.7]];
  else pts=[[cx,cy],[cx+r,cy]];
  return {id:uid(),k:k,p:pts.map(function(q){return [r2(q[0]),r2(q[1])];}),
          col:(p.color||'#E2571C'),fill:'none',gr:2};
}
function zRedraw(){
  /* drawCourt() REEMPLAZA EL <svg>, y D.svg se quedaba apuntando al viejo.
     Un svg fuera del documento no tiene getScreenCTM, asi que sPt devolvia
     las coordenadas del cursor sin convertir y la figura recibia numeros de
     pantalla -puntos como [474,338] en una cancha de 28 por 15-. Hay que
     volver a tomar la referencia despues de cada redibujo. */
  drawCourt();
  if(D){var ns=$('#pz-court svg');if(ns)D.svg=ns;}
}
function zonaSel(p){var fr=p.cuadros[ST.fr];return (fr.z||[]).filter(function(z){return z.id===ST.selZ;})[0]||null;}

function glyph(shape,fill,stroke,tx,lab,conPelota){
  var k=shape.charAt(0),s='',fs=lab&&lab.length>1?.56:.68;
  /* EL NUMERO PELADO. Es como dibuja la referencia: el numero solo, y un circulo
     alrededor unicamente del que tiene la pelota. El circulo transparente de
     adelante no se ve: esta para poder agarrar la ficha, porque un texto
     suelto casi no tiene donde hacerle click. */
  if(k==='n'){
    s='<circle r="'+(R*1.05)+'" fill="transparent"/>';
    if(conPelota)s+='<circle r="'+r2(R*.98)+'" fill="none" stroke="'+tx+'" stroke-width=".11"/>';
    return s+'<text y="'+(conPelota?'.33':'.36')+'" font-size="'+(lab&&lab.length>1?.82:1)+'" font-weight="800" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+tx+'">'+(lab||'')+'</text>';
  }
  if(k==='c')s='<circle r="'+(R-.06)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12"/>';
  else if(k==='s')s='<rect x="'+r2(-R*.86)+'" y="'+r2(-R*.86)+'" width="'+r2(R*1.72)+'" height="'+r2(R*1.72)+'" rx=".14" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12"/>';
  else if(k==='t')s='<path d="M0 '+r2(-R*1.08)+'L'+r2(R*1.02)+' '+r2(R*.76)+'H'+r2(-R*1.02)+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12" stroke-linejoin="round"/>';
  else s='<circle r="'+R+'" fill="transparent"/><path d="M'+r2(-R*.72)+' '+r2(-R*.72)+'L'+r2(R*.72)+' '+r2(R*.72)+'M'+r2(R*.72)+' '+r2(-R*.72)+'L'+r2(-R*.72)+' '+r2(R*.72)+'" stroke="'+stroke+'" stroke-width=".28" stroke-linecap="round" fill="none"/>';
  if(lab&&k!=='x')s+='<text y="'+(k==='t'?'.36':'.24')+'" font-size="'+(k==='t'?.54:fs)+'" font-weight="800" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+tx+'">'+lab+'</text>';
  return s;
}
function tokenSVG(play,id,xy,v,o){
  var q=v.s(xy[0],xy[1]),mine=id[0]==='o',P=skinP(o.skin||play.skin),col=P.tinta||(play.color||'#E2571C'),cd=P.tinta||(play.colorD||'#4a8ab8'),sel=o.sel&&o.sel.indexOf(id)>=0;
    /* La forma «n» es una sola letra, asi que charAt(1) no dice nada: lleva
     numero igual que «cn». */
  var shp=shapeOf(play,mine?'o':'d'),lt=shp==='n'?'n':shp.charAt(1),lab=lt==='n'?labelOf(play,id,'num'):(lt==='p'?labelOf(play,id,'pos'):'');
  var g='<g data-id="'+id+'" transform="translate('+r2(q[0])+' '+r2(q[1])+')" style="cursor:'+(o.int?'grab':'default')+'">';
  if(sel)g+='<circle r="1.15" fill="none" stroke="'+(P.tx==='#0f172a'?'#0f172a':'#fff')+'" stroke-width=".07" stroke-dasharray=".25 .18"/>';
  /* FICHAS COMO la referencia: EL CONTORNO LLEVA EL COLOR, NO EL RELLENO.
     Gino: «el negro relleno queda muy, muy feo». En la referencia la ficha es un
     contorno con el fondo adentro, y el numero se lee en el color del equipo.
     La cruz es la excepcion -no tiene adentro-, asi que ahi el color sigue
     yendo en el trazo. El relleno es blanco y no P.tl: medido, el tl del
     parquet es casi negro y la ficha salia justo como el relleno que Gino
     no queria. */
  g+=glyph(shp,shp==='x'?'none':'#ffffff',mine?col:cd,mine?col:cd,esc(lab),o.bh===id);
  return g+'</g>';
}
/* VARIAS PELOTAS. La principal sigue siendo fr.b -es la unica que se le
   puede dar a un jugador, porque en una jugada hay una sola-; las de los
   ejercicios viven en fr.bx y se llaman bx0, bx1... El id entra por
   parametro en vez de estar clavado en «b». */
function ballSVG(v,xy,sel,int,bn,bid){var q=v.s(xy[0],xy[1]),bf=bn?'#fff':'#f59e0b',bs=bn?'#000':'#7c2d12';
  return '<g data-id="'+(bid||'b')+'" transform="translate('+r2(q[0])+' '+r2(q[1])+')" style="cursor:'+(int?'grab':'default')+'">'+(sel?'<circle r=".7" fill="none" stroke="#f59e0b" stroke-width=".06" stroke-dasharray=".2 .15"/>':'')+'<circle r=".4" fill="'+bf+'" stroke="'+bs+'" stroke-width=".06"/><path d="M-.4 0H.4M0 -.4V.4M-.28 -.28Q0 0 -.28 .28M.28 -.28Q0 0 .28 .28" fill="none" stroke="'+bs+'" stroke-width=".05"/></g>';}

/* ═══ render completo de una cancha ═══ */
function renderCourt(pl,fi,o){
  o=o||{};var fr=o.frame||pl.cuadros[fi],v=mkView(pl),u=++UID,pos=o.pos||{f:fr.f,b:fr.b,bx:fr.bx},skin=o.skin||pl.skin||'bn',P=skinP(skin),col=P.tinta||(pl.color||'#E2571C'),cd=P.tinta||(pl.colorD||'#4a8ab8');
  o.skin=skin;CURSKIN=skin;
  var vb=v.x+' '+v.y+' '+v.w+' '+v.h;
  if(o.crop){var cp=.12,cw=v.m==='full'?L:W,ch=v.m==='full'?W:L/2;vb=(-cp)+' '+(-cp)+' '+(cw+2*cp)+' '+(ch+2*cp);}
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" preserveAspectRatio="xMidYMid meet" data-m="'+v.m+'" font-family="Inter,Arial,sans-serif">';
  s+='<rect x="'+v.x+'" y="'+v.y+'" width="'+v.w+'" height="'+v.h+'" fill="'+P.out+'"/>';
  var inner=courtEls(skin);
  if(v.clip){s+='<defs><clipPath id="pzc'+u+'"><rect x="'+v.clip[0]+'" y="'+v.clip[1]+'" width="'+(v.clip[2]-v.clip[0])+'" height="'+v.clip[3]+'"/></clipPath></defs><g transform="'+v.tf+'"><g clip-path="url(#pzc'+u+')">'+inner+'</g></g>';}
  else s+=inner;
  var showD=pl.defensa!==false;
  var sp=o.sp==null?1:o.sp,so=o.so==null?1:o.so;
  s+='<g opacity="'+so+'">';
  /* Las figuras van DEBAJO de los trazos y las fichas: marcan una zona, no
     son el contenido, y encima taparian lo que importa. */
  (fr.z||[]).forEach(function(z){s+=zonaSVG(z,v,o.int&&ST.selZ===z.id,o.int,u);});
  (fr.t||[]).forEach(function(st){
    if(!showD&&st.de&&st.de[0]==='d')return;
    var c=(st.de&&st.de[0]==='d')?cd:col;
    s+='<g data-sg="'+st.id+'">'+strokeSVG(st,v,c,sp,o.int?st.id:null,o.sw)+'</g>';
  });
  if(o.selStroke){var ss=(fr.t||[]).filter(function(x){return x.id===o.selStroke;})[0];
    if(ss)s+='<g id="pzhd">'+selSVG(ss,v,P,!!o.int)+'</g>';}
  if(o.int&&ST.selZ){var zz=(fr.z||[]).filter(function(x){return x.id===ST.selZ;})[0];
    if(zz)s+='<g id="pzzh">'+zonaManijas(zz,v)+'</g>';}
  s+='</g><g id="pzprev"></g>';
  /* Con el numero pelado, al que tiene la pelota se le dibuja el circulo y
     NO se dibuja la pelota encima: en la referencia el circulo ES la pelota. Las
     sueltas -las de un ejercicio, sin dueño- se dibujan igual. */
  var pelado=shapeOf(pl,'o')==='n',o2={};for(var kk in o)o2[kk]=o[kk];o2.bh=pelado?fr.bh:null;
  DID.forEach(function(id){if(showD&&pos.f[id])s+=tokenSVG(pl,id,pos.f[id],v,o2);});
  OID.forEach(function(id){if(pos.f[id])s+=tokenSVG(pl,id,pos.f[id],v,o2);});
  if(pos.b&&!(pelado&&fr.bh&&pos.f[fr.bh]))s+=ballSVG(v,pos.b,o.sel&&o.sel.indexOf('b')>=0,o.int,P.bn);
  (pos.bx||[]).forEach(function(bp,i){if(bp)s+=ballSVG(v,bp,o.sel&&o.sel.indexOf('bx'+i)>=0,o.int,P.bn,'bx'+i);});
  return s+'</svg>';
}

function glyph(shape,fill,stroke,tx,lab,conPelota){
  var k=shape.charAt(0),s='',fs=lab&&lab.length>1?.56:.68;
  /* EL NUMERO PELADO. Es como dibuja la referencia: el numero solo, y un circulo
     alrededor unicamente del que tiene la pelota. El circulo transparente de
     adelante no se ve: esta para poder agarrar la ficha, porque un texto
     suelto casi no tiene donde hacerle click. */
  if(k==='n'){
    s='<circle r="'+(R*1.05)+'" fill="transparent"/>';
    if(conPelota)s+='<circle r="'+r2(R*.98)+'" fill="none" stroke="'+tx+'" stroke-width=".11"/>';
    return s+'<text y="'+(conPelota?'.33':'.36')+'" font-size="'+(lab&&lab.length>1?.82:1)+'" font-weight="800" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+tx+'">'+(lab||'')+'</text>';
  }
  if(k==='c')s='<circle r="'+(R-.06)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12"/>';
  else if(k==='s')s='<rect x="'+r2(-R*.86)+'" y="'+r2(-R*.86)+'" width="'+r2(R*1.72)+'" height="'+r2(R*1.72)+'" rx=".14" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12"/>';
  else if(k==='t')s='<path d="M0 '+r2(-R*1.08)+'L'+r2(R*1.02)+' '+r2(R*.76)+'H'+r2(-R*1.02)+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".12" stroke-linejoin="round"/>';
  else s='<circle r="'+R+'" fill="transparent"/><path d="M'+r2(-R*.72)+' '+r2(-R*.72)+'L'+r2(R*.72)+' '+r2(R*.72)+'M'+r2(R*.72)+' '+r2(-R*.72)+'L'+r2(-R*.72)+' '+r2(R*.72)+'" stroke="'+stroke+'" stroke-width=".28" stroke-linecap="round" fill="none"/>';
  if(lab&&k!=='x')s+='<text y="'+(k==='t'?'.36':'.24')+'" font-size="'+(k==='t'?.54:fs)+'" font-weight="800" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+tx+'">'+lab+'</text>';
  return s;
}

function halfLines(P){
  /* .08 es el grosor medido en la captura: sus lineas dan de 6 a 7 px con una
   escala de 76,9 px por metro. */
  var o='stroke="'+P.ln+'" stroke-width=".08" fill="none" stroke-linecap="round"';
  return '<rect x="0" y="5.05" width="5.8" height="4.9" fill="'+P.pt+'" stroke="none"/>'+
  '<path d="M0 5.05H5.8V9.95H0" '+o+'/>'+
  '<path d="M5.8 5.7A1.8 1.8 0 0 1 5.8 9.3" '+o+'/>'+
  /* EL CIRCULO DE TIROS LIBRES VA ENTERO. El reglamento lo dibuja punteado
     del lado de la zona, pero la referencia que eligio Gino lo traza continuo
     y el pidio la misma cancha. */
  '<path d="M5.8 5.7A1.8 1.8 0 0 0 5.8 9.3" '+o+'/>'+
  '<path d="M0 .9H2.99A6.75 6.75 0 0 1 2.99 14.1H0" '+o+'/>'+
  /* EL NO-CARGAR VA SIN PATAS. Tenia dos rectas subiendo desde la linea de
     fondo hasta el aro y el conjunto quedaba como una U grande: es lo que
     Gino no quiso. Medido en la referencia, ahi el arco aparece recien a
     1,85 m del fondo y antes no hay nada, o sea es solo el semicirculo.
     El radio tambien sale de ahi: a 1,85 del fondo sus bordes estan a 1,26
     del aro, que es lo que da un radio de 1,30 centrado en el aro. */
  '<path d="M1.575 6.2A1.3 1.3 0 0 1 1.575 8.8" '+o+'/>'+
  /* LAS MARCAS DE REBOTE SON CAJAS, no rayitas: asi las dibuja la referencia
     y asi estan en una cancha de verdad. */
  /* CINCO MARCAS POR LADO, NO TRES, y en las posiciones medidas en la
     captura: a 2,00 - 2,30 - 3,21 - 4,17 y 5,14 m de la linea de fondo. Las
     tres que tenia estaban cada 1,15 m, repartidas a ojo. Cada una sale .21
     hacia afuera de la zona y mide .10 de alto, tambien medido. */
  mrk(P)+
  '<path d="M1.2 6.6V8.4M1.2 7.5H1.35" stroke="'+P.bb+'" stroke-width=".1" stroke-linecap="round"/>'+
  /* EL ARO ES ROJO, no del color del ataque. Naranja sobre parquet claro se
     pierde, y ademas el aro no es de nadie: es cancha. */
  '<circle cx="1.575" cy="7.5" r=".225" fill="none" stroke="'+(P.bn?'#111':'#d93025')+'" stroke-width=".1"/>'+
  /* LA MARCA DE SAQUE DE BANDA. Faltaba entera. Va a 8,43 m de la linea de
     fondo -FIBA la pone a 8,325- y entra .88 desde cada lateral; las dos
     cifras salen medidas de la captura. */
  '<path d="M8.43 0V.88M8.43 15V14.12" '+o+'/>';
}

function holderPos(v,xy){var s=v.s(xy[0],xy[1]);return v.c(s[0]+.62,s[1]-.62);}

function labelOf(play,id,mode){
  var i=(id[0]==='o'?OID:DID).indexOf(id),a=play.asig&&play.asig[id];
  if(mode==='num')return a&&a.dorsal!=null&&a.dorsal!==''?String(a.dorsal):String(i+1);
  return POS[i];
}

function lang(){var l=String(window.currentLang||window.LANG||window.lang||document.documentElement.lang||'es').toLowerCase().slice(0,2);return I[l]?l:'es';}

function lerp(a,b,k){return a+(b-a)*k;}

function mkFrame(O,D,bh,t,nota,pl){
  var f={};OID.forEach(function(id,i){f[id]=O[i].slice();});DID.forEach(function(id,i){f[id]=D[i].slice();});
  var fr={nota:nota||'',f:f,b:null,bh:bh||null,t:(t||[]).map(function(s){return {id:uid(),tipo:s.tipo,p:s.p,de:s.de||null,texto:s.texto};})};
  var v=mkView(pl||{cancha:'half',lado:'L'});fr.b=bh?holderPos(v,f[bh]):[L/2-2,W/2];return fr;
}

function mkView(p){
  var m=p.cancha==='full'?'full':(p.lado==='R'?'R':'L'),v={m:m};
  if(m==='full'){v.x=-M;v.y=-M;v.w=L+2*M;v.h=W+2*M;v.s=function(X,Y){return [X,Y];};v.c=function(a,b){return [a,b];};v.tf='';}
  /* MEDIA CANCHA ES HASTA EL MEDIO CAMPO. Mostraba L/2 + M, o sea 1,9 m
     pasando la linea, y como el circulo central tiene radio 1,8 se veia
     ENTERO: parecia media cancha y un pedazo de la otra. En una pizarra de
     verdad -la referencia que eligio Gino- el corte es la
     linea y del circulo se ve la mitad. El alto de la vista pasa de L/2+2*M
     a L/2+M (margen de este lado, nada del otro) y el recorte termina en
     L/2 en vez de L/2+6. */
  else if(m==='L'){v.x=-M;v.y=-M;v.w=W+2*M;v.h=L/2+M;v.s=function(X,Y){return [Y,X];};v.c=function(a,b){return [b,a];};v.tf='matrix(0 1 1 0 0 0)';v.clip=[-6,-6,L/2+.04,W+12];}
  else{v.x=-M;v.y=-M;v.w=W+2*M;v.h=L/2+M;v.s=function(X,Y){return [W-Y,L-X];};v.c=function(a,b){return [L-b,W-a];};v.tf='matrix(0 -1 -1 0 15 28)';v.clip=[L/2-.04,-6,L+6,W+12];}
  return v;
}

function mrk(P){
/* NO SON TODAS IGUALES: Gino lo vio -«hay lineas mas largas y otras mas
     cortitas»-. Medidas en la captura, las dos primeras dan .07 y .08 de
     alto y las tres siguientes .12. Es la zona neutral: las dos de abajo
     marcan el primer espacio, que es mas corto. */
  var o='',M=[[2.00,.07],[2.30,.08],[3.21,.12],[4.17,.12],[5.14,.12]];
  for(var i=0;i<M.length;i++){var x=M[i][0],g=M[i][1];
    o+='M'+x+' 4.84h'+g+'v.21h-'+g+'zM'+x+' 9.95h'+g+'v.21h-'+g+'z';}
  return '<path d="'+o+'" fill="'+P.ln+'" stroke="none"/>';
}

function newPlay(o){
  o=o||{};var p={id:uid(),nombre:o.nombre||t('newName'),tipo:o.tipo||'atk',cancha:o.cancha||'half',lado:'L',etiquetas:o.etiquetas||[],color:'#E2571C',colorD:'#4a8ab8',sO:'cn',sD:'cn',label:'num',defensa:true,skin:LS.get('bgpz:skin','bn'),creada:Date.now(),modificada:Date.now(),asig:{},cuadros:[]};
  p.cuadros=[{nota:'',f:{},b:null,bh:null,t:[]}];return p;
}

function pd(P){var d='M'+r2(P[0][0])+' '+r2(P[0][1]);for(var i=1;i<P.length;i++)d+='L'+r2(P[i][0])+' '+r2(P[i][1]);return d;}

function pdfFrom(pages){
  var enc=new TextEncoder(),chunks=[],off=0,xref=[],N=pages.length;
  function push(u){chunks.push(u);off+=u.length;}
  function str(s){push(enc.encode(s));}
  function obj(n,fn){xref[n]=off;str(n+' 0 obj\n');fn();str('\nendobj\n');}
  str('%PDF-1.4\n%âãÏÓ\n');
  var kids=[];for(var i=0;i<N;i++)kids.push((3+i*3)+' 0 R');
  obj(1,function(){str('<< /Type /Catalog /Pages 2 0 R >>');});
  obj(2,function(){str('<< /Type /Pages /Count '+N+' /Kids ['+kids.join(' ')+'] >>');});
  pages.forEach(function(j,i){var pn=3+i*3,cn=pn+1,im=pn+2,cs='q 595 0 0 842 0 0 cm /Im'+i+' Do Q';
    obj(pn,function(){str('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im'+i+' '+im+' 0 R >> >> /Contents '+cn+' 0 R >>');});
    obj(cn,function(){str('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');});
    obj(im,function(){str('<< /Type /XObject /Subtype /Image /Width '+j.w+' /Height '+j.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.bytes.length+' >>\nstream\n');push(j.bytes);str('\nendstream');});});
  var xo=off,tot=3*N+3;str('xref\n0 '+tot+'\n0000000000 65535 f \n');
  for(var k=1;k<tot;k++)str(('0000000000'+xref[k]).slice(-10)+' 00000 n \n');
  str('trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');
  return new Blob(chunks,{type:'application/pdf'});
}

function plen(P){var d=0;for(var i=1;i<P.length;i++)d+=dist(P[i-1],P[i]);return d;}

function polyPrev(cur_){
  var p=cur();if(!p)return;var cb=$('#pz-court'),svg=cb&&cb.querySelector('svg');
  var g=svg&&svg.querySelector('#pzprev');if(!g)return;
  if(!ST.poly){g.innerHTML='';return;}
  var v=mkView(p);CURSKIN=p.skin||'bn';
  var col=(ST.poly.de&&ST.poly.de[0]==='d')?(p.colorD||'#4a8ab8'):(p.color||'#E2571C');
  var pts=ST.poly.pts.slice();if(cur_)pts.push(cur_);
  var m='';
  ST.poly.pts.forEach(function(z){m+='<circle cx="'+r2(z[0])+'" cy="'+r2(z[1])+'" r=".22" fill="'+col+'"/>';});
  if(pts.length>1)m=strokeSVG({tipo:ST.poly.tipo,p:pts.map(function(z){return v.c(z[0],z[1]);})},v,col,1)+m;
  g.innerHTML=m;
}

function r2(n){return Math.round(n*100)/100;}

function rdp(P,e){if(P.length<3)return P;var a=P[0],b=P[P.length-1],mx=0,ix=0,l=dist(a,b)||1e-6;for(var i=1;i<P.length-1;i++){var d=Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/l;if(d>mx){mx=d;ix=i;}}if(mx>e){var A=rdp(P.slice(0,ix+1),e),B=rdp(P.slice(ix),e);return A.slice(0,-1).concat(B);}return [a,b];}

function renderCourt(pl,fi,o){
  o=o||{};var fr=o.frame||pl.cuadros[fi],v=mkView(pl),u=++UID,pos=o.pos||{f:fr.f,b:fr.b,bx:fr.bx},skin=o.skin||pl.skin||'bn',P=skinP(skin),col=P.tinta||(pl.color||'#E2571C'),cd=P.tinta||(pl.colorD||'#4a8ab8');
  o.skin=skin;CURSKIN=skin;
  var vb=v.x+' '+v.y+' '+v.w+' '+v.h;
  if(o.crop){var cp=.12,cw=v.m==='full'?L:W,ch=v.m==='full'?W:L/2;vb=(-cp)+' '+(-cp)+' '+(cw+2*cp)+' '+(ch+2*cp);}
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" preserveAspectRatio="xMidYMid meet" data-m="'+v.m+'" font-family="Inter,Arial,sans-serif">';
  s+='<rect x="'+v.x+'" y="'+v.y+'" width="'+v.w+'" height="'+v.h+'" fill="'+P.out+'"/>';
  var inner=courtEls(skin);
  if(v.clip){s+='<defs><clipPath id="pzc'+u+'"><rect x="'+v.clip[0]+'" y="'+v.clip[1]+'" width="'+(v.clip[2]-v.clip[0])+'" height="'+v.clip[3]+'"/></clipPath></defs><g transform="'+v.tf+'"><g clip-path="url(#pzc'+u+')">'+inner+'</g></g>';}
  else s+=inner;
  var showD=pl.defensa!==false;
  var sp=o.sp==null?1:o.sp,so=o.so==null?1:o.so;
  s+='<g opacity="'+so+'">';
  /* Las figuras van DEBAJO de los trazos y las fichas: marcan una zona, no
     son el contenido, y encima taparian lo que importa. */
  (fr.z||[]).forEach(function(z){s+=zonaSVG(z,v,o.int&&ST.selZ===z.id,o.int,u);});
  (fr.t||[]).forEach(function(st){
    if(!showD&&st.de&&st.de[0]==='d')return;
    var c=(st.de&&st.de[0]==='d')?cd:col;
    s+='<g data-sg="'+st.id+'">'+strokeSVG(st,v,c,sp,o.int?st.id:null,o.sw)+'</g>';
  });
  if(o.selStroke){var ss=(fr.t||[]).filter(function(x){return x.id===o.selStroke;})[0];
    if(ss)s+='<g id="pzhd">'+selSVG(ss,v,P,!!o.int)+'</g>';}
  if(o.int&&ST.selZ){var zz=(fr.z||[]).filter(function(x){return x.id===ST.selZ;})[0];
    if(zz)s+='<g id="pzzh">'+zonaManijas(zz,v)+'</g>';}
  s+='</g><g id="pzprev"></g>';
  /* Con el numero pelado, al que tiene la pelota se le dibuja el circulo y
     NO se dibuja la pelota encima: en la referencia el circulo ES la pelota. Las
     sueltas -las de un ejercicio, sin dueño- se dibujan igual. */
  var pelado=shapeOf(pl,'o')==='n',o2={};for(var kk in o)o2[kk]=o[kk];o2.bh=pelado?fr.bh:null;
  DID.forEach(function(id){if(showD&&pos.f[id])s+=tokenSVG(pl,id,pos.f[id],v,o2);});
  OID.forEach(function(id){if(pos.f[id])s+=tokenSVG(pl,id,pos.f[id],v,o2);});
  if(pos.b&&!(pelado&&fr.bh&&pos.f[fr.bh]))s+=ballSVG(v,pos.b,o.sel&&o.sel.indexOf('b')>=0,o.int,P.bn);
  (pos.bx||[]).forEach(function(bp,i){if(bp)s+=ballSVG(v,bp,o.sel&&o.sel.indexOf('bx'+i)>=0,o.int,P.bn,'bx'+i);});
  return s+'</svg>';
}

function selCurva(p){if(!ST.selStroke)return -1;
  var fr=p&&p.cuadros&&p.cuadros[ST.fr];if(!fr)return -1;
  var x=(fr.t||[]).filter(function(z){return z.id===ST.selStroke;})[0];
  return x?(x.curva?1:0):-1;}

function selSVG(ss,v,P,conPuntos){
  var cl=P.tx==='#0f172a'?'#0f172a':'#fff';
  var out=ss.tipo==='texto'||ss.p.length<2?'':
    '<path d="'+pd(curvar(ss,ss.p.map(function(p){return v.s(p[0],p[1]);})))+
    '" fill="none" stroke="'+cl+'" stroke-opacity=".45" stroke-width=".4" stroke-linecap="round"/>';
  if(conPuntos&&ss.tipo!=='texto')out+=ss.p.map(function(pt,i){var q=v.s(pt[0],pt[1]),
    bor=(i===0||i===ss.p.length-1);
    return '<circle cx="'+r2(q[0])+'" cy="'+r2(q[1])+'" r="'+(bor?.40:.30)+
      '" fill="#ffffff" stroke="#0f172a" stroke-width=".09" data-hd="'+i+
      '" style="cursor:grab"/>';}).join('');
  return out;
}

function shapeOf(p,side){var s=side==='o'?p.sO:p.sD;return SHP.indexOf(s)>=0?s:(p.label==='pos'?'cp':'n');}

function skinP(skin){
  /* LA ZONA NO SE PINTA. Es el cambio que mas se nota de los tres y el que
     pidio Gino mirando la referencia: una pizarra de tactica dibuja la zona con su
     contorno, como la cancha de verdad, y el relleno solo le roba atencion a
     las fichas y a los trazos, que son el contenido. */
  if(skin==='bn')return {fl:'#ffffff',ln:'#111111',pt:'transparent',out:'#ffffff',bb:'#111111',tx:'#000000',tl:'#ffffff',df:'#ffffff',ms:'#000000',par:false,bn:true,tinta:'#111111'};
  if(skin==='light')return {fl:'#f8f9fb',ln:'#8a97a8',pt:'transparent',out:'#e5e8ee',bb:'#475569',tx:'#0f172a',tl:'#ffffff',df:'#ffffff',ms:'rgba(15,23,42,.35)',par:false};
  /* PARQUET CLARO. El de antes era un marron medio que se comia las lineas
     blancas; el de una cancha filmada -y el de la referencia- es una madera
     bastante mas clara, y ahi el blanco corta. */
  /* LA MADERA SALE MEDIDA DE LA REFERENCIA, no elegida a ojo: se leyo su captura
     pixel por pixel y la madera promedia #e6c090 -la de antes, #dcb98c, era
     mas apagada-. La zona da #e9c595 ahi tambien: misma madera, sin pintar. */
  /* SOBRE PARQUET SE DIBUJA EN NEGRO, no en el color del ataque. Es lo que
pidio Gino mirando la referencia: lineas de cancha blancas, y jugadores y
trazos negros. Medido en su captura: las lineas dan #ffffff puro, los
trazos #000000 y el tablero #9f0f05, un rojo oscuro -el gris de antes no
existe ahi-. El color elegido no se pierde: sigue guardado y vuelve a
verse en Oscura, que es el modo que lo muestra. */
/* EL FUERA DE BANDA ES CASI LA MISMA MADERA. Medido en su captura: #e1bc8b
   contra #e5bf8e de la cancha. El #c49a67 que tenia era un marco oscuro que
   ahi no existe. */
if(skin==='parq')return {fl:'#e6c090',ln:'#ffffff',pt:'transparent',out:'#dcb684',bb:'#9f0f05',tx:'#f1f5f9',tl:'#0b1220',df:'#0e1727',ms:'rgba(255,255,255,.55)',par:true,tinta:'#111111'};
  return {fl:'#111a2b',ln:'#53678a',pt:'transparent',out:'#0a111e',bb:'#e5e7eb',tx:'#f1f5f9',tl:'#0b1220',df:'#0e1727',ms:'rgba(255,255,255,.55)',par:false};
}

function slug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}

function strokeSVG(s,v,col,prog,sid,sw){sw=sw||1;
  if(s.tipo==='texto'){var q=v.s(s.p[0][0],s.p[0][1]);return '<text x="'+r2(q[0])+'" y="'+r2(q[1])+'" font-size=".8" font-weight="700" font-family="Inter,Arial,sans-serif" text-anchor="middle" fill="'+skinP(CURSKIN).tx+'" stroke="'+skinP(CURSKIN).tl+'" stroke-width=".18" paint-order="stroke" '+(sid?'data-sid="'+sid+'" ':'')+'style="cursor:pointer">'+esc(s.texto)+'</text>';}
  /* EL HAND OFF ES UNA MARCA, NO UN RECORRIDO. Lo dijo Gino mirando la
     pizarra de UCONN: «es solo las paralelas, no viene con dribbling o
     cortina». La entrega mano a mano no dibuja por donde va nadie -eso ya lo
     dicen el dribbling del que trae la pelota y el corte del que la recibe-:
     marca el punto donde ocurre. Por eso se coloca con un toque, como el
     texto, y no se arrastra.
     Y NO GIRA. Las dos rayas quedan siempre perpendiculares a la barra y la
     barra siempre horizontal en pantalla, mire para donde mire la jugada: es
     un simbolo, se lee como un simbolo, y uno inclinado se confunde con el de
     la cortina. Lo que viene de v.s() ya esta en el espacio de la pantalla
     -por eso las fichas y el texto no salen de costado-, asi que alcanza con
     dibujarlo recto aca. */
  if(s.tipo==='entrega'){var m=v.s(s.p[0][0],s.p[0][1]),AN=.72,AL=.48,SE=.34;
    return '<g stroke="'+col+'" fill="none" stroke-width=".18" stroke-linecap="round"'+
      (sid?' data-sid="'+sid+'"':'')+' style="cursor:pointer">'+
      '<path d="M'+r2(m[0]-AN)+' '+r2(m[1])+'H'+r2(m[0]+AN)+
           'M'+r2(m[0]-SE)+' '+r2(m[1]-AL)+'V'+r2(m[1]+AL)+
           'M'+r2(m[0]+SE)+' '+r2(m[1]-AL)+'V'+r2(m[1]+AL)+'"/>'+
      '<rect x="'+r2(m[0]-AN)+'" y="'+r2(m[1]-AL)+'" width="'+r2(AN*2)+'" height="'+r2(AL*2)+
      '" fill="transparent" stroke="none"/></g>';}
  var P=curvar(s,s.p.map(function(p){return v.s(p[0],p[1]);})),full=P,P1=P;
  if(prog<1)P1=cut(P,prog);
  var base=s.tipo==='dribbling'?zig(P1,prog>=.985?.85:0):P1;
  var dash=s.tipo==='pase'?' stroke-dasharray=".42 .3"':(s.tipo==='tiro'?' stroke-dasharray=".01 .34"':'');
  var o='<g stroke="'+col+'" fill="none" stroke-width="'+r2((s.tipo==='tiro'?.2:.12)*sw)+'" stroke-linecap="round" stroke-linejoin="round">';
  /* LA LINEA TERMINA EN LA BASE DE LA PUNTA, no adentro. Cortandola 0,62 de
     una punta de 0,90 el palito moria pasada la base y cruzaba las dos caras
     del triangulo -«el palito previo a la punta de la flecha esta sobre una
     cara», y en el dribbling sobre un vertice-. Se corta exactamente el largo
     de la punta: el remate redondo queda del lado de adentro y el triangulo,
     que se dibuja despues, lo tapa. */
  o+='<path d="'+pd(prog>=.985&&s.tipo!=='bloqueo'?cutEnd(base,.68):base)+'"'+dash+'/>';
  if(prog>=.985&&full.length>1){var e=full[full.length-1],f=full[full.length-2],k=full.length-3;while(k>=0&&dist(f,e)<.25){f=full[k];k--;}var an=Math.atan2(e[1]-f[1],e[0]-f[0]);
    /* LA CORTINA ES DE UN SOLO GROSOR. La T del final iba a 0,22 contra 0,12
       de su propia linea: casi el doble, y en la referencia la cortina es siempre
       del mismo grosor de punta a punta. Sin stroke-width propio hereda el
       del grupo, que es el de la linea. */
    if(s.tipo==='bloqueo'){var px=-Math.sin(an)*.6,py=Math.cos(an)*.6;o+='<path d="M'+r2(e[0]+px)+' '+r2(e[1]+py)+'L'+r2(e[0]-px)+' '+r2(e[1]-py)+'"/>';}
    /* LA PUNTA ES MACIZA, no una V de dos trazos. Dibujada con lineas tenia
       el mismo peso que el trazo y a tamano de pantalla no se leia como punta:
       parecia que el recorrido se bifurcaba. Un triangulo relleno se ve de
       lejos, que es como se mira una pizarra, y es lo que hace cualquier
       pizarra de tactica. Va cerrado con Z y con su propio fill, porque el
       grupo que lo contiene trae fill="none". */
    /* Y ES PUNTUDA. A 2,62 rad del eje la apertura era de 60 grados: 0,62 de
       base por 0,54 de largo, mas ancha que larga. Encima el grupo trae
       stroke-linejoin="round", que le redondeaba las tres esquinas -la punta
       incluida-, y lo que quedaba era un borron pegado al final de la linea.
       Gino: «no tiene punta de flecha, tiene una punta media rara». A 2,82 son
       34 grados: 0,60 de base por 0,90 de largo, y con miter la punta cierra
       en angulo. */
    /* MAS DELICADA. A 0,95 medía 0,60 de base por 0,90 de largo: se leia como
       flecha pero pesaba demasiado al lado de una linea de 0,16. A 0,72 son
       0,45 por 0,68, casi tres veces el grosor de la linea y no mas. */
    else{var sz=.72,a1=an+2.82,a2=an-2.82;
      o+='<path d="M'+r2(e[0])+' '+r2(e[1])+'L'+r2(e[0]+Math.cos(a1)*sz)+' '+r2(e[1]+Math.sin(a1)*sz)+
         'L'+r2(e[0]+Math.cos(a2)*sz)+' '+r2(e[1]+Math.sin(a2)*sz)+'Z" fill="'+col+
         '" stroke="'+col+'" stroke-width=".07" stroke-linejoin="miter"/>';}}
  o+='</g>';
  if(sid)o+='<path d="'+pd(P)+'" fill="none" stroke="transparent" stroke-width="1.3" data-sid="'+sid+'" style="cursor:pointer"/>';
  return o;
}

function svgToImg(svg,w,h){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(new Blob([svg.replace('<svg ','<svg width="'+w+'" height="'+h+'" ')],{type:'image/svg+xml;charset=utf-8'}));img.onload=function(){URL.revokeObjectURL(u);res(img);};img.onerror=function(){URL.revokeObjectURL(u);rej(new Error('svg'));};img.src=u;});}

function syncCurva(p){var b=root&&root.querySelector('[data-a="curva"]');if(!b)return;
  var e=selCurva(p);b.disabled=e<0;b.classList.toggle('on',e===1);}

function t(k){var L=I[lang()];return (L&&L[k])||I.es[k]||k;}

function tokenSVG(play,id,xy,v,o){
  var q=v.s(xy[0],xy[1]),mine=id[0]==='o',P=skinP(o.skin||play.skin),col=P.tinta||(play.color||'#E2571C'),cd=P.tinta||(play.colorD||'#4a8ab8'),sel=o.sel&&o.sel.indexOf(id)>=0;
    /* La forma «n» es una sola letra, asi que charAt(1) no dice nada: lleva
     numero igual que «cn». */
  var shp=shapeOf(play,mine?'o':'d'),lt=shp==='n'?'n':shp.charAt(1),lab=lt==='n'?labelOf(play,id,'num'):(lt==='p'?labelOf(play,id,'pos'):'');
  var g='<g data-id="'+id+'" transform="translate('+r2(q[0])+' '+r2(q[1])+')" style="cursor:'+(o.int?'grab':'default')+'">';
  if(sel)g+='<circle r="1.15" fill="none" stroke="'+(P.tx==='#0f172a'?'#0f172a':'#fff')+'" stroke-width=".07" stroke-dasharray=".25 .18"/>';
  /* FICHAS COMO la referencia: EL CONTORNO LLEVA EL COLOR, NO EL RELLENO.
     Gino: «el negro relleno queda muy, muy feo». En la referencia la ficha es un
     contorno con el fondo adentro, y el numero se lee en el color del equipo.
     La cruz es la excepcion -no tiene adentro-, asi que ahi el color sigue
     yendo en el trazo. El relleno es blanco y no P.tl: medido, el tl del
     parquet es casi negro y la ficha salia justo como el relleno que Gino
     no queria. */
  g+=glyph(shp,shp==='x'?'none':'#ffffff',mine?col:cd,mine?col:cd,esc(lab),o.bh===id);
  return g+'</g>';
}

function uid(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

function zRedraw(){
  /* drawCourt() REEMPLAZA EL <svg>, y D.svg se quedaba apuntando al viejo.
     Un svg fuera del documento no tiene getScreenCTM, asi que sPt devolvia
     las coordenadas del cursor sin convertir y la figura recibia numeros de
     pantalla -puntos como [474,338] en una cancha de 28 por 15-. Hay que
     volver a tomar la referencia despues de cada redibujo. */
  drawCourt();
  if(D){var ns=$('#pz-court svg');if(ns)D.svg=ns;}
}

function zig(P,fin){
  /* EL DRIBBLING ES UNA ONDA, NO UN SERRUCHO. Estaba hecho con picos alternados
     unidos por rectas, y se leia «muy guaso» -palabras de Gino-: esquinas duras
     que pesan mas que el recorrido que quieren contar. Una onda muestreada fino
     se lee igual de rapido y no grita.
     Se apaga sola en el ultimo ciclo antes del tramo liso: cortarla de golpe
     dejaba un escalon, y ese tramo liso es el que entra derecho a la punta. */
  var tot=plen(P);if(tot<=0)return P;
  /* Onda chica y apretada, la B de las cuatro que eligio Gino: casi una linea
     con textura, la que menos tapa el recorrido que esta contando. */
  var lim=Math.max(tot-(fin||0),tot*.45),ciclo=.55,amp=.12,paso=.075;
  var Q=[],rec=0,i,d;
  for(i=1;i<P.length;i++){
    var a=P[i-1],b=P[i],sl=dist(a,b);if(!sl)continue;
    var ux=(b[0]-a[0])/sl,uy=(b[1]-a[1])/sl;
    for(d=0;d<sl;d+=paso){var t=rec+d,f=0;
      /* El apagado dura MEDIO ciclo, no uno entero: con uno entero la onda
         venia muriendo tan de a poco que sumaba otro medio metro de recta y el
         palito antes de la flecha se leia larguisimo. */
      if(t<lim)f=amp*Math.sin(2*Math.PI*t/ciclo)*Math.min(1,(lim-t)/(ciclo*.5));
      Q.push([a[0]+ux*d-uy*f,a[1]+uy*d+ux*f]);}
    rec+=sl;}
  Q.push(P[P.length-1]);return Q;}

function zonaDefs(z,id){
  if(z.fill!=='diag'&&z.fill!=='grid')return '';
  /* EL PASO DEL RAYADO ESTA EN METROS DE CANCHA, no en pixeles: la cancha
     mide 28 de ancho, asi que un patron de 4 daba una sola franja gorda
     cruzando toda la figura. 0.62 son unas diez rayas en una zona tipica. */
  var w=.62,l='<path d="M-'+w+' '+w+'L'+w+' -'+w+'M0 '+w*2+'L'+w*2+' 0M-'+w*2+' 0L0 -'+w*2+'" stroke="'+z.col+'" stroke-width=".085" stroke-opacity=".9"/>';
  if(z.fill==='grid')l+='<path d="M-'+w+' -'+w+'L'+w+' '+w+'M0 -'+w*2+'L'+w*2+' 0M-'+w*2+' 0L0 '+w*2+'" stroke="'+z.col+'" stroke-width=".085" stroke-opacity=".9"/>';
  return '<pattern id="'+id+'" width="'+w*2+'" height="'+w*2+'" patternUnits="userSpaceOnUse">'+l+'</pattern>';
}

function zonaFill(z,id){
  /* El rayado y la cuadricula son patrones de verdad, no un relleno con
     opacidad: tienen que leerse igual impresos en blanco y negro. */
  if(z.fill==='solid')return z.col;
  if(z.fill==='diag'||z.fill==='grid')return 'url(#'+id+')';
  return 'none';
}

function zonaManijas(z,v){
  /* Las manijas van FUERA del grupo de la figura, encima de todo: adentro
     quedaban tapadas por el relleno y no se podian agarrar. */
  return z.p.map(function(pt,i){var q=v.s(pt[0],pt[1]);
    return '<circle cx="'+r2(q[0])+'" cy="'+r2(q[1])+'" r=".26" fill="#ffffff" stroke="#0f172a" stroke-width=".09" data-zh="'+i+'" style="cursor:grab"/>';}).join('');
}

function zonaNueva(p,k){
  /* Nace en el medio de lo que se ve, con un tamaño que se nota. */
  var v=mkView(p),cx=v.x+v.w/2,cy=v.y+v.h/2,r=Math.min(v.w,v.h)*.17,pts;
  if(k==='tri')pts=[[cx,cy-r],[cx+r*.95,cy+r*.75],[cx-r*.95,cy+r*.75]];
  else if(k==='rec')pts=[[cx-r,cy-r*.7],[cx+r,cy+r*.7]];
  else pts=[[cx,cy],[cx+r,cy]];
  return {id:uid(),k:k,p:pts.map(function(q){return [r2(q[0]),r2(q[1])];}),
          col:(p.color||'#E2571C'),fill:'none',gr:2};
}

function zonaPath(z,v){
  var q=function(pt){return v.s(pt[0],pt[1]);};
  if(z.k==='cir'){
    var c=q(z.p[0]),e=q(z.p[1]),r=Math.max(.25,Math.hypot(e[0]-c[0],e[1]-c[1]));
    return {tag:'ellipse',at:'cx="'+r2(c[0])+'" cy="'+r2(c[1])+'" rx="'+r2(r)+'" ry="'+r2(r)+'"'};
  }
  var pts=zonaPts(z).map(q);
  return {tag:'path',at:'d="M'+pts.map(function(x){return r2(x[0])+' '+r2(x[1]);}).join('L')+'Z"'};
}

function zonaPts(z){
  /* Los puntos de la figura ya dibujada. El rectangulo se guarda con dos
     esquinas y se muestra con cuatro manijas; el circulo con centro y borde. */
  if(z.k==='tri')return z.p;
  if(z.k==='rec'){var a=z.p[0],b=z.p[1];return [a,[b[0],a[1]],b,[a[0],b[1]]];}
  return z.p;
}

function zonaSVG(z,v,sel,int,u){
  var g=zonaPath(z,v),pid='zp'+u+'_'+z.id,gr=({1:.08,2:.14,3:.22})[z.gr||2];
  var o='<g data-z="'+z.id+'" style="cursor:'+(int?'move':'default')+'">';
  var d=zonaDefs(z,pid); if(d)o+='<defs>'+d+'</defs>';
  /* UNA CAPA QUE RECIBA EL CLICK. Con fill="none" el interior de la figura
     no recibe eventos -medido con elementFromPoint: devolvia el trazo de
     atras-, asi que solo se podia agarrar por la linea del contorno. Esta
     copia transparente la hace agarrable entera. Va primera: los trazos y
     las fichas estan dibujados encima y siguen ganando. */
  if(int)o+='<'+g.tag+' '+g.at+' fill="transparent" stroke="none"/>';
  o+='<'+g.tag+' '+g.at+' fill="'+zonaFill(z,pid)+'" fill-opacity="'+(z.fill==='solid'?'.22':'1')+
     '" stroke="'+z.col+'" stroke-width="'+gr+'" stroke-linejoin="round"/>';
  if(sel)o+='<'+g.tag+' '+g.at+' fill="none" stroke="'+z.col+'" stroke-opacity=".5" stroke-width="'+(gr+.16)+'" stroke-dasharray=".3 .22"/>';
  return o+'</g>';
}

function zonaSel(p){var fr=p.cuadros[ST.fr];return (fr.z||[]).filter(function(z){return z.id===ST.selZ;})[0]||null;}
/* ═══════════════════════ LA CAPA DE LA DEMO ═══════════════════════ */

/* Las mismas teclas del programa. Un atajo que el visitante descubre solo es
   lo que le hace creer la frase «dibujas la jugada sin soltar el teclado». */
/* MOVER no mueve fichas: SELECCIONA UN TRAZO YA DIBUJADO, que es para lo
   que hace falta -«FALTA EL MOVER PARA SELECCIONARLO Y HACERLO CURVO»-.
   Se llama igual que en el producto, donde tambien es la herramienta de
   seleccion y no un arrastre. Las fichas siguen fijas. */
var TECLAS={m:'mover',p:'pase',c:'corte',d:'dribbling',b:'bloqueo',h:'entrega',t:'tiro',g:'erase'};
var HERR=[['mover','MOVER'],['pase','PASE'],['corte','CORTE'],['dribbling','DRIBBLING'],
          ['bloqueo','CORTINA'],['entrega','HAND OFF'],['tiro','TIRO'],['erase','BORRAR']];
var ESTILOS=[['bn','B/N'],['light','CLARO'],['parq','PARQUET']];

/* LAS TRES CANCHAS TRAEN EL CUERNO Y LOS JUGADORES NO SE MUEVEN.
   Gino: «restringi a solamente dibujar un cuerno... porque si no me lo van a
   usar ahi gratis», y despues: «LOS JUGADORES TIENEN QUE ESTAR SIEMPRE FIJOS
   EN LAS 3 CANCHAS, EL USUARIO TENDRIA QUE SOLO DIBUJAR CON LO QUE TIENE EL
   CUERNO».

   Asi que la demo hace una cosa sola: dibujar. Las posiciones vienen puestas
   -son las del sistema CUERNO (HORNS) del producto, copiadas sin tocar- y
   ninguna cancha trae trazos: lo que se ve dibujado lo dibujo el visitante.
   Mover las fichas es armar jugadas, y eso es el programa.

   La tercera cambia una sola ficha: el 4 se abre al 45 izquierdo, que es a
   donde va en la continuacion de la jugada. Da que contar sin dar que
   construir. */
/* LAS TRES CANCHAS SON LOS TRES PASOS DEL CUERNO.
   Gino mando el dibujo de las tres y escribio: «ASI QUIERO LAS 3 CANCHAS...
   NO ESTAN PARADOS ASI LOS JUGADORES». Tenia razon: yo habia puesto la misma
   formacion en las tres, y el cuerno no es una formacion, es una secuencia.
   Estos son los cuadros 1, 2 y 3 del sistema CUERNO (HORNS) del producto,
   copiados sin tocar.

   Puestas asi las fichas, la demo deja un ejercicio de verdad: los cinco ya
   estan donde van en cada paso y lo que falta es el movimiento que lleva de
   uno al otro. Eso es lo que dibuja el visitante. Las fichas no se mueven
   -armar formaciones es el programa-, pero los trazos son todos suyos. */
var PASOS=[
  [[9.98,7.39],[1.5,14.25],[1.5,0.75],[6.2,9.6],[6.79,5.41]],
  [[8.05,11.57],[1.5,14.25],[1.5,0.75],[9.25,10.34],[8.09,4.72]],
  [[9.14,11.68],[1.5,14.25],[1.5,0.75],[7.96,2.05],[7.79,9.76]]
];

var P = newPlay({nombre:'Cuerno', tipo:'atk'});
P.skin='bn'; P.defensa=false;      /* sin defensa: la demo es del ataque */
/* EL NUMERO PELADO ES LA FICHA DE FABRICA, y el circulo marca al que tiene
   la pelota. Es como dibuja la referencia y como lo eligio Gino; con 'cn'
   -circulo con numero- los cinco se ven iguales y no se sabe quien la tiene. */
P.sO='n'; P.sD='n';
P.cuadros=PASOS.map(function(pos){
  return mkFrame(pos.map(function(a){return a.slice();}), ATT.map(defOf), 'o1', [], '', P);
});
ST.cur=P.id; ST.plays=[P];

var fi=0, curva=false, sel=null, usado={pdf:false, png:false, wpp:false}, tocando=null, reprod=null;

var lienzo = raiz.querySelector('.pzd-lienzo');
var barra  = raiz.querySelector('.pzd-bar');
var pie    = raiz.querySelector('.pzd-pie');

/* ── la barra ── */
function btn(a,v,txt,cls){
  return '<button type="button" data-a="'+a+'"'+(v?' data-v="'+v+'"':'')+
         (cls?' class="'+cls+'"':'')+'>'+txt+'</button>';
}
function pintarBarra(){
  var s='';
  /* En la cancha fija las herramientas se ven apagadas: un boton que se
     aprieta y no hace nada se lee como que la pagina esta rota. */
  var trabado = !!reprod;
  HERR.forEach(function(h){
    var k=''; for(var x in TECLAS) if(TECLAS[x]===h[0]) k=x.toUpperCase();
    s+='<button type="button" data-a="t" data-v="'+h[0]+'"'+(trabado?' disabled':'')+
       ' title="'+(trabado?'El cuerno viene dibujado. Pasá a la cancha 2.':h[1]+(k?'  ('+k+')':''))+'"'+
       (ST.tool===h[0]&&!trabado?' class="on"':'')+'>'+h[1]+'</button>';
  });
  /* RECTO POR DEFECTO, CURVA A PEDIDO. El suavizado es del trazo y no del
     dibujo: se elige antes de dibujarlo, como en el producto. Es la
     diferencia entre un corte que va derecho y uno que rodea. */
  s+='<span class="pzd-sep"></span>';
  /* Con un trazo tomado el boton dice como esta ESE trazo y lo cambia; sin
     nada tomado dice como va a salir el proximo. Es un boton solo porque es
     una sola idea: si el trazo va derecho o rodea. */
  var st = sel ? trazoSel() : null;
  var cv = st ? !!st.curva : curva;
  s+='<button type="button" data-a="cv"'+(trabado?' disabled':'')+(cv?' class="on"':'')+
     ' title="'+(st?'Este trazo: recto o curvo.':'Como va a salir el proximo trazo.')+
     '">'+(cv?'CURVO':'RECTO')+'</button>';
  s+='<span class="pzd-sep"></span>';
  ESTILOS.forEach(function(e){
    s+='<button type="button" data-a="k" data-v="'+e[0]+'"'+(P.skin===e[0]?' class="on"':'')+'>'+e[1]+'</button>';
  });
  barra.innerHTML=s;
}

/* ── el pie: cuadros, reproducir y las salidas ── */
function pintarPie(){
  var s='<div class="pzd-cuadros">';
  for(var i=0;i<3;i++)
    s+='<button type="button" data-a="f" data-v="'+i+'"'+(i===fi?' class="on"':'')+
       '>CANCHA '+(i+1)+'</button>';
  s+='</div>';
  s+='<div class="pzd-acc">'+
     btn('rep','','▶ REPRODUCIR')+
     btn('lim','','LIMPIAR')+
     '<span class="pzd-sep"></span>'+
     btn('pdf','', usado.pdf?'PDF ✓':'PDF', usado.pdf?'usado':'')+
     btn('png','', usado.png?'PNG ✓':'PNG', usado.png?'usado':'')+
     btn('wpp','', usado.wpp?'WHATSAPP ✓':'WHATSAPP', usado.wpp?'usado':'')+
     '</div>';
  pie.innerHTML=s;
}

/* ── el dibujo ──
   renderCourt es la del producto. o.int le pide las manijas y los
   data-sid que hacen falta para poder tocar lo dibujado. */
function pintar(){
  CURSKIN=P.skin;
  lienzo.innerHTML=renderCourt(P, fi, {int:true, crop:true, selStroke:sel});
  var sv=lienzo.querySelector('svg');
  if(sv){ sv.style.touchAction='none'; enganchar(sv); }
}

/* ── de la pantalla a la cancha ──
   preserveAspectRatio="xMidYMid meet": la escala es la menor de las dos y
   sobra margen en el eje que no manda. Sin descontarlo el punto se corre, que
   es de donde venia buena parte del «se ve mal» de la primera version. */
function punto(sv, ev){
  var r=sv.getBoundingClientRect(), vb=sv.viewBox.baseVal;
  var k=Math.min(r.width/vb.width, r.height/vb.height);
  var ox=(r.width-vb.width*k)/2, oy=(r.height-vb.height*k)/2;
  var px=(ev.clientX-r.left-ox)/k+vb.x, py=(ev.clientY-r.top-oy)/k+vb.y;
  /* la vista gira la cancha: v.c() deshace ese giro y devuelve metros */
  var v=mkView(P);
  return v.c(px, py);
}

function fr(){return P.cuadros[fi];}
function trazoSel(){
  if(!sel) return null;
  return (fr().t||[]).filter(function(x){return x.id===sel;})[0] || null;
}

/* ── EL TRAZO SE ARMA CLIC A CLIC ──
   Gino: «lo que no me gusto es que tenes que arrastrar para dibujar, la idea
   es hacer click o 2 click, como esta en el programa».

   Es la mecanica del producto y no es un capricho de interfaz: arrastrando,
   un corte que rodea sale con cien puntos temblorosos y despues hay que
   suavizarlo para que no parezca trazado a mano. Clic a clic el entrenador
   pone los tres o cuatro puntos que la jugada tiene de verdad, y el trazo
   nace limpio.

   Como en el programa: cada clic agrega un punto, y se cierra con doble clic
   o volviendo a tocar el ultimo punto. Escape lo cancela, y cambiar de
   herramienta tambien lo termina -un trazo a medias colgado mientras se
   toca otra cosa es de donde salen los trazos de un punto-. Mientras se
   arma, los puntos se ven y el trazo se dibuja hasta donde esta el mouse.

   Los puntos de ST.poly van en el espacio de PANTALLA, no en metros: es como
   los guarda el producto, y v.c() los devuelve a la cancha al cerrarlo. */
var poly=null, ultimoPunto=0;

function previo(hasta){
  var g=lienzo.querySelector('#pzd-prev'); if(!g) return;
  if(!poly){ g.innerHTML=''; return; }
  var v=mkView(P); CURSKIN=P.skin;
  var col=skinP(P.skin).tinta||(P.color||'#E2571C');
  var pts=poly.pts.slice(); if(hasta) pts.push(hasta);
  var m='';
  poly.pts.forEach(function(z){
    m+='<circle cx="'+r2(z[0])+'" cy="'+r2(z[1])+'" r=".22" fill="'+col+'"/>';
  });
  if(pts.length>1)
    m=strokeSVG({tipo:poly.tipo, curva:curva,
                 p:pts.map(function(z){return v.c(z[0],z[1]);})}, v, col, 1)+m;
  g.innerHTML=m;
}

function cerrarPoly(guardar){
  if(!poly) return;
  var q=poly.pts.slice(), t=poly.tipo; poly=null;

  /* El cierre deja un punto encima del anterior -se cierra tocando el ultimo-
     y ese punto doble le pega un codo al trazo justo antes de la punta. El
     producto lo saca asi, por distancia y no por cantidad. */
  while(q.length>2 && dist(q[q.length-1], q[q.length-2])<.3) q.pop();

  /* Dos puntos y 60 cm de largo es el minimo del producto: menos que eso es
     un clic que se fue de mano, no un trazo. Se descarta sin avisar. */
  if(guardar && q.length>1 && plen(q)>=.6){
    var v=mkView(P), nid=uid();
    fr().t.push({id:nid, tipo:t, de:null, curva:curva && q.length>2,
                 p:q.map(function(z){var c=v.c(z[0],z[1]); return [r2(c[0]), r2(c[1])];})});
    /* TERMINADO EL TRAZO, VUELVE A MOVER, y queda elegido. Gino, sobre el
       producto: «al momento que vos terminas de dibujar, yo quiero que
       automaticamente se vuelva a mover». Lo que sigue a dibujar un recorrido
       es casi siempre corregirlo, y asi las manijas ya estan ahi sin un clic
       de por medio. Es la misma linea del Playbook. */
    ST.tool='mover'; sel=nid;
  }
  previo(); pintarBarra(); pintar();
}

function enganchar(sv){
  /* la capa donde se ve el trazo mientras se arma */
  var g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('id','pzd-prev'); sv.appendChild(g);
  if(poly) previo();

  sv.addEventListener('click', function(ev){
    if(reprod) return;
    var p=punto(sv, ev), v=mkView(P), q=v.s(p[0],p[1]);

    if(ST.tool==='mover'){
      var gg=ev.target.closest&&ev.target.closest('[data-sg]');
      sel = gg ? gg.getAttribute('data-sg') : null;
      pintarBarra(); pintar(); return;
    }
    if(ST.tool==='erase'){
      var sid=ev.target.getAttribute&&ev.target.getAttribute('data-sid');
      if(!sid){var h=ev.target.closest&&ev.target.closest('[data-sg]');
               sid=h&&h.getAttribute('data-sg');}
      if(sid){ fr().t=(fr().t||[]).filter(function(x){return x.id!==sid;});
               if(sel===sid) sel=null; pintarBarra(); pintar(); }
      return;
    }
    /* el hand off se coloca con un toque y no se arrastra: es una marca */
    if(ST.tool==='entrega'){
      fr().t.push({id:uid(), tipo:'entrega', p:[[p[0],p[1]]], de:null});
      pintar(); return;
    }

    sel=null;
    if(poly && poly.tipo===ST.tool){
      /* Volver a tocar el ultimo punto cierra el trazo. La ventana de 450 ms
         es la del producto: sin ella, poner dos puntos juntos a proposito
         -que pasa al marcar una curva corta- cerraria el trazo solo. */
      var ul=poly.pts[poly.pts.length-1], ahora=Date.now();
      if(ahora-ultimoPunto<450 && dist(ul,q)<.6){ cerrarPoly(true); return; }
      poly.pts.push(q); ultimoPunto=ahora; previo(); return;
    }
    cerrarPoly(true);                        /* venia otro: se cierra */
    poly={tipo:ST.tool, pts:[q]}; ultimoPunto=Date.now();
    pintarBarra(); previo();
  });

  /* el trazo se dibuja hasta donde esta el mouse: sin esto hay que adivinar
     donde va a caer el proximo punto */
  sv.addEventListener('pointermove', function(ev){
    if(!poly) return;
    var p=punto(sv, ev), v=mkView(P);
    previo(v.s(p[0],p[1]));
  });
  sv.addEventListener('dblclick', function(ev){
    if(poly){ ev.preventDefault(); cerrarPoly(true); }
  });
  /* El clic derecho tambien lo cierra, como en el programa: es la salida
     natural cuando ya pusiste el ultimo punto y no querias volver a tocarlo.
     Se come el menu del navegador solo cuando hay un trazo abierto; si no,
     el visitante pierde el menu de la pagina sin razon. */
  sv.addEventListener('contextmenu', function(ev){
    if(poly){ ev.preventDefault(); cerrarPoly(true); }
  });
}

/* ── reproducir ──
   Pasa por las tres canchas y dentro de cada una dibuja el trazo avanzando,
   que es lo que hace el producto: el sp de renderCourt es el avance del
   trazo, de 0 a 1. */
function reproducir(){
  if(reprod){ clearInterval(reprod); reprod=null; pintar(); pintarPie(); return; }
  var i=0, paso=0;
  fi=0; pintar(); pintarPie();
  reprod=setInterval(function(){
    paso+=.07;
    CURSKIN=P.skin;
    lienzo.innerHTML=renderCourt(P, i, {crop:true, sp:Math.min(1,paso)});
    if(paso>=1.35){
      paso=0; i++;
      if(i>2){ clearInterval(reprod); reprod=null; fi=0; pintar(); pintarPie(); return; }
      fi=i; pintarPie();
    }
  }, 40);
}

/* ── las tres salidas ──
   Una vez cada una. No es una traba tecnica sino la medida justa: el que
   prueba necesita VER que el archivo sale -que es lo que no se cree de una
   pagina- y no necesita mas que eso. */
function gastada(q){
  if(usado[q]) return true;
  usado[q]=true; pintarPie(); return false;
}
/* EL ANCLA LLEVA download Y target A LA VEZ, y no es por las dudas.
   La web vive adentro de un iframe con sandbox, y ese sandbox no trae
   allow-downloads: ahi el click sobre un ancla con download no tira ningun
   error, simplemente NO PASA NADA. Es lo que le pasaba a Gino -«cuando
   apreto png o pdf no se guarda nada»- y no se ve en una consola, porque no
   hay nada que ver. window.open tampoco sirve: el sandbox lo devuelve null.
   Lo unico que atraviesa es un ancla con target.

   Con los dos puestos, cada entorno elige el que puede: en el archivo suelto
   y en una pagina normal manda download y el archivo baja derecho; adentro
   del sandbox se ignora y el archivo se abre en una pestaña, donde el
   visitante lo guarda. Un camino solo dejaria roto uno de los dos lados.

   El revoke espera 12 segundos y no 1,5: si la pestaña todavia no termino de
   leer el blob cuando se lo sacan, lo que abre es una pestaña en blanco. */
function bajar(nom, blob){
  var u=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=u; a.download=nom; a.target='_blank'; a.rel='noopener';
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); }, 12000);
}
/* Las tres canchas una al lado de la otra, como las imprime el producto. */
function hojas(){
  var an=820, al=Math.round(an/cropAR(P));
  return Promise.all(P.cuadros.map(function(f,i){
    return svgToImg(renderCourt(P, i, {crop:true}), an, al);
  })).then(function(ims){
    var gp=16, tot=3*an+2*gp;
    var cv=document.createElement('canvas'); cv.width=tot; cv.height=al;
    var c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,tot,al);
    ims.forEach(function(im,i){ c.drawImage(im, i*(an+gp), 0, an, al); });
    return cv;
  });
}
function salidaPNG(){
  if(gastada('png')) return;
  hojas().then(function(cv){
    cv.toBlob(function(b){ if(b) bajar('mi-sistema.png', b); }, 'image/png');
  });
}
/* El PDF se escribe byte a byte, sin ninguna libreria: es el mismo pdfFrom
   del producto, por eso la hoja sale igual y el archivo pesa lo que pesa. */
function salidaPDF(){
  if(gastada('pdf')) return;
  /* UNA HOJA con las tres canchas, no tres hojas.
     pdfFrom estira la imagen a los 595 x 842 de la A4, asi que una media
     cancha -que es casi cuadrada- puesta sola por hoja sale deformada y
     ademas desperdicia dos tercios del papel. Apiladas entran las tres en
     una hoja y es lo que el entrenador lleva al entrenamiento. */
  var AW=1240, AH=1754, MG=70, TIT=96;      /* A4 a 150 ppp */
  var hueco=18, disp=AH-TIT-MG-hueco*2, ah=Math.floor(disp/3), aw=Math.round(ah*cropAR(P));
  if(aw>AW-MG*2){ aw=AW-MG*2; ah=Math.round(aw/cropAR(P)); }
  Promise.all(P.cuadros.map(function(f,i){
    return svgToImg(renderCourt(P, i, {crop:true}), aw, ah);
  })).then(function(ims){
    var cv=document.createElement('canvas'); cv.width=AW; cv.height=AH;
    var c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,AW,AH);
    c.fillStyle='#0f172a'; c.font='800 46px Arial,Helvetica,sans-serif';
    try{ c.letterSpacing='3px'; }catch(e){}
    c.fillText('PLAYBOOK', MG, 72);
    try{ c.letterSpacing='0px'; }catch(e){}
    c.fillStyle='#111'; c.fillRect(MG, 86, 72, 5);
    /* Con tres apiladas manda el ALTO: la cancha entra a 44% del ancho y
       sobra papel a los costados. Ese aire se usa para numerar los cuadros,
       que es lo que el entrenador necesita para cantarlos en la practica. */
    var x=Math.round((AW-aw)/2);
    ims.forEach(function(im,i){
      var y=TIT+i*(ah+hueco);
      c.drawImage(im, x, y, aw, ah);
      c.fillStyle='#cbd5e1'; c.font='800 92px Arial,Helvetica,sans-serif';
      c.textAlign='right'; c.fillText(String(i+1), x-26, y+78); c.textAlign='left';
    });
    var d=cv.toDataURL('image/jpeg',.92).split(',')[1];
    var bin=atob(d), u=new Uint8Array(bin.length);
    for(var k=0;k<bin.length;k++) u[k]=bin.charCodeAt(k);
    bajar('mi-sistema.pdf', pdfFrom([{w:AW, h:AH, bytes:u}]));
  });
}
/* WhatsApp abre el chat con el mensaje ya armado, como el resto de la web.
   La imagen no viaja en el link -no hay forma de mandarla asi-, por eso la
   baja primero: el visitante la adjunta. */
function salidaWPP(){
  if(gastada('wpp')) return;
  var txt='Mirá el sistema que dibujé con el BASINGAME Playbook.';
  hojas().then(function(cv){
    cv.toBlob(function(b){ if(b) bajar('mi-sistema.png', b); }, 'image/png');
    /* window.open esta bloqueado adentro del sandbox: va por ancla */
    var a=document.createElement('a');
    a.href='https://wa.me/593978939137?text='+encodeURIComponent(txt);
    a.target='_blank'; a.rel='noopener';
    document.body.appendChild(a); a.click(); a.remove();
  });
}

/* ── los controles ── */
/* Limpiar borra lo dibujado en la cancha que se esta mirando. Las fichas no
   se tocan: nunca se movieron. */
function limpiar(){
  poly=null; fr().t=[]; sel=null;
  pintarBarra(); pintar();
}
raiz.addEventListener('click', function(ev){
  var b=ev.target.closest('button[data-a]'); if(!b) return;
  var a=b.getAttribute('data-a'), v=b.getAttribute('data-v');
  if(a==='t'){ cerrarPoly(true); ST.tool=v; pintarBarra(); }
  else if(a==='cv'){
    var st=trazoSel();
    if(st){ st.curva=!st.curva; pintar(); } else curva=!curva;
    pintarBarra();
  }
  else if(a==='k'){ P.skin=v; pintarBarra(); pintar(); }
  else if(a==='f'){ if(reprod) return; fi=+v; /* Arranca mostrando el cuerno: es lo primero que tiene que ver. */
pintarBarra(); pintarPie(); pintar(); }
  else if(a==='rep'){ cerrarPoly(true); reproducir(); }
  else if(a==='lim'){ limpiar(); }
  else if(a==='pdf'){ salidaPDF(); }
  else if(a==='png'){ salidaPNG(); }
  else if(a==='wpp'){ salidaWPP(); }
});
/* El teclado se escucha en el documento y solo cuando la pizarra esta a la
   vista: una tecla atada a la pizarra no llega si el foco quedo en un hijo, y
   atada al documento sin mirar la pantalla le roba la P al que escribe en el
   formulario de contacto. */
document.addEventListener('keydown', function(ev){
  if(ev.metaKey||ev.ctrlKey||ev.altKey) return;
  var e=ev.target; if(e&&(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)||e.isContentEditable)) return;
  var r=raiz.getBoundingClientRect();
  if(r.bottom<80 || r.top>window.innerHeight-80) return;
  if(ev.key==='Escape' && poly){ poly=null; previo(); ev.preventDefault(); return; }
  if(ev.key==='Enter' && poly){ cerrarPoly(true); ev.preventDefault(); return; }
  var id=TECLAS[(ev.key||'').toLowerCase()];
  if(id){ cerrarPoly(true); ST.tool=id; pintarBarra(); ev.preventDefault(); }
});

/* Arranca mostrando el cuerno: es lo primero que tiene que ver. */
pintarBarra(); pintarPie(); pintar();
})();
