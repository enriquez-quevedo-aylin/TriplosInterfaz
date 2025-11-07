import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function generarTriplos() {
  const entrada = document.getElementById("expresion").value.trim();
  const tabla = document.querySelector("#tablaTriplos tbody");
  const salida = document.getElementById("codigoGenerado");
  const resultadoFinal = document.getElementById("resultadoFinal");

  tabla.innerHTML = "";
  if (salida) salida.innerHTML = "";
  if (resultadoFinal) resultadoFinal.innerHTML = "";

  if (!entrada) {
    alert("Ingresa una expresión.");
    return;
  }

  // Separar por '='
  const partes = entrada.split("=");
  if (partes.length !== 2) {
    alert("La expresión debe contener un signo '='");
    return;
  }
  const destino = partes[0].trim();
  const expr = partes[1].trim();

  // Tokenizador
  function tokenize(s) {
    const tokens = [];
    const re = /\s*([A-Za-z_][A-Za-z0-9_]*|\d+(\.\d+)?|[\+\-\*\/\^\(\)])/g;
    let m;
    while ((m = re.exec(s)) !== null) tokens.push(m[1]);
    return tokens;
  }

  // Precedencia
  const prec = { '^': 4, '*': 3, '/': 3, '+': 2, '-': 2 };
  const rightAssoc = { '^': true };

  // Convertir a postfix
  function toPostfix(tokens) {
    const out = [], ops = [];
    for (let tok of tokens) {
      if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok) || /^\d+(\.\d+)?$/.test(tok)) {
        out.push(tok);
      } else if ("+-*/^".includes(tok)) {
        while (ops.length) {
          const top = ops[ops.length - 1];
          if ("+-*/^".includes(top) &&
              ((rightAssoc[tok] && prec[tok] < prec[top]) ||
               (!rightAssoc[tok] && prec[tok] <= prec[top]))) {
            out.push(ops.pop());
          } else break;
        }
        ops.push(tok);
      } else if (tok === '(') {
        ops.push(tok);
      } else if (tok === ')') {
        while (ops.length && ops[ops.length - 1] !== '(') {
          out.push(ops.pop());
        }
        ops.pop();
      }
    }
    while (ops.length) out.push(ops.pop());
    return out;
  }

  // Generar tríplos
  let triplos = [];
  let codigo = [];
  let tempCount = 1;
  let valores = {}; // para calcular el resultado

  try {
    const tokens = tokenize(expr);
    const postfix = toPostfix(tokens);
    const stack = [];

    for (let tok of postfix) {
      if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok) || /^\d+(\.\d+)?$/.test(tok)) {
        stack.push(tok);
      } else if ("+-*/^".includes(tok)) {
        const b = stack.pop();
        const a = stack.pop();
        const res = "T" + (tempCount++);
        triplos.push({ operador: tok, arg1: a, arg2: b, resultado: res });
        codigo.push(`let ${res} = ${a} ${tok} ${b};`);

        // Calcular si es posible
        const valA = isNaN(a) ? valores[a] : parseFloat(a);
        const valB = isNaN(b) ? valores[b] : parseFloat(b);
        if (!isNaN(valA) && !isNaN(valB)) {
          let val;
          switch (tok) {
            case '+': val = valA + valB; break;
            case '-': val = valA - valB; break;
            case '*': val = valA * valB; break;
            case '/': val = valA / valB; break;
            case '^': val = Math.pow(valA, valB); break;
          }
          valores[res] = val;
        }
        stack.push(res);
      }
    }

    const finalToken = stack[0];
    triplos.push({ operador: "=", arg1: finalToken, arg2: "", resultado: destino });
    codigo.push(`let ${destino} = ${finalToken};`);
    codigo.push(`console.log(${destino});`);

    // Calcular resultado final
    valores[destino] = valores[finalToken];

  } catch (e) {
    alert("Error: " + e.message);
    return;
  }

  // Mostrar en tabla
  triplos.forEach((t, i) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${i + 1}</td>
      <td>${t.operador}</td>
      <td>${t.arg1}</td>
      <td>${t.arg2}</td>
      <td>${t.resultado}</td>
    `;
    tabla.appendChild(fila);
  });

  // Mostrar código
  salida.innerHTML = `<pre>${codigo.join("\n")}</pre>`;

  // Mostrar resultado final
  const resultado = valores[destino];
  if (resultado !== undefined && !isNaN(resultado)) {
    resultadoFinal.innerHTML = `<strong>Resultado final:</strong> ${destino} = <span style="color:green">${resultado}</span>`;
  } else {
    resultadoFinal.innerHTML = `<strong>Resultado final:</strong> No se pudo calcular (faltan valores numéricos).`;
  }
}

window.generarTriplos = generarTriplos;
