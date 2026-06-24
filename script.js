/* ==========================================
   БАЗА ДАННЫХ (Хранилище localStorage)
   ========================================== */

// Загрузка данных из памяти браузера или инициализация по умолчанию
function loadData() {
    let data = localStorage.getItem('ntsRealData');
    if (data) {
        return JSON.parse(data);
    } else {
        // Данные при первом запуске
        const defaultData = {
            inventory: [
                { id: Date.now() + 1, name: 'Кабель UTP 5e', qty: 500 },
                { id: Date.now() + 2, name: 'Антенна секторная', qty: 10 },
                { id: Date.now() + 3, name: 'Медиаконвертер', qty: 15 }
            ],
            orders: [
                { id: 3223, date: '09.06.2026', desc: 'Оптик Ком: Кабель UTP', status: 'Исполнено' },
                { id: 3245, date: '19.06.2026', desc: 'Устяжина для бетону', status: 'Ожидание оплаты' }
            ]
        };
        saveData(defaultData);
        return defaultData;
    }
}

// Сохранение данных в браузер
function saveData(data) {
    localStorage.setItem('ntsRealData', JSON.stringify(data));
}

// Переменная с данными (доступна во всех скриптах)
let db = loadData();


/* ==========================================
   МОДУЛЬ УВЕДОМЛЕНИЙ (Всплывающие тосты, без alert)
   ========================================== */
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    if (!container) return;

    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = `
        <span>${message}</span>
        <span class="close-btn" onclick="this.parentElement.remove()">×</span>
    `;
    container.appendChild(notif);

    // Автоматическое исчезновение через 5 секунд
    setTimeout(() => {
        if (notif.parentElement) notif.remove();
    }, 5000);
}


/* ==========================================
   ЛОГИКА СТРАНИЦЫ "Остатки" (storage.html)
   ========================================== */

function renderStorage() {
    const tbody = document.getElementById('storage-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    db.inventory.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td>${item.id}</td>
                <td><strong>${item.name}</strong></td>
                <td>${item.qty} шт.</td>
                <td>
                    <button onclick="deleteItem(${item.id})" class="btn-danger">Удалить</button>
                </td>
            </tr>
        `;
    });
}

// Добавление товара на склад
function addItem() {
    const nameInput = document.getElementById('new-item-name');
    const qtyInput = document.getElementById('new-item-qty');

    const name = nameInput.value.trim();
    const qty = parseInt(qtyInput.value);

    if (!name || !qty || qty <= 0) {
        showNotification('Пожалуйста, заполните название и корректное количество!', 'error');
        return;
    }

    // Проверяем, есть ли уже такой товар
    const existing = db.inventory.find(item => item.name === name);
    if (existing) {
        existing.qty += qty;
        showNotification(`Товар "${name}" уже был на складе. Остаток увеличен на ${qty} шт.`, 'info');
    } else {
        db.inventory.push({ id: Date.now(), name: name, qty: qty });
        showNotification(`Товар "${name}" (${qty} шт.) успешно добавлен на склад!`, 'success');
    }

    saveData(db);
    renderStorage();

    // Очистка полей
    nameInput.value = '';
    qtyInput.value = '';
}

// Удаление товара
function deleteItem(id) {
    if (confirm('Вы уверены, что хотите удалить этот товар?')) {
        db.inventory = db.inventory.filter(item => item.id !== id);
        saveData(db);
        renderStorage();
        showNotification('Товар удален из базы.', 'info');
    }
}


/* ==========================================
   ЛОГИКА СТРАНИЦЫ "Заказы" (orders.html)
   ========================================== */

function renderOrders() {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    // Сортируем заказы: сначала активные
    const sorted = [...db.orders].sort((a, b) => {
        if (a.status === 'Исполнено' && b.status !== 'Исполнено') return 1;
        if (a.status !== 'Исполнено' && b.status === 'Исполнено') return -1;
        return 0;
    });

    sorted.forEach(order => {
        const statusClass = order.status === 'Исполнено' ? 'green' : 'orange';
        tbody.innerHTML += `
            <tr>
                <td><strong>${order.id}</strong></td>
                <td>${order.date}</td>
                <td>${order.desc}</td>
                <td style="color: ${statusClass}; font-weight:bold;">${order.status}</td>
                <td>
                    ${order.status !== 'Исполнено' ? `<button onclick="completeOrder(${order.id})" class="btn-success">✔ Выполнить</button>` : ''}
                    <button onclick="deleteOrder(${order.id})" class="btn-danger">Удалить</button>
                </td>
            </tr>
        `;
    });
}

// Создание нового заказа
function createOrder() {
    const input = document.getElementById('new-order-desc');
    const desc = input.value.trim();

    if (!desc) {
        showNotification('Введите описание заказа!', 'error');
        return;
    }

    const newOrder = {
        id: Math.floor(Math.random() * 9000) + 1000,
        date: new Date().toLocaleDateString('ru-RU'),
        desc: desc,
        status: 'В обработке'
    };

    db.orders.unshift(newOrder);
    saveData(db);
    renderOrders();
    input.value = '';
    showNotification(`Заказ №${newOrder.id} успешно создан!`, 'success');
}

// Отметить заказ как выполненный
function completeOrder(id) {
    const order = db.orders.find(o => o.id === id);
    if (order) {
        order.status = 'Исполнено';
        saveData(db);
        renderOrders();
        showNotification(`Заказ №${id} выполнен!`, 'success');
    }
}

// Удалить заказ
function deleteOrder(id) {
    if (confirm(`Удалить заказ №${id}?`)) {
        db.orders = db.orders.filter(o => o.id !== id);
        saveData(db);
        renderOrders();
        showNotification(`Заказ №${id} удален.`, 'info');
    }
}


/* ==========================================
   ЛОГИКА ГЛАВНОЙ СТРАНИЦЫ (index.html)
   ========================================== */

function updateDashboard() {
    const totalItemsEl = document.getElementById('total-items');
    const activeOrdersEl = document.getElementById('active-orders');
    const lastReceiptEl = document.getElementById('last-receipt');

    if (totalItemsEl) {
        const total = db.inventory.reduce((sum, item) => sum + item.qty, 0);
        totalItemsEl.textContent = total + ' шт.';
    }
    if (activeOrdersEl) {
        const active = db.orders.filter(o => o.status !== 'Исполнено').length;
        activeOrdersEl.textContent = active;
    }
    if (lastReceiptEl) {
        // Ищем последнее добавление по ID (чем больше ID, тем новее)
        const last = db.inventory.reduce((a, b) => a.id > b.id ? a : b, { name: 'Нет данных' });
        lastReceiptEl.textContent = last.name;
    }
}