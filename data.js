// ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ
const defaultData = {
    inventory: [
        { id: 83023, name: 'Parabolic 2400-24', qty: 1, unit: 'шт.', warehouse: 'Дорожная' },
        { id: 10975, name: 'Антенна секторная RFE 6000', qty: 4, unit: 'шт.', warehouse: 'Дорожная' },
        { id: 4402, name: 'Антенна направленная панельная', qty: 1, unit: 'шт.', warehouse: 'Кирова, 87' },
        { id: 37050, name: 'Антенна параболическая офсетная', qty: 4, unit: 'шт.', warehouse: 'Кирова, 87' },
        { id: 469952, name: 'Ubiquiti airFiber 5G30-S45', qty: 2, unit: 'шт.', warehouse: 'Моздокская' }
    ],
    orders: [
        { id: 3223, date: '09.06.26', dept: 'Технический', author: 'Пономарева А.В.', desc: 'Кабель UTP 4 пары - 54 кор.', status: 'Исполнено', amount: 408800 },
        { id: 3245, date: '19.06.26', dept: 'Технический', author: 'Светлана С.', desc: 'Устяжина для бетону 16х3 мм', status: 'Ожидание оплаты', amount: 6634 },
        { id: 3247, date: '20.06.26', dept: 'Монтажный', author: 'Григорьев С.О.', desc: 'Кабель оптический связи 24 волокна', status: 'В обработке', amount: 15500 },
        { id: 3248, date: '21.06.26', dept: 'Технический', author: 'Макарова О.В.', desc: 'Медиаконвертер BZ-MC-100M', status: 'В обработке', amount: 1250 }
    ],
    logs: [
        { date: '19.06.26 13:24', user: 'Пономарев С.М.', action: 'списано по заявке 539315', material: 'Делитель оптический SNR-PLC-1*8', qty: 1 },
        { date: '19.06.26 13:06', user: 'Макарова О.В.', action: 'Выдача со склада "Дорожная"', material: 'BZ Модуль WDM SFP, 1.25Gb', qty: 5 },
        { date: '19.06.26 13:22', user: 'Пономарева А.В.', action: 'Поступление на склад "Дорожная"', material: 'Кабель UTP кат. 5е 4 пары', qty: 54 },
        { date: '19.06.26 12:10', user: 'Светлана С.', action: 'списано по заявке 3245', material: 'Устяжина для бетону 16х3 мм', qty: 50 }
    ],
    discussions: [
        { author: 'Иванов И.И.', date: '20.06.2026', text: 'Необходимо добавить поиск по артикулу в разделе Остатки.' },
        { author: 'Петрова А.С.', date: '21.06.2026', text: 'В отчете по списанию не хватает колонки "Дата выдачи".' }
    ],
    settings: { companyName: 'ООО НТС Реал' }
};

// ЗАГРУЗКА И СОХРАНЕНИЕ
function loadData() {
    let raw = localStorage.getItem('ntsData');
    if (raw) {
        try {
            let parsed = JSON.parse(raw);
            // Сливаем с дефолтными, если добавились новые поля
            for (let key in defaultData) {
                if (!parsed[key]) parsed[key] = defaultData[key];
            }
            return parsed;
        } catch (e) {
            return JSON.parse(JSON.stringify(defaultData));
        }
    }
    return JSON.parse(JSON.stringify(defaultData));
}

function saveData() {
    localStorage.setItem('ntsData', JSON.stringify(window.DB));
}

// ГЛОБАЛЬНЫЙ ОБЪЕКТ (ЕДИНЫЙ ДЛЯ ВСЕХ СТРАНИЦ)
window.DB = loadData();

// ГЛОБАЛЬНАЯ ФУНКЦИЯ УВЕДОМЛЕНИЙ
window.showNotification = function (message, type = 'info') {
    const container = document.getElementById('notification-container');
    if (!container) return;
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = `<span>${message}</span><span class="close-btn" onclick="this.parentElement.remove()">×</span>`;
    container.appendChild(notif);
    setTimeout(() => { if (notif.parentElement) notif.remove(); }, 5000);
};

// ГЛОБАЛЬНАЯ ФУНКЦИЯ МОДАЛЬНОГО ОКНА (Вместо браузерного confirm)
window.showModal = function (title, message, onConfirm) {
    const overlay = document.getElementById('modal-confirm');
    if (!overlay) return;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;

    // Назначаем действие на кнопку "Да"
    document.getElementById('modal-btn-yes').onclick = function () {
        overlay.style.display = 'none';
        if (typeof onConfirm === 'function') onConfirm();
    };

    // Кнопка "Отмена"
    document.getElementById('modal-btn-no').onclick = function () {
        overlay.style.display = 'none';
    };

    overlay.style.display = 'flex';
};

// АВТОМАТИЧЕСКОЕ ОБНОВЛЕНИЕ ДАННЫХ НА ВСЕХ СТРАНИЦАХ
window.refreshAllPages = function () {
    if (typeof window.renderStorage === 'function') window.renderStorage();
    if (typeof window.renderOrders === 'function') window.renderOrders();
    if (typeof window.renderHistory === 'function') window.renderHistory();
    if (typeof window.renderReport === 'function') window.renderReport();
    if (typeof window.updateDashboard === 'function') window.updateDashboard();
};