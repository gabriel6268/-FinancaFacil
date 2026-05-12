#!/bin/bash

echo "🚀 Setup GitHub - FinançaFácil"
echo ""
read -p "Digite a URL do seu repositório GitHub (ex: https://github.com/usuario/repo.git): " REPO_URL

if [ -z "$REPO_URL" ]; then
    echo "❌ URL vazia. Cancelando."
    exit 1
fi

# Remove remote existente se houver
git remote remove origin 2>/dev/null

# Adiciona o remote
git remote add origin $REPO_URL
echo "✅ Remote 'origin' adicionado: $REPO_URL"

# Verifica branches
echo ""
echo "📋 Branches disponíveis:"
git branch -a

# Push da branch develop
echo ""
echo "🔄 Fazendo push da branch develop..."
git push -u origin develop

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ SUCESSO! Código enviado para:"
    echo "   $REPO_URL/tree/develop"
    echo ""
    echo "📝 Para clonar em outra máquina:"
    echo "   git clone -b develop $REPO_URL"
else
    echo ""
    echo "❌ Erro no push. Verifique:"
    echo "   - Se o repositório existe no GitHub"
    echo "   - Se você tem permissão de escrita"
    echo "   - Se as credenciais estão configuradas"
fi
