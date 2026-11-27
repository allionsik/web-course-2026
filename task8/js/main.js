import { getTransactions, getCategories, addTransaction, updateTransaction } from './api.js';
import { renderTransactions, populateCategories, updateSummary } from './ui.js';

// DOM элементы формы
const form = document.getElementById('transaction-form');
const formTitle = document.getElementById('form-title');
const idInput = document.getElementById('transaction-id');
const amountInput = document.getElementById('amount');
const typeRadios = document.querySelectorAll('input[name="type"]');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const commentInput = document.getElementById('comment');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

let allTransactions = []; // Локальный кэш для перерисовки

// Инициализация приложения
async function init() {
    // Устанавливаем сегодняшнюю дату по умолчанию
    dateInput.valueAsDate = new Date();

    // Загружаем категории
    const categories = await getCategories();
    populateCategories(categories);

    // Загружаем транзакции
    await loadAndRender();
}

// Загрузка данных с сервера и отрисовка
async function loadAndRender() {
    allTransactions = await getTransactions();
    renderTransactions(allTransactions, prepareEditForm, loadAndRender);
    updateSummary(allTransactions);
}

// Переключение формы в режим редактирования
function prepareEditForm(transaction) {
    formTitle.textContent = "Редактировать операцию";
    submitBtn.textContent = "Сохранить";
    cancelBtn.classList.remove('hidden');

    idInput.value = transaction.id;
    amountInput.value = transaction.amount;
    categorySelect.value = transaction.category;
    dateInput.value = transaction.date;
    commentInput.value = transaction.comment || '';
    
    // Устанавливаем нужный радиобаттон
    typeRadios.forEach(radio => {
        if (radio.value === transaction.type) radio.checked = true;
    });

    // Прокручиваем к форме на мобильных
    form.scrollIntoView({ behavior: 'smooth' });
}

// Сброс формы в режим добавления
function resetForm() {
    form.reset();
    formTitle.textContent = "Добавить операцию";
    submitBtn.textContent = "Добавить";
    cancelBtn.classList.add('hidden');
    idInput.value = '';
    dateInput.valueAsDate = new Date(); // Снова ставим сегодня
}

// Обработка отправки формы
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Собираем данные
    const id = idInput.value;
    const amount = parseFloat(amountInput.value);
    const type = document.querySelector('input[name="type"]:checked').value;
    const category = categorySelect.value;
    const date = dateInput.value;
    const comment = commentInput.value.trim();

    const data = { amount, type, category, date, comment };

    if (id) {
        // Режим редактирования 
        const updated = await updateTransaction(id, data);
        if (updated) {
            resetForm();
            await loadAndRender();
        }
    } else {
        // Режим создания 
        const added = await addTransaction(data);
        if (added) {
            resetForm();
            await loadAndRender();
        }
    }
});

// Отмена редактирования
cancelBtn.addEventListener('click', resetForm);

// Фильтрация категорий в зависимости от выбранного типа (Доход/Расход)
typeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const selectedType = e.target.value;
        
        // Сохраняем текущее выбранное значение
        const currentValue = categorySelect.value;
        
        // Пробегаемся по опциям
        Array.from(categorySelect.options).forEach(option => {
            if (option.value === "") return; // Пропускаем плейсхолдер
            
            if (option.dataset.type === selectedType) {
                option.hidden = false;
                option.disabled = false;
            } else {
                option.hidden = true;
                option.disabled = true;
            }
        });

        // Если выбранная ранее категория не подходит под новый тип — сбрасываем
        const selectedOption = categorySelect.querySelector(`option[value="${currentValue}"]`);
        if (selectedOption && selectedOption.disabled) {
            categorySelect.value = "";
        }
    });
});

// Запуск
init();