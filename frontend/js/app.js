/**
 * FinançaFácil - Aplicação Frontend
 * Lógica de interação com a API e manipulação da UI
 */

// Estado da aplicação
let state = {
    userId: null,
    userName: '',
    incomes: [],
    expenses: []
};

// Configuração da API
const API_BASE_URL = 'http://localhost:8000';

// Formatador de moeda
const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

// Notificações toast
const showToast = (message, type = 'info') => {
    const colors = {
        success: 'bg-emerald-500',
        error: 'bg-red-500',
        warning: 'bg-amber-500',
        info: 'bg-blue-500'
    };
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `${colors[type]} text-white px-6 py-4 rounded-xl shadow-lg fixed top-4 right-4 z-50 transform transition-all duration-300 translate-x-full`;
    toast.innerHTML = `
        <div class="flex items-center space-x-3">
            <i class="fas ${icons[type]}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('translate-x-full');
    }, 100);
    
    setTimeout(() => {
        toast.classList.add('translate-x-full');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Criar usuário
async function createUser() {
    const nameInput = document.getElementById('userName');
    const name = nameInput.value.trim();
    
    if (!name) {
        showToast('Por favor, digite seu nome', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });
        
        if (!response.ok) throw new Error('Erro ao criar usuário');
        
        const data = await response.json();
        state.userId = data.id;
        state.userName = data.name;
        
        showToast(`Bem-vindo(a), ${data.name}!`, 'success');
        nameInput.value = '';
        
        // Scroll suave para próxima seção
        document.querySelector('#contas').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        showToast('Erro ao criar perfil. Tente novamente.', 'error');
        console.error(error);
    }
}

// Adicionar receita
async function addIncome() {
    if (!state.userId) {
        showToast('Crie seu perfil primeiro!', 'warning');
        return;
    }
    
    const descInput = document.getElementById('incomeDesc');
    const amountInput = document.getElementById('incomeAmount');
    const dayInput = document.getElementById('incomeDay');
    
    const description = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const day = parseInt(dayInput.value);
    
    if (!description || isNaN(amount) || amount <= 0 || !day || day < 1 || day > 31) {
        showToast('Preencha todos os campos corretamente!', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${state.userId}/incomes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ description, amount, day })
        });
        
        if (!response.ok) throw new Error('Erro ao adicionar receita');
        
        const data = await response.json();
        state.incomes.push(data);
        
        showToast('Receita adicionada com sucesso!', 'success');
        
        // Limpar campos
        descInput.value = '';
        amountInput.value = '';
        dayInput.value = '';
        
        renderIncomes();
        
    } catch (error) {
        showToast('Erro ao adicionar receita.', 'error');
        console.error(error);
    }
}

// Adicionar despesa
async function addExpense() {
    if (!state.userId) {
        showToast('Crie seu perfil primeiro!', 'warning');
        return;
    }
    
    const descInput = document.getElementById('expenseDesc');
    const amountInput = document.getElementById('expenseAmount');
    const dayInput = document.getElementById('expenseDay');
    
    const description = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const dueDay = parseInt(dayInput.value);
    
    if (!description || isNaN(amount) || amount <= 0 || !dueDay || dueDay < 1 || dueDay > 31) {
        showToast('Preencha todos os campos corretamente!', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${state.userId}/expenses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ description, amount, due_day: dueDay })
        });
        
        if (!response.ok) throw new Error('Erro ao adicionar despesa');
        
        const data = await response.json();
        state.expenses.push(data);
        
        showToast('Conta adicionada com sucesso!', 'success');
        
        // Limpar campos
        descInput.value = '';
        amountInput.value = '';
        dayInput.value = '';
        
        renderExpenses();
        
    } catch (error) {
        showToast('Erro ao adicionar conta.', 'error');
        console.error(error);
    }
}

// Renderizar lista de receitas
function renderIncomes() {
    const container = document.getElementById('incomeList');
    
    if (state.incomes.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-slate-400">
                <i class="fas fa-money-bill-wave text-4xl mb-2"></i>
                <p>Nenhuma receita cadastrada</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.incomes.map(income => `
        <div class="flex items-center justify-between p-4 bg-emerald-50 rounded-xl border border-emerald-200 animate-slide-in">
            <div class="flex items-center space-x-3">
                <div class="bg-emerald-500 text-white p-2 rounded-lg">
                    <i class="fas fa-arrow-up"></i>
                </div>
                <div>
                    <p class="font-semibold text-slate-800">${income.description}</p>
                    <p class="text-sm text-slate-600">Dia ${income.day}</p>
                </div>
            </div>
            <div class="text-right">
                <p class="font-bold text-emerald-600">${formatCurrency(income.amount)}</p>
            </div>
        </div>
    `).join('');
}

// Renderizar lista de despesas
function renderExpenses() {
    const container = document.getElementById('expenseList');
    
    if (state.expenses.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-slate-400">
                <i class="fas fa-file-invoice-dollar text-4xl mb-2"></i>
                <p>Nenhuma conta cadastrada</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.expenses.map(expense => {
        const priorityColors = {
            10: 'border-red-500 bg-red-50',
            9: 'border-orange-500 bg-orange-50',
            7: 'border-yellow-500 bg-yellow-50',
            6: 'border-blue-500 bg-blue-50',
            5: 'border-slate-500 bg-slate-50',
            3: 'border-purple-500 bg-purple-50',
            2: 'border-gray-500 bg-gray-50'
        };
        
        const priorityLabels = {
            10: 'Essencial',
            9: 'Muito Importante',
            7: 'Importante',
            6: 'Moderado',
            5: 'Normal',
            3: 'Baixa',
            2: 'Opcional'
        };
        
        const colorClass = priorityColors[expense.priority_weight] || priorityColors[5];
        const label = priorityLabels[expense.priority_weight] || 'Normal';
        
        return `
            <div class="flex items-center justify-between p-4 rounded-xl border-2 ${colorClass} animate-slide-in">
                <div class="flex items-center space-x-3">
                    <div class="bg-white p-2 rounded-lg shadow-sm">
                        <i class="fas fa-file-invoice text-slate-600"></i>
                    </div>
                    <div>
                        <p class="font-semibold text-slate-800">${expense.description}</p>
                        <div class="flex items-center space-x-2 mt-1">
                            <span class="text-xs text-slate-600">Vence dia ${expense.due_day}</span>
                            <span class="text-xs px-2 py-0.5 bg-white rounded-full border border-slate-300">${label}</span>
                        </div>
                    </div>
                </div>
                <div class="text-right">
                    <p class="font-bold text-red-600">${formatCurrency(expense.amount)}</p>
                    <p class="text-xs text-slate-500">Peso: ${expense.priority_weight}</p>
                </div>
            </div>
        `;
    }).join('');
}

// Executar análise financeira
async function runAnalysis() {
    if (!state.userId) {
        showToast('Crie seu perfil primeiro!', 'warning');
        return;
    }
    
    if (state.incomes.length === 0) {
        showToast('Adicione pelo menos uma receita!', 'warning');
        return;
    }
    
    if (state.expenses.length === 0) {
        showToast('Adicione pelo menos uma conta!', 'warning');
        return;
    }
    
    const resultsDiv = document.getElementById('analysisResults');
    resultsDiv.classList.remove('hidden');
    
    // Scroll até os resultados
    document.querySelector('#analise').scrollIntoView({ behavior: 'smooth' });
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${state.userId}/analysis`);
        
        if (!response.ok) throw new Error('Erro na análise');
        
        const data = await response.json();
        displayAnalysis(data);
        
        showToast('Análise concluída!', 'success');
        
    } catch (error) {
        showToast('Erro ao realizar análise.', 'error');
        console.error(error);
    }
}

