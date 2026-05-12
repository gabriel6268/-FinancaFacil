# FinançaFácil - Financial Planning for Low-Income People

## 📋 Sobre o Projeto

O **FinançaFácil** é uma API desenvolvida com FastAPI para ajudar pessoas de baixa renda a organizarem suas finanças de forma simples e inteligente. O sistema permite:

- Registrar contas fixas e variáveis
- Informar receitas e datas de recebimento
- Calcular prioridades de pagamento baseadas em pesos
- Prever se o usuário entrará no vermelho
- Sugerir ordem ótima de pagamentos

## 🎯 Sistema de Prioridades

As contas são classificadas por pesos de importância:

| Categoria | Peso | Exemplos |
|-----------|------|----------|
| **Essencial (Peso 10)** | 10 | Aluguel, Luz, Água, Alimentação básica |
| **Muito Importante (Peso 8)** | 8 | Gás, Internet (trabalho), Transporte |
| **Importante (Peso 6)** | 6 | Telefone, Educação, Medicamentos |
| **Secundário (Peso 4)** | 4 | Lazer, Assinaturas básicas |
| **Baixa Prioridade (Peso 2)** | 2 | Carro (se não essencial), Streaming, Cartão de crédito sem juros |

## 🚀 Funcionalidades

### 1. Cadastro de Receitas
- Valor da receita
- Data de recebimento
- Frequência (mensal, quinzenal, semanal)

### 2. Cadastro de Contas
- Nome da conta
- Valor
- Data de vencimento
- Categoria (para cálculo automático do peso)
- Frequência

### 3. Análise Financeira
- **Previsão de saldo**: Calcula se entrará no vermelho baseado nas datas
- **Lista de prioridades**: Ordena contas por peso e urgência
- **Recomendações**: Sugere quais contas pagar primeiro

### 4. Alertas
- ⚠️ Alerta quando despesas > receitas
- 🔴 Alerta de risco de ficar no vermelho
- ✅ Confirmação de orçamento saudável

## 🛠️ Tecnologias

- **Backend**: FastAPI (Python)
- **Frontend**: HTML/CSS/JavaScript simples
- **Banco de Dados**: SQLite (leve e portátil)
- **Documentação**: Swagger UI automático

## 📁 Estrutura do Projeto

```
/workspace
├── main.py                 # Aplicação principal FastAPI
├── models.py               # Modelos de dados (SQLAlchemy)
├── schemas.py              # Schemas Pydantic para validação
├── priority_engine.py      # Motor de cálculo de prioridades
├── database.py             # Configuração do banco de dados
├── requirements.txt        # Dependências Python
└── static/
    ├── index.html          # Interface principal
    ├── style.css           # Estilos
    └── app.js              # Lógica frontend
```

## 🔧 Instalação

```bash
# Instalar dependências
pip install -r requirements.txt

# Rodar a aplicação
uvicorn main:app --reload

# Acessar documentação
http://localhost:8000/docs
```

## 📖 Uso da API

### endpoints principais:

- `POST /api/receitas` - Cadastrar nova receita
- `POST /api/contas` - Cadastrar nova conta
- `GET /api/analise` - Obter análise completa com prioridades
- `GET /api/previsao` - Ver previsão de saldo mensal

## 💡 Exemplo de Resposta

```json
{
  "saldo_previsto": -150.50,
  "entrara_no_vermelho": true,
  "prioridades": [
    {
      "conta": "Aluguel",
      "valor": 800.00,
      "peso": 10,
      "prioridade": "CRÍTICA",
      "data_vencimento": "2024-01-10"
    },
    {
      "conta": "Luz",
      "valor": 150.00,
      "peso": 10,
      "prioridade": "CRÍTICA",
      "data_vencimento": "2024-01-15"
    },
    {
      "conta": "Streaming",
      "valor": 30.00,
      "peso": 2,
      "prioridade": "BAIXA",
      "data_vencimento": "2024-01-20"
    }
  ],
  "recomendacoes": [
    "Priorize contas de peso 10 (moradia e alimentação)",
    "Considere cancelar assinaturas não essenciais",
    "Seu orçamento está negativo em R$ 150.50"
  ]
}
```

## 👥 Público-Alvo

Trabalhadores informais, autônomos, pessoas com renda variável e comunidades de baixa renda que precisam de controle financeiro simplificado.

## 📝 Licença

MIT License
