"""
FinançaFácil - Backend API
Sistema de priorização financeira para baixa renda
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import date
import sqlite3
from pathlib import Path

app = FastAPI(title="FinançaFácil API", version="1.0.0")

# CORS para desenvolvimento
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuração do banco de dados
DB_PATH = Path(__file__).parent / "financafacil.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Tabela de usuários
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Tabela de receitas
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS incomes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            day INTEGER NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    # Tabela de contas/despesas
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            due_day INTEGER NOT NULL,
            category TEXT NOT NULL,
            priority_weight INTEGER NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    conn.commit()
    conn.close()

# Modelos Pydantic
class Income(BaseModel):
    description: str
    amount: float
    day: int  # Dia do mês que recebe

class Expense(BaseModel):
    description: str
    amount: float
    due_day: int  # Dia do vencimento

class UserCreate(BaseModel):
    name: str

class AnalysisRequest(BaseModel):
    user_id: int
    current_month: int
    current_year: int

# Pesos por categoria (1-10, sendo 10 mais prioritário)
CATEGORY_WEIGHTS = {
    'moradia': 10,      # Aluguel, condomínio, IPTU
    'alimentacao': 10,  # Supermercado, feira
    'energia': 9,       # Conta de luz
    'agua': 9,          # Conta de água
    'saude': 9,         # Medicamentos, consultas
    'transporte': 7,    # Ônibus, metrô, combustível essencial
    'educacao': 6,      # Escola, cursos
    'lazer': 3,         # Streaming, entretenimento
    'carro': 2,         # Parcela de carro (não essencial)
    'outros': 5
}

def get_category_weight(category: str) -> int:
    """Retorna o peso da categoria ou 5 como padrão"""
    return CATEGORY_WEIGHTS.get(category.lower(), 5)

def categorize_expense(description: str) -> str:
    """Categoriza automaticamente baseado na descrição"""
    desc_lower = description.lower()
    
    if any(word in desc_lower for word in ['aluguel', 'condominio', 'iptu', 'casa']):
        return 'moradia'
    elif any(word in desc_lower for word in ['supermercado', 'feira', 'comida', 'alimentação']):
        return 'alimentacao'
    elif any(word in desc_lower for word in ['luz', 'energia', 'elétrica']):
        return 'energia'
    elif any(word in desc_lower for word in ['água', 'agua', 'saneamento']):
        return 'agua'
    elif any(word in desc_lower for word in ['remédio', 'medicamento', 'consulta', 'médico', 'saúde']):
        return 'saude'
    elif any(word in desc_lower for word in ['ônibus', 'onibus', 'metrô', 'metro', 'passagem', 'combustível']):
        return 'transporte'
    elif any(word in desc_lower for word in ['escola', 'curso', 'faculdade', 'educação']):
        return 'educacao'
    elif any(word in desc_lower for word in ['netflix', 'spotify', 'streaming', 'cinema', 'lazer']):
        return 'lazer'
    elif any(word in desc_lower for word in ['carro', 'veículo', 'automovel']):
        return 'carro'
    else:
        return 'outros'

@app.on_event("startup")
async def startup_event():
    init_db()

@app.post("/users")
async def create_user(user: UserCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO users (name) VALUES (?)", (user.name,))
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()
    return {"id": user_id, "name": user.name}

@app.post("/users/{user_id}/incomes")
async def add_income(user_id: int, income: Income):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO incomes (user_id, description, amount, day) VALUES (?, ?, ?, ?)",
        (user_id, income.description, income.amount, income.day)
    )
    conn.commit()
    income_id = cursor.lastrowid
    conn.close()
    return {"id": income_id, **income.dict()}

@app.post("/users/{user_id}/expenses")
async def add_expense(user_id: int, expense: Expense):
    category = categorize_expense(expense.description)
    weight = get_category_weight(category)
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO expenses 
           (user_id, description, amount, due_day, category, priority_weight) 
           VALUES (?, ?, ?, ?, ?, ?)""",
        (user_id, expense.description, expense.amount, expense.due_day, category, weight)
    )
    conn.commit()
    expense_id = cursor.lastrowid
    conn.close()
    return {"id": expense_id, "category": category, "priority_weight": weight, **expense.dict()}

@app.get("/users/{user_id}/analysis")
async def analyze_finances(user_id: int, month: int = None, year: int = None):
    from datetime import datetime
    if month is None:
        month = datetime.now().month
    if year is None:
        year = datetime.now().year
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Buscar receitas
    cursor.execute("SELECT * FROM incomes WHERE user_id = ?", (user_id,))
    incomes = [dict(row) for row in cursor.fetchall()]
    total_income = sum(i['amount'] for i in incomes)
    
    # Buscar despesas
    cursor.execute("SELECT * FROM expenses WHERE user_id = ?", (user_id,))
    expenses = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    if not expenses:
        return {
            "total_income": total_income,
            "total_expenses": 0,
            "balance": total_income,
            "will_go_negative": False,
            "priority_list": [],
            "recommendations": ["Adicione suas contas para começar a análise"]
        }
    
    # Ordenar por prioridade (peso) e depois por dia de vencimento
    sorted_expenses = sorted(expenses, key=lambda x: (-x['priority_weight'], x['due_day']))
    
    # Calcular se vai entrar no vermelho
    total_expenses = sum(e['amount'] for e in expenses)
    balance = total_income - total_expenses
    will_go_negative = balance < 0
    
    # Gerar lista de prioridades
    priority_list = []
    accumulated = 0
    
    for expense in sorted_expenses:
        can_pay = (accumulated + expense['amount']) <= total_income
        priority_list.append({
            "description": expense['description'],
            "amount": expense['amount'],
            "due_day": expense['due_day'],
            "category": expense['category'],
            "priority_weight": expense['priority_weight'],
            "should_pay_first": can_pay,
            "accumulated_total": accumulated + expense['amount']
        })
        if can_pay:
            accumulated += expense['amount']
    
    # Gerar recomendações
    recommendations = []
    if will_go_negative:
        deficit = abs(balance)
        recommendations.append(f"⚠️ ATENÇÃO: Você entrará no vermelho em R$ {deficit:.2f}")
        
        # Sugerir cortes
        low_priority = [e for e in expenses if e['priority_weight'] <= 3]
        if low_priority:
            suggestions = ", ".join([e['description'] for e in low_priority])
            recommendations.append(f"💡 Considere adiar/cortar: {suggestions}")
        
        recommendations.append("📞 Negocie com credores de menor prioridade")
    else:
        recommendations.append("✅ Suas contas estão dentro do orçamento!")
        if balance > 0:
            recommendations.append(f"💰 Sobram R$ {balance:.2f} - considere guardar como reserva")
    
    # Adicionar dicas específicas por categoria
    high_priority_unpaid = [e for e in priority_list if e['priority_weight'] >= 9 and not e['should_pay_first']]
    if high_priority_unpaid:
        items = ", ".join([e['description'] for e in high_priority_unpaid])
        recommendations.append(f"🚨 URGENTE: Contas essenciais sem cobertura: {items}")
    
    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": balance,
        "will_go_negative": will_go_negative,
        "priority_list": priority_list,
        "recommendations": recommendations
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
