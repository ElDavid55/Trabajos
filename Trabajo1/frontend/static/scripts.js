// ----- Elementos de la página -----
const piedra = document.getElementById("piedra");
const papel = document.getElementById("papel");
const tijera = document.getElementById("tijera");

const imgPersona = document.querySelector("#tu img");
const imgCompu = document.querySelector("#cpu img");

const confirmar = document.getElementById("confirmar");
const mensaje = document.getElementById("msg");
const salir = document.getElementById("salir");
const reiniciar = document.getElementById("reiniciar");

const numGanadas = document.getElementById("ganadas");
const numEmpates = document.getElementById("empates");
const numPerdidas = document.getElementById("perdidas");


const botones = [piedra, papel, tijera];

const gana={
    piedra: "tijera",
    papel: "piedra",
    tijera: "papel" 
}

//contadores

let ganadas = 0;
let empates = 0;
let perdidas = 0;

const imgInterrogacion = imgCompu.src;

let eleccion = null;

// Es true mientras la ruleta está girando
let girando = false;


// =========================================
// SONIDO 
// =========================================
let audioCtx = null;

function sonido(frecuencia, duracion, volumen, tipo) {
    if (!audioCtx) return;

    const oscilador = audioCtx.createOscillator();
    const ganancia = audioCtx.createGain();

    oscilador.type = tipo || "square";
    oscilador.frequency.value = frecuencia;

  // El volumen baja rápido para que suene como un "tic"
    ganancia.gain.setValueAtTime(volumen, audioCtx.currentTime);
    ganancia.gain.exponentialRampToValueAtTime(0.0000000001, audioCtx.currentTime + duracion);

    oscilador.connect(ganancia);
    ganancia.connect(audioCtx.destination);

    oscilador.start();
    oscilador.stop(audioCtx.currentTime + duracion);
}

// "Clic" seco de la ruleta (ruido corto + un golpe grave, como al pasar cada objeto)
function sonidoTic() {
    if (!audioCtx) return;

    const t = audioCtx.currentTime;
    const largo = Math.floor(audioCtx.sampleRate * 0.03);
    const buffer = audioCtx.createBuffer(1, largo, audioCtx.sampleRate);
    const datos = buffer.getChannelData(0);

  // Ruido que se apaga rápido
    for (let i = 0; i < largo; i++) {
        datos[i] = (Math.random() * 2 - 1) * (1 - i / largo);
}

    const ruido = audioCtx.createBufferSource();
    ruido.buffer = buffer;

    const filtro = audioCtx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.value = 2000 + Math.random() * 400;
    filtro.Q.value = 1.0;

    const ganancia = audioCtx.createGain();
    ganancia.gain.value = 0.10;

    ruido.connect(filtro);
    filtro.connect(ganancia);
    ganancia.connect(audioCtx.destination);
    ruido.start(t);

  // Golpe grave suave debajo del clic
    sonido(170, 0.10, 0.1, "sine");
}

// Sonido final: golpe grave + campanitas que suben (como al revelar el premio)
function sonidoFinal() {
    sonido(110, 0.35, 0.4, "sine");

    const notas = [690, 880, 1100, 1320, 1760];
    notas.forEach((frecuencia, i) => {
    setTimeout(() => sonido(frecuencia, 0.5, 0.18, "triangle"), 100 + i * 80);
});
}


// =========================================
// 1. La persona elige una opción
// =========================================
function jugador(botonElegido) {
  if (girando) return;   // no se puede elegir mientras gira

    eleccion = botonElegido;

    imgPersona.src = botonElegido.querySelector("img").src;
    imgCompu.src = imgInterrogacion;

    confirmar.hidden = false;
    mensaje.textContent = "Elegiste " + botonElegido.id + ". Pulsa Confirmar para jugar.";
}


// =========================================
// 2. La computadora elige con efecto de ruleta
// =========================================
function jugar_cpu() {

  // Primero se decide el resultado final al azar
  const indiceFinal = Math.floor(Math.random() * botones.length);

  const pasos = 24;   // cuántas imágenes pasan antes de detenerse

  // Se calcula dónde empezar para que el último paso caiga en el resultado
    const inicio = ((indiceFinal - pasos) % 3 + 3) % 3;

    girando = true;
    mensaje.textContent = "Girando...";

    let paso = 0;

    function siguiente() {
    paso++;

    // Muestra la siguiente imagen de la ruleta
    const boton = botones[(inicio + paso) % 3];
    imgCompu.src = boton.querySelector("img").src;
    sonidoTic();

    if (paso < pasos) {
      // Cada vuelta tarda más: la ruleta va frenando
      const espera = 45 + paso * paso * 0.45;
        setTimeout(siguiente, espera);
    } else {
      // Terminó: suena el sonido final
        sonidoFinal();
        girando = false;
        mensaje.textContent = "La computadora eligió. Elige de nuevo para otra ronda.";
        calcularResultado(eleccion.id, botones[indiceFinal].id);
    }
}

siguiente();
}


//calcula quien gano y lo suma

function calcularResultado(persona, cpu) {
    if (persona === cpu) {
        empates++;
        mensaje.textContent = `Empate (${persona} vs ${cpu}). Elige de nuevo.`;
    } else if (gana[persona] === cpu) {
        ganadas++;
        mensaje.textContent = `¡Ganaste! ${persona} vence a ${cpu}. Elige de nuevo.`;
    } else {
        perdidas++;
        mensaje.textContent = `Perdiste. ${cpu} vence a ${persona}. Elige de nuevo.`;
    }

    numGanadas.textContent = ganadas;
    numEmpates.textContent = empates;
    numPerdidas.textContent = perdidas;
}


// =========================================
// 3. Al confirmar, gira la ruleta
// =========================================
function confirmarJugada() {
    if (eleccion === null || girando) return;

  // El navegador solo permite sonido después de un clic, por eso se crea aquí
    if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

    confirmar.hidden = true;
    jugar_cpu();
}


// =========================================
// 4. Reiniciar
// =========================================
function reiniciarJuego() {
    if (girando) return;

    eleccion = null;
    imgPersona.src = imgInterrogacion;
    imgCompu.src = imgInterrogacion;
    confirmar.hidden = true;
    ganadas = 0;
    empates = 0;
    perdidas = 0;
    numGanadas.textContent = 0;
    numEmpates.textContent = 0;
    numPerdidas.textContent = 0;
    mensaje.textContent = "Haz tu primera jugada";
}


// =========================================
// Eventos
// =========================================
piedra.addEventListener("click", () => jugador(piedra));
papel.addEventListener("click", () => jugador(papel));
tijera.addEventListener("click", () => jugador(tijera));

confirmar.addEventListener("click", confirmarJugada);
reiniciar.addEventListener("click", reiniciarJuego);