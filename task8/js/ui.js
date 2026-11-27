import { deleteTransaction } from './api.js';

// DOM элементы
const listContainer = document.getElementById('transactions-list');
const categorySelect = document.getElementById('category');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const totalBalanceEl = document.getElementById('total-balance');

// Отрисовка карточек
export function renderTransactions(transactions, onEditClick, onRefresh) {
    listContainer.innerHTML = '';
    
    if (transactions.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center; color:#999;">Пока нет операций</p>';
        return;
    }

    // Сортируем по дате (сначала новые)
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(t => {
        const card = document.createElement('div');
        card.className = `transaction-card ${t.type}`;
        
        const sign = t.type === 'income' ? '+' : '-';
        
        card.innerHTML = `
            <div class="t-info">
                <div class="t-header">
                    <span class="t-amount">${sign}${t.amount} ₽</span>
                    <span class="t-category">${t.category}</span>
                </div>
                <div class="t-date">${t.date}</div>
                ${t.comment ? `<div class="t-comment">${t.comment}</div>` : ''}
            </div>
            <div class="t-actions">
                <button class="edit" data-id="${t.id}">✎</button>
                <button class="delete" data-id="${t.id}">✕</button>
            </div>
        `;

        // Обработчики кнопок
        card.querySelector('.edit').addEventListener('click', () => onEditClick(t));
        
        card.querySelector('.delete').addEventListener('click', async () => {
            if (confirm('Удалить эту операцию?')) {
                const success = await deleteTransaction(t.id);
                if (success) onRefresh(); // Перезагружаем список
            }
        });

        listContainer.appendChild(card);
    });
}

// Заполнение выпадающего списка категорий
export function populateCategories(categories) {
    categorySelect.innerHTML = '<option value="">Выберите категорию</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.name;
        option.textContent = cat.name;
        option.dataset.type = cat.type; // Сохраняем тип категории для фильтрации
        categorySelect.appendChild(option);
    });
}

// Подсчёт итогов
export function updateSummary(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        const amount = parseFloat(t.amount) || 0;
        if (t.type === 'income') income += amount;
        else expense += amount;
    });

    totalIncomeEl.textContent = income.toFixed(2);
    totalExpenseEl.textContent = expense.toFixed(2);
    totalBalanceEl.textContent = (income - expense).toFixed(2);
}