// Exibir resultados da análise
function displayAnalysis(data) {
    // Atualizar cards de resumo
    document.getElementById('totalIncome').textContent = formatCurrency(data.total_income);
    document.getElementById('totalExpenses').textContent = formatCurrency(data.total_expenses);
    document.getElementById('balance').textContent = formatCurrency(data.balance);
    
    // Atualizar card do saldo
    const balanceCard = document.getElementById('balanceCard');
    const balanceIcon = document.getElementById('balanceIcon');
    
    if (data.balance > 0) {
        balanceCard.className = 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-xl shadow-lg';
        balanceIcon.className = 'fas fa-arrow-up text-emerald-200';
    } else if (data.balance < 0) {
        balanceCard.className = 'bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg';
        balanceIcon.className = 'fas fa-arrow-down text-red-200';
    } else {
        balanceCard.className = 'bg-gradient-to-br from-slate-500 to-slate-600 text-white p-6 rounded-xl shadow-lg';
        balanceIcon.className = 'fas fa-minus text-slate-200';
    }
    
    // Alert box
    const alertBox = document.getElementById('alertBox');
    if (data.will_go_negative) {
        alertBox.innerHTML = `
            <div class="alert-danger">
                <div class="flex items-start space-x-3">
                    <i class="fas fa-exclamation-triangle text-2xl mt-1"></i>
                    <div>
                        <h4 class="font-bold text-lg mb-1">Atenção: Você entrará no vermelho!</h4>
                        <p>Suas despesas são maiores que suas receitas. Veja a lista de prioridades abaixo e considere cortar gastos não essenciais.</p>
                    </div>
                </div>
            </div>
        `;
    } else {
        alertBox.innerHTML = `
            <div class="alert-success">
                <div class="flex items-start space-x-3">
                    <i class="fas fa-check-circle text-2xl mt-1"></i>
                    <div>
                        <h4 class="font-bold text-lg mb-1">Ótimo! Suas contas estão sob controle</h4>
                        <p>Suas receitas cobrem todas as despesas. Siga a ordem de prioridade para pagar suas contas.</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Lista de prioridades
    const priorityList = document.getElementById('priorityList');
    if (data.priority_list.length === 0) {
        priorityList.innerHTML = '<p class="text-slate-500 text-center py-4">Nenhuma conta para analisar</p>';
    } else {
        priorityList.innerHTML = data.priority_list.map((item, index) => {
            const canPay = item.should_pay_first;
            
            let statusClass = '';
            let statusText = '';
            let icon = '';
            
            if (item.priority_weight >= 9) {
                statusClass = 'critical';
                statusText = 'Crítico';
                icon = 'fa-fire text-red-600';
            } else if (item.priority_weight >= 6) {
                statusClass = 'important';
                statusText = 'Importante';
                icon = 'fa-star text-yellow-600';
            } else {
                statusClass = '';
                statusText = 'Normal';
                icon = 'fa-circle text-slate-400';
            }
            
            return `
                <div class="priority-item ${statusClass} ${!canPay ? 'opacity-75' : ''}">
                    <div class="flex items-center space-x-4 flex-1">
                        <div class="bg-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-slate-700 shadow-sm">
                            ${index + 1}
                        </div>
                        <div class="flex-1">
                            <div class="flex items-center space-x-2">
                                <i class="fas ${icon}"></i>
                                <p class="font-semibold text-slate-800">${item.description}</p>
                            </div>
                            <div class="flex items-center space-x-3 mt-1">
                                <span class="text-xs text-slate-600">Vence dia ${item.due_day}</span>
                                <span class="text-xs px-2 py-0.5 bg-white rounded-full border border-slate-300">${item.category}</span>
                                <span class="text-xs px-2 py-0.5 rounded-full ${
                                    item.priority_weight >= 9 ? 'bg-red-100 text-red-700' :
                                    item.priority_weight >= 6 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-green-100 text-green-700'
                                }">${statusText}</span>
                                ${!canPay ? '<span class="text-xs text-red-600 font-semibold"><i class="fas fa-exclamation-circle mr-1"></i>Pode faltar dinheiro</span>' : ''}
                            </div>
                        </div>
                    </div>
                    <div class="text-right ml-4">
                        <p class="font-bold text-lg ${canPay ? 'text-slate-800' : 'text-red-600'}">${formatCurrency(item.amount)}</p>
                        <p class="text-xs text-slate-500">Acumulado: ${formatCurrency(item.accumulated_total)}</p>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Recomendações
    const recommendations = document.getElementById('recommendations');
    if (data.recommendations.length === 0) {
        recommendations.innerHTML = '<p class="text-slate-500">Nenhuma recomendação no momento</p>';
    } else {
        recommendations.innerHTML = data.recommendations.map(rec => `
            <li class="flex items-start space-x-3 text-slate-700">
                <i class="fas fa-chevron-right text-emerald-500 mt-1 flex-shrink-0"></i>
                <span>${rec}</span>
            </li>
        `).join('');
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    console.log('FinançaFácil iniciado!');
});
