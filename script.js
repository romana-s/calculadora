const display = document.getElementById('display');
const buttons = document.querySelectorAll('.buttons button');

// ===== Rola automaticamente =====
function rolarParaBaixo() {
    display.scrollTop = display.scrollHeight;
}

// ===== Função para verificar se é operador =====
function ehOperador(char) {
    return ['+', '-', '*', '/', '%'].includes(char);
}

// ===== Função para pegar último caractere =====
function ultimoCaractere() {
    return display.value.trim().slice(-1);
}

// ===== Função para verificar se pode adicionar operador =====
function podeAdicionarOperador(operador) {
    const valor = display.value.trim();
    
    // Não permite operador no início (exceto -)
    if (valor === '' && operador !== '-') {
        return false;
    }
    
    // Não permite operadores consecutivos
    const ultimo = ultimoCaractere();
    if (ehOperador(ultimo)) {
        return false;
    }
    
    return true;
}

// ===== Função para verificar se pode adicionar ponto =====
function podeAdicionarPonto() {
    const valor = display.value;
    
    // Se estiver vazio, adiciona 0. antes
    if (valor === '') {
        return true;
    }
    
    // Pega o último número (após o último operador)
    const ultimoNumero = valor.split(/[\+\-\*\/\%]/).pop();
    
    // Se já tem ponto no número atual, não permite outro
    if (ultimoNumero.includes('.')) {
        return false;
    }
    
    return true;
}

// ===== Função para apagar respeitando seleção =====
function apagarTexto() {
    const inicio = display.selectionStart;
    const fim = display.selectionEnd;

    if (inicio !== fim) {
        // Apaga apenas a parte selecionada
        display.value = display.value.slice(0, inicio) + display.value.slice(fim);
        display.selectionStart = display.selectionEnd = inicio;
    } else if (inicio > 0) {
        // Apaga um caractere antes do cursor
        display.value = display.value.slice(0, inicio - 1) + display.value.slice(inicio);
        display.selectionStart = display.selectionEnd = inicio - 1;
    }
}

// ===== Função para adicionar valor com validação =====
function adicionarValor(valor) {
    // Se for operador, valida
    if (ehOperador(valor)) {
        if (!podeAdicionarOperador(valor)) {
            return; // Bloqueia
        }
    }
    
    // Se for ponto, valida
    if (valor === '.') {
        if (!podeAdicionarPonto()) {
            return; // Bloqueia
        }
        
        // Se estiver vazio, adiciona 0 antes
        if (display.value === '') {
            display.value = '0';
        }
    }
    
    // Se for **, valida (não pode ter operador antes)
    if (valor === '**') {
        const ultimo = ultimoCaractere();
        if (ehOperador(ultimo) || display.value === '') {
            return; // Bloqueia
        }
    }
    
    // Adiciona o valor
    display.value += valor;
}

// ===== Clique nos botões =====
buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const valor = button.textContent;

        if (valor === 'C') {
            display.value = '';
        } 
        else if (valor === 'DEL') {
            apagarTexto();
        } 
        else if (valor === '=') {
            try {
                // Remove espaços e avalia
                const expressao = display.value.trim();
                
                // Não calcula se terminar com operador
                if (ehOperador(ultimoCaractere())) {
                    display.value = 'Erro: Operador no final';
                    setTimeout(() => {
                        display.value = expressao;
                    }, 1500);
                    return;
                }
                
                // Calcula
                const resultado = eval(expressao);
                
                // Formata resultado
                if (resultado.toString().length > 15) {
                    display.value = resultado.toExponential(5);
                } else {
                    display.value = resultado;
                }
            } catch {
                display.value = 'Erro';
                setTimeout(() => {
                    display.value = '';
                }, 1500);
            }
        } 
        else {
            adicionarValor(valor);
        }

        rolarParaBaixo();
        display.focus();
    });
});

// ===== Entrada pelo teclado =====
document.addEventListener("keydown", (event) => {
    const tecla = event.key;

    // Números
    if (tecla >= "0" && tecla <= "9") {
        adicionarValor(tecla);
    }
    
    // Operadores
    else if (['+', '-', '*', '/', '%'].includes(tecla)) {
        adicionarValor(tecla);
    }
    
    // Ponto decimal
    else if (tecla === '.') {
        adicionarValor(tecla);
    }
    
    // Parênteses (permite sem validação por enquanto)
    else if (tecla === '(' || tecla === ')') {
        display.value += tecla;
    }

    // Enter = calcular
    else if (tecla === "Enter") {
        event.preventDefault();
        
        try {
            const expressao = display.value.trim();
            
            // Não calcula se terminar com operador
            if (ehOperador(ultimoCaractere())) {
                display.value = 'Erro: Operador no final';
                setTimeout(() => {
                    display.value = expressao;
                }, 1500);
                return;
            }
            
            const resultado = eval(expressao);
            
            // Formata resultado
            if (resultado.toString().length > 15) {
                display.value = resultado.toExponential(5);
            } else {
                display.value = resultado;
            }
        } catch {
            display.value = "Erro";
            setTimeout(() => {
                display.value = "";
            }, 1500);
        }
    }

    // Backspace = apagar
    else if (tecla === "Backspace") {
        event.preventDefault();
        apagarTexto();
    }

    // Escape = limpar
    else if (tecla === "Escape") {
        display.value = "";
    }

    rolarParaBaixo();
});