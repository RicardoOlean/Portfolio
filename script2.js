const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* Modal elements */
const modal = $('#modal');
const modalTitle = $('#modal-title');
const modalBody = $('#modal-body');
const modalClose = $('#modal-close');
const modalClose2 = $('#modal-close-2');
const modalBackdrop = document.querySelector('.modal-backdrop');

/* Open first button */
const openFirst = $('#open-first');

/* All cards */
const cards = $$('.card');

/* default configurations */
let attempts = 5;

/* Show modal helper */
function openModal(title, contentBuilder) {
  modalTitle.textContent = title;
  // Clear body
  modalBody.innerHTML = '';
  // build content (function receives container)
  contentBuilder(modalBody);
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  // focus first input if exists
  const firstInput = modalBody.querySelector('input, button, textarea');
  if (firstInput) firstInput.focus();
}

/* Close modal helper */
function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

/* Close handlers */
modalClose.addEventListener('click', closeModal);
modalClose2.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* Map: exercise id -> builder function */
const exerciseMap = {};

/* Utility: show result with style */
function updateResultElement(el, text, type) {
  el.innerHTML = text;
  el.classList.remove('success','warning','error','info','show');
  el.classList.add(type, 'show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

/* Utility: attach Enter key to input to run handler */
function attachEnter(inputEl, fn) {
  if (!inputEl) return;
  inputEl.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      fn();
    }
  });
}


function simpleBuilder(title, promptHtml, inputs, handler) {
  // inputs: [{id,type,placeholder,label}]
  return function(container) {
    const left = document.createElement('div'); left.className = 'exercise-box';
    left.innerHTML = `<h4>${title}</h4><p>${promptHtml}</p>`;

    const right = document.createElement('div'); right.className = 'controls';
    inputs.forEach(inp => {
      const label = document.createElement('label'); label.textContent = inp.label || '';
      const input = document.createElement('input');
      input.type = inp.type || 'text';
      input.id = inp.id;
      if (inp.placeholder) input.placeholder = inp.placeholder;
      right.appendChild(label);
      right.appendChild(input);
    });

    const btn = document.createElement('button'); btn.className = 'small-btn btn';
    btn.textContent = 'Verificar';
    right.appendChild(btn);
    const res = document.createElement('div'); res.className = 'result'; res.id = `r-${Math.random().toString(36).slice(2,7)}`;
    right.appendChild(res);

    container.appendChild(left);
    container.appendChild(right);

    // Handler wiring
    btn.addEventListener('click', () => handler(right, res));
    // attach Enter to every input
    right.querySelectorAll('input').forEach(i => attachEnter(i, () => handler(right, res)));
  };
}



/* 1 - Idade */
exerciseMap[1] = simpleBuilder(
  '1º Exercício — Idade',
  'Digite a sua idade (inteiro).',
  [{id:'idade', type:'number', label:'Idade'}],
  (ctx, feedback) => {
    const val = ctx.querySelector('#idade').value.trim();
    if (val === '') return updateResultElement(feedback, 'Inválido. Digite sua idade','error');
    const n = Number(val);
    if (!Number.isInteger(n) || n < 0) return updateResultElement(feedback, 'Inválido. O número precisa ser inteiro','error');
    if (n < 18) updateResultElement(feedback, 'Menor de idade','warning');
    else if (n <= 100) updateResultElement(feedback, 'Maior de idade','success');
    else updateResultElement(feedback, 'Idade inválida','error');
  }
);

/* 2 - Par / ímpar */
exerciseMap[2] = simpleBuilder(
  '2º Exercício — Par / Ímpar',
  'Digite um número inteiro positivo.',
  [{id:'numero', type:'number', label:'Número'}],
  (ctx, feedback) => {
    const val = ctx.querySelector('#numero').value.trim();
    if (val === '') return updateResultElement(feedback, 'Inválido. Digite um número','error');
    const n = Number(val);
    if (!Number.isInteger(n) || n <= 0) return updateResultElement(feedback, 'Inválido. O número precisa ser inteiro e > 0','error');
    updateResultElement(feedback, `O número ${n} é ${n % 2 === 0 ? 'par' : 'ímpar'}`, n % 2 === 0 ? 'success' : 'warning');
  }
);

/* 3 - Maior */
exerciseMap[3] = simpleBuilder(
  '3º Exercício — Maior / Menor',
  'Digite dois números. O sistema dirá qual é maior.',
  [{id:'num1', type:'number', label:'Número 1'}, {id:'num2', type:'number', label:'Número 2'}],
  (ctx, feedback) => {
    const a = ctx.querySelector('#num1').value.trim(), b = ctx.querySelector('#num2').value.trim();
    if (a === '' || b === '') return updateResultElement(feedback, 'Inválido. Preencha os dois campos','error');
    const n1 = Number(a), n2 = Number(b);
    if (isNaN(n1) || isNaN(n2)) return updateResultElement(feedback, 'Números inválidos','error');
    if (n1 === n2) updateResultElement(feedback, `${n1} e ${n2} são iguais`,'info');
    else if (n1 > n2) updateResultElement(feedback, `O número ${n1} é maior`,'success');
    else updateResultElement(feedback, `O número ${n2} é maior`,'warning');
  }
);

/* 4 - Senha */
exerciseMap[4] = simpleBuilder(
  '4º Exercício — Senha',
  'Senha correta: <code>202525</code>. Você tem 5 tentativas.',
  [{id:'senha', type:'password', label:'Senha'}],
  (ctx, feedback) => {
    const s = ctx.querySelector('#senha').value.trim();
    if (s === '') return updateResultElement(feedback, 'Inválido. Digite uma senha','error');
    const tent = Number(s);
    const senha = 202525;
    if (tent === senha) { attempts = 5; updateResultElement(feedback, 'Seu acesso está permitido','success'); }
    else {
      attempts--;
      if (attempts > 0) updateResultElement(feedback, `Acesso negado. Você possui ${attempts} tentativa(s)!`,'warning');
      else updateResultElement(feedback, 'Seu acesso está bloqueado!','error');
    }
  }
);

/* 5 - Temperatura */
exerciseMap[5] = simpleBuilder(
  '5º Exercício — Temperatura',
  'Digite a temperatura em °C e veja a descrição do ambiente.',
  [{id:'temperatura', type:'number', label:'Temperatura (°C)'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#temperatura').value.trim();
    if (v === '') return updateResultElement(feedback, 'Inválido. Digite a temperatura atual','error');
    const t = Number(v);
    if (t > 0 && t < 18) updateResultElement(feedback,'Ambiente frio','info');
    else if (t <= 0) updateResultElement(feedback,'Ambiente extremamente frio','info');
    else if (t >= 18 && t <= 25) updateResultElement(feedback,'Ambiente agradável','success');
    else if (t > 25 && t <= 30) updateResultElement(feedback,'Ambiente quente','warning');
    else updateResultElement(feedback,'Ambiente extremamente quente','error');
  }
);

/* 6 - Tabuada */
exerciseMap[6] = simpleBuilder(
  '6º Exercício — Tabuada',
  'Digite um número inteiro entre 1 e 9.',
  [{id:'tabuada', type:'number', label:'Número (1-9)'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#tabuada').value.trim();
    if (v === '') return updateResultElement(feedback, 'Digite um número','error');
    const n = Number(v);
    if (!Number.isInteger(n)) return updateResultElement(feedback,'Inválido. O número precisa ser inteiro','error');
    if (n < 1 || n > 9) return updateResultElement(feedback, 'Inválido. Digite um número de 1 a 9','error');
    let result = `Tabuada do ${n}:<br>`;
    for (let i=1;i<=10;i++) result += `${n} x ${i} = ${n*i}<br>`;
    feedback.innerHTML = result;
    feedback.classList.remove('success','warning','error','info'); feedback.classList.add('info','show');
    setTimeout(()=> feedback.classList.remove('show'), 2400);
  }
);

/* 7 - Jokenpo */
exerciseMap[7] = simpleBuilder(
  '7º Exercício — Pedra, Papel ou Tesoura',
  'Digite: pedra, papel ou tesoura',
  [{id:'jokenpo', type:'text', label:'Escolha'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#jokenpo').value.trim().toLowerCase();
    const choices = ['pedra','papel','tesoura'];
    const idx = choices.indexOf(v);
    if (idx === -1) return updateResultElement(feedback,'Inválido. Escolha entre pedra, papel ou tesoura','error');
    const comp = Math.floor(Math.random()*3);
    if (idx === comp) updateResultElement(feedback,'Jogo empatado','info');
    else if ((idx === 0 && comp === 2) || (idx === 1 && comp === 0) || (idx === 2 && comp === 1)) updateResultElement(feedback,'Jogador venceu','success');
    else updateResultElement(feedback,'A máquina venceu','error');
  }
);

/* 8 - Fatorial */
exerciseMap[8] = simpleBuilder(
  '8º Exercício — Fatorial',
  'Digite um número inteiro não-negativo',
  [{id:'factor', type:'number', label:'Número'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#factor').value.trim();
    if (v === '') return updateResultElement(feedback,'Digite um número válido','error');
    const n = Number(v);
    if (!Number.isInteger(n)) return updateResultElement(feedback,'Inválido. O número precisa ser inteiro','error');
    if (n < 0) return updateResultElement(feedback,'Inválido. Número não pode ser negativo','error');
    let f = 1;
    for (let i=1;i<=n;i++) f *= i;
    updateResultElement(feedback, `Fatorial de ${n} é ${f}`, 'success');
  }
);

/* 9 - Saudação */
exerciseMap[9] = simpleBuilder(
  '9º Exercício — Saudação',
  'Digite seu nome (somente letras).',
  [{id:'name2', type:'text', label:'Nome'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#name2').value.trim();
    if (v === '') return updateResultElement(feedback,'Inválido. Digite o seu nome','error');
    if (/\d/.test(v)) return updateResultElement(feedback,'Inválido. Números não são reconhecidos','error');
    updateResultElement(feedback, `Olá, ${v}! Prazer em conhecê-lo`, 'success');
  }
);

/* 10 - Matéria favorita */
exerciseMap[10] = simpleBuilder(
  '10º Exercício — Matéria Favorita',
  'Digite sua matéria favorita.',
  [{id:'materiaFav', type:'text', label:'Matéria'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#materiaFav').value.trim();
    if (v === '') return updateResultElement(feedback,'Inválido. Digite a sua matéria favorita','error');
    if (/\d/.test(v)) return updateResultElement(feedback,'Inválido. Números não são reconhecidos','error');
    updateResultElement(feedback, `A matéria de ${v} é uma boa escolha`, 'success');
  }
);

/* 11 - Data */
exerciseMap[11] = simpleBuilder(
  '11º Exercício — Data',
  'Informe a data atual.',
  [{id:'date', type:'date', label:'Data'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#date').value.trim();
    if (v === '') return updateResultElement(feedback,'Inválido. Digite a data de hoje','error');
    updateResultElement(feedback, `Seja bem-vindo em ${v}`, 'success');
  }
);

/* 12 - Calculadora */
exerciseMap[12] = simpleBuilder(
  '12º Exercício — Calculadora',
  'Informe dois números e a operação: + - * /',
  [{id:'number1', type:'number', label:'Número 1'},{id:'number2', type:'number', label:'Número 2'},{id:'oper', type:'text', label:'Operação (+ - * /)'}],
  (ctx, feedback) => {
    const a = parseFloat(ctx.querySelector('#number1').value.trim());
    const b = parseFloat(ctx.querySelector('#number2').value.trim());
    const op = ctx.querySelector('#oper').value.trim();
    if (isNaN(a) || isNaN(b)) return updateResultElement(feedback,'Inválido. Digite os números','error');
    let out;
    if (op === '+') out = `${a} + ${b} = ${(a+b).toFixed(2)}`;
    else if (op === '-') out = `${a} - ${b} = ${(a-b).toFixed(2)}`;
    else if (op === '*') out = `${a} * ${b} = ${(a*b).toFixed(2)}`;
    else if (op === '/') out = `${a} / ${b} = ${(a/b).toFixed(2)}`;
    else return updateResultElement(feedback,'Inválido. Operação não reconhecida','error');
    updateResultElement(feedback, out, 'info');
  }
);

/* 13 - Média 3 notas */
exerciseMap[13] = simpleBuilder(
  '13º Exercício — Média',
  'Digite 3 notas (números >= 0).',
  [{id:'nt1', type:'number', label:'Nota 1'},{id:'nt2', type:'number', label:'Nota 2'},{id:'nt3', type:'number', label:'Nota 3'}],
  (ctx, feedback) => {
    const n1 = parseFloat(ctx.querySelector('#nt1').value.trim());
    const n2 = parseFloat(ctx.querySelector('#nt2').value.trim());
    const n3 = parseFloat(ctx.querySelector('#nt3').value.trim());
    if (isNaN(n1) || isNaN(n2) || isNaN(n3)) return updateResultElement(feedback,'Inválido. Digite as 3 notas','error');
    if (n1 < 0 || n2 < 0 || n3 < 0) return updateResultElement(feedback,'Inválido. Nota não pode ser negativa','error');
    const media = (n1 + n2 + n3) / 3;
    updateResultElement(feedback, `Média: ${media.toFixed(1)}`, 'success');
  }
);

/* 14 - Pintura (litros) */
exerciseMap[14] = simpleBuilder(
  '14º Exercício — Litros de tinta',
  'Informe largura e altura; considere 1 litro cobre 2 m² (exemplo).',
  [{id:'width', type:'number', label:'Largura (m)'},{id:'height', type:'number', label:'Altura (m)'}],
  (ctx, feedback) => {
    const w = parseFloat(ctx.querySelector('#width').value.trim());
    const h = parseFloat(ctx.querySelector('#height').value.trim());
    if (isNaN(w) || isNaN(h)) return updateResultElement(feedback,'Inválido. Digite largura e altura','error');
    if (w <= 0) return updateResultElement(feedback,'A largura precisa ser maior que 0','warning');
    if (h <= 0) return updateResultElement(feedback,'A altura precisa ser maior que 0','warning');
    const area = w * h;
    const paint = (area / 2);
    updateResultElement(feedback, `Vão ser necessários ${paint.toFixed(2)} litros de tinta`, 'success');
  }
);

/* 15 - Diferença */
exerciseMap[15] = simpleBuilder(
  '15º Exercício — Diferença',
  'Informe 2 números; será mostrada a diferença absoluta.',
  [{id:'nn1', type:'number', label:'Número 1'},{id:'nn2', type:'number', label:'Número 2'}],
  (ctx, feedback) => {
    const a = parseFloat(ctx.querySelector('#nn1').value.trim());
    const b = parseFloat(ctx.querySelector('#nn2').value.trim());
    if (isNaN(a) || isNaN(b)) return updateResultElement(feedback,'Inválido. Digite os números','error');
    const diff = Math.abs(a - b);
    updateResultElement(feedback, `A diferença é ${diff.toFixed(2)}`, 'success');
  }
);

/* 16 - Divisibilidade */
exerciseMap[16] = simpleBuilder(
  '16º Exercício — Divisibilidade',
  'Verifica se o primeiro número é múltiplo do segundo.',
  [{id:'numberr1', type:'number', label:'Número 1'},{id:'numberr2', type:'number', label:'Número 2'}],
  (ctx, feedback) => {
    const a = parseFloat(ctx.querySelector('#numberr1').value.trim());
    const b = parseFloat(ctx.querySelector('#numberr2').value.trim());
    if (isNaN(a) || isNaN(b)) return updateResultElement(feedback,'Inválido. Digite os números','error');
    if (b === 0) return updateResultElement(feedback,'Não é possível dividir por 0','error');
    if (a % b === 0) updateResultElement(feedback, `${a} é múltiplo de ${b}`, 'success');
    else updateResultElement(feedback, `${a} não é múltiplo de ${b}`, 'info');
  }
);

/* 17 - Formulário (nome, cpf, email, senha, genero) */
exerciseMap[17] = function(container) {
  // custom builder with password/email types
  const left = document.createElement('div'); left.className = 'exercise-box';
  left.innerHTML = `<h4>17º Exercício — Validação de Formulário</h4><p>Preencha os campos: nome, CPF, e-mail, senha e gênero.</p>`;

  const right = document.createElement('div'); right.className = 'controls';
  right.innerHTML = `
    <label>Nome</label><input id="name" type="text" placeholder="Seu nome">
    <label>CPF</label><input id="cpf" type="text" placeholder="000.000.000-00">
    <label>Email</label><input id="email" type="email" placeholder="seuemail@gmail.com">
    <label>Senha</label><input id="password" type="password" placeholder="senha123">
    <label>Gênero</label><input id="gender" type="text" placeholder="Como se identifica?">
    <button id="form-btn" class="small-btn btn">Login</button>
    <div class="result" id="r-form"></div>
  `;
  container.appendChild(left); container.appendChild(right);

  function verifyCPF(c){
    c = c.replace(/\D/g, '');
    if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
    const calc = (slice) => {
      const s = c.slice(0, slice).split('').reduce((acc,tt,i) => acc + Number(tt)*(slice+1-i),0);
      return (s * 10 % 11 % 10);
    };
    return calc(9) == Number(c[9]) && calc(10) == Number(c[10]);
  }

  document.getElementById('form-btn').addEventListener('click', () => {
    const name = right.querySelector('#name').value.trim();
    const cpf = right.querySelector('#cpf').value.trim();
    const email = right.querySelector('#email').value.trim();
    const pwd = right.querySelector('#password').value.trim();
    const gender = right.querySelector('#gender').value.trim();
    const out = $('#r-form', right);

    if (name === '') return updateResultElement(out,'Digite seu nome','error');
    if (name.length < 5) return updateResultElement(out,'Seu nome precisa ter ao menos 5 caracteres','warning');
    if (cpf === '') return updateResultElement(out,'Digite seu CPF','error');
    if (!verifyCPF(cpf)) return updateResultElement(out,'CPF inválido','error');
    const emailRE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '') return updateResultElement(out,'Digite seu email','error');
    if (!emailRE.test(email)) return updateResultElement(out,'Email inválido','error');
    if (pwd === '') return updateResultElement(out,'Digite uma senha','error');
    if (pwd.length < 3) return updateResultElement(out,'A senha precisa ter no mínimo 3 caracteres','warning');
    if (gender === '') return updateResultElement(out,'Selecione seu gênero','error');
    if (/\d/.test(gender)) return updateResultElement(out,'Inválido. Números não são reconhecidos','error');
    updateResultElement(out,'Seu cadastro foi realizado','success');
  });

  // Enter handler
  right.querySelectorAll('input').forEach(i => attachEnter(i, () => $('#form-btn').click()));
};

/* 18 - Vetor 5 */
exerciseMap[18] = simpleBuilder(
  '18º Exercício — Vetor 5',
  'Digite 5 inteiros para soma, média, maior e menor.',
  [{id:'n1', type:'number', label:'N1'},{id:'n2', type:'number', label:'N2'},{id:'n3', type:'number', label:'N3'},{id:'n4', type:'number', label:'N4'},{id:'n5', type:'number', label:'N5'}],
  (ctx, feedback) => {
    const arr = [1,2,3,4,5].map(i => parseInt(ctx.querySelector(`#n${i}`).value.trim()));
    if (arr.some(x => isNaN(x))) return updateResultElement(feedback,'Inválido. Preencha com números inteiros','error');
    const soma = arr.reduce((a,b)=>a+b,0);
    const media = soma / arr.length;
    const maior = Math.max(...arr);
    const menor = Math.min(...arr);
    updateResultElement(feedback, `Soma: ${soma}, Média: ${media.toFixed(2)}, Maior: ${maior}, Menor: ${menor}`, 'info');
  }
);

/* 19 - Vetor 8 (média) */
exerciseMap[19] = simpleBuilder(
  '19º Exercício — Vetor 8',
  'Digite 8 inteiros para calcular média aritmética.',
  [{id:'nmro1',type:'number',label:'1'},{id:'nmro2',type:'number',label:'2'},{id:'nmro3',type:'number',label:'3'},{id:'nmro4',type:'number',label:'4'},{id:'nmro5',type:'number',label:'5'},{id:'nmro6',type:'number',label:'6'},{id:'nmro7',type:'number',label:'7'},{id:'nmro8',type:'number',label:'8'}],
  (ctx, feedback) => {
    const arr = [1,2,3,4,5,6,7,8].map(i => parseInt(ctx.querySelector(`#nmro${i}`).value.trim()));
    if (arr.some(x => isNaN(x))) return updateResultElement(feedback,'Inválido. Preencha com números inteiros','error');
    const media = (arr.reduce((a,b)=>a+b,0) / arr.length);
    updateResultElement(feedback, `Média aritmética: ${media.toFixed(2)}`,'success');
  }
);

/* 20 - Vetor 10 pares */
exerciseMap[20] = simpleBuilder(
  '20º Exercício — Números pares',
  'Digite 10 inteiros; o sistema retorna os pares.',
  [{id:'numPar',type:'number',label:'1'},{id:'numPar2',type:'number',label:'2'},{id:'numPar3',type:'number',label:'3'},{id:'numPar4',type:'number',label:'4'},{id:'numPar5',type:'number',label:'5'},{id:'numPar6',type:'number',label:'6'},{id:'numPar7',type:'number',label:'7'},{id:'numPar8',type:'number',label:'8'},{id:'numPar9',type:'number',label:'9'},{id:'numPar10',type:'number',label:'10'}],
  (ctx, feedback) => {
    const ids = ['numPar','numPar2','numPar3','numPar4','numPar5','numPar6','numPar7','numPar8','numPar9','numPar10'];
    const arr = ids.map(id => parseInt(ctx.querySelector(`#${id}`).value.trim()));
    if (arr.some(x => isNaN(x))) return updateResultElement(feedback,'Inválido. Digite um número em cada campo','error');
    if (arr.some(x => !Number.isInteger(x))) return updateResultElement(feedback,'Inválido. O número precisa ser inteiro','error');
    const pares = arr.filter(n => n % 2 === 0);
    updateResultElement(feedback, `Os números pares são: ${pares.join(', ') || 'Nenhum'}`, 'success');
  }
);

/* 21 - Nomes em lista */
exerciseMap[21] = simpleBuilder(
  '21º Exercício — Buscar nome',
  'Digite um nome para procurar numa lista pré-definida.',
  [{id:'nomes', type:'text', label:'Nome'}],
  (ctx, feedback) => {
    const v = ctx.querySelector('#nomes').value.trim();
    if (v === '') return updateResultElement(feedback,'Digite um nome','error');
    const nomes = ["Kauan","Helena","Robert","Lucca","Giovanna","Gabriela","Fernanda","Thiago","Mateus","Yasmin"];
    const idx = nomes.findIndex(n => n.toLowerCase() === v.toLowerCase());
    if (idx !== -1) updateResultElement(feedback, `Este nome encontra-se na posição ${idx}`, 'success');
    else updateResultElement(feedback,'Inválido. Este nome não foi encontrado','error');
  }
);

/* 22 - 20 idades (média e acima da média) */
exerciseMap[22] = (function(){
  // Build dynamic builder expecting 20 inputs
  const inputs = Array.from({length:20}, (_,i) => ({id: `idade${i+1}`, type:'number', label:`Idade ${i+1}`}));
  return simpleBuilder(
    '22º Exercício — 20 idades',
    'Insira 20 idades (inteiros). Será calculada a média e quem está acima dela.',
    inputs,
    (ctx, feedback) => {
      const arr = Array.from({length:20}, (_,i) => parseInt(ctx.querySelector(`#idade${i+1}`).value.trim()));
      if (arr.some(x => isNaN(x))) return updateResultElement(feedback,'Inválido. Digite as idades','error');
      if (arr.some(x => !Number.isInteger(x))) return updateResultElement(feedback,'Inválido. As idades precisam ser inteiros','error');
      if (arr.some(x => x < 0)) return updateResultElement(feedback,'Inválido. Idade não pode ser negativa','error');
      const soma = arr.reduce((a,b)=>a+b,0);
      const media = soma / arr.length;
      const acima = arr.filter(x => x > media);
      updateResultElement(feedback, `Média: ${media.toFixed(2)}, acima da média: ${acima.join(', ') || 'Nenhum'}`, 'success');
    }
  );
})();

cards.forEach(card => {
  card.addEventListener('click', () => {
    const id = Number(card.dataset.ex);
    const builder = exerciseMap[id];
    if (!builder) return openModal('Erro', c => c.innerHTML = '<p>Exercício não implementado.</p>');
    openModal(card.querySelector('h3').textContent + ' — ' + card.querySelector('.card-head span')?.textContent, builder);
  });
});

/* open first exercise shortcut */
openFirst.addEventListener('click', () => {
  const builder = exerciseMap[1];
  openModal('1º Exercício — Idade', builder);
});

