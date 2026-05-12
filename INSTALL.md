# 🚀 FinançaFácil - Guia de Instalação e Uso

## Visão Geral
Sistema de priorização financeira voltado para pessoas de baixa renda. O usuário informa suas contas e receitas, e o sistema analisa automaticamente a ordem de pagamento baseada em pesos de prioridade.

## 📋 Regras de Prioridade

| Categoria | Peso | Exemplos |
|-----------|------|----------|
| **Moradia** | 10 | Aluguel, condomínio, IPTU |
| **Alimentação** | 10 | Supermercado, feira |
| **Energia** | 9 | Conta de luz |
| **Água** | 9 | Conta de água |
| **Saúde** | 9 | Medicamentos, consultas |
| **Transporte** | 7 | Ônibus, metrô, combustível essencial |
| **Educação** | 6 | Escola, cursos |
| **Outros** | 5 | Despesas diversas |
| **Lazer** | 3 | Streaming, entretenimento |
| **Carro** | 2 | Parcela de veículo (não essencial) |

## 🛠️ Instalação

### Pré-requisitos
- Python 3.8+
- Node.js 16+ (opcional, para build de CSS)

### Backend

```bash
# Instalar dependências Python
pip install -r requirements.txt

# Iniciar servidor
cd backend
python main.py
```

O servidor estará disponível em `http://localhost:8000`

### Frontend

```bash
# Instalar dependências Node (opcional)
npm install

# Build do CSS (opcional, já usa Tailwind CDN)
npm run build:css
```

## 📖 Como Usar

### Via Interface Web

1. Acesse `templates/index.html` no seu navegador
2. Crie um perfil informando seu nome
3. Adicione suas receitas (salário, bicos, pensão, etc.)
4. Adicione suas contas e despesas
5. Clique em "Analisar Minhas Finanças"
6. Veja a lista de prioridades e recomendações

### Via API

```bash
# 1. Criar usuário
curl -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "João Silva"}'

# 2. Adicionar receita
curl -X POST http://localhost:8000/users/1/incomes \
  -H "Content-Type: application/json" \
  -d '{"description": "Salário", "amount": 1500, "day": 5}'

# 3. Adicionar despesa
curl -X POST http://localhost:8000/users/1/expenses \
  -H "Content-Type: application/json" \
  -d '{"description": "Aluguel", "amount": 500, "due_day": 10}'

# 4. Obter análise
curl http://localhost:8000/users/1/analysis
```

## 🎨 Design System

O projeto utiliza **Tailwind CSS** com customizações SCSS:

- **Cores**: Verde esmeralda como cor primária (confiança, crescimento)
- **Tipografia**: Inter (Google Fonts)
- **Componentes**: Cards, botões, inputs estilizados
- **Animações**: Slide-in, fade, hover effects
- **Responsivo**: Mobile-first

## 📁 Estrutura do Projeto

```
/workspace
├── backend/
│   └── main.py              # API FastAPI
├── frontend/
│   ├── css/
│   │   └── styles.scss      # Estilos customizados
│   └── js/
│       └── app.js           # Lógica frontend
├── templates/
│   └── index.html           # Página principal
├── requirements.txt         # Dependências Python
├── package.json            # Dependências Node
└── README.md               # Este arquivo
```

## 🔌 Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/users` | Criar novo usuário |
| POST | `/users/{id}/incomes` | Adicionar receita |
| POST | `/users/{id}/expenses` | Adicionar despesa |
| GET | `/users/{id}/analysis` | Obter análise financeira |

## 🎯 Funcionalidades

- ✅ Categorização automática de despesas
- ✅ Sistema de pesos por categoria
- ✅ Ordenação por prioridade e vencimento
- ✅ Detecção de saldo negativo
- ✅ Recomendações personalizadas
- ✅ Sugestão de cortes para despesas não essenciais
- ✅ Interface moderna e acessível
- ✅ Totalmente responsivo

## 💡 Exemplo de Análise

Com receita de R$ 1.800 e despesas:
- Aluguel (R$ 600) - Peso 10 ✅
- Supermercado (R$ 500) - Peso 10 ✅
- Luz (R$ 150) - Peso 9 ✅
- Netflix (R$ 55) - Peso 3 ✅
- Carro (R$ 800) - Peso 2 ❌

**Resultado**: Saldo negativo de R$ 305
**Recomendação**: Adiar/cortar Netflix e parcela do carro

## 🚧 Próximos Passos

- [ ] Autenticação de usuários
- [ ] Histórico de meses anteriores
- [ ] Gráficos e relatórios visuais
- [ ] Exportação para PDF/Excel
- [ ] Notificações por email/SMS
- [ ] Integração com bancos (open banking)
- [ ] Versão mobile (React Native/Flutter)

## 📄 Licença

MIT License - feito com ❤️ para ajudar na organização financeira de todos.
