const API_URL = 'http://localhost:3001';

// Получить все транзакции
export async function getTransactions() {
    try {
        const response = await fetch(`${API_URL}/transactions`);
        if (!response.ok) throw new Error('Ошибка загрузки транзакций');
        return await response.json();
    } catch (error) {
        console.error(error);
        alert('Не удалось загрузить транзакции. Проверьте, запущен ли сервер.');
        return [];
    }
}

// Получить категории
export async function getCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        if (!response.ok) throw new Error('Ошибка загрузки категорий');
        return await response.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

// Добавить транзакцию
export async function addTransaction(data) {
    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Ошибка добавления');
        return await response.json();
    } catch (error) {
        console.error(error);
        alert('Не удалось добавить операцию');
        return null;
    }
}

// Удалить транзакцию
export async function deleteTransaction(id) {
    try {
        const response = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Ошибка удаления');
        return true;
    } catch (error) {
        console.error(error);
        alert('Не удалось удалить операцию');
        return false;
    }
}

// Обновить транзакцию 
export async function updateTransaction(id, data) {
    try {
        const response = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Ошибка обновления');
        return await response.json();
    } catch (error) {
        console.error(error);
        alert('Не удалось обновить операцию');
        return null;
    }
}