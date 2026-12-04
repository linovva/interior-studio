import { createImg } from './utils.js';
import { projects } from './data.js';

// Бургер-меню
const burger = document.getElementById('burger');
const nav = document.getElementById('nav-list');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    nav.classList.toggle('active');

    burger.setAttribute('aria-expanded',
        nav.classList.contains('active'));
});

nav.querySelectorAll('a').forEach(link =>{
    link.addEventListener('click', () => {
        burger.classList.remove('active');
        nav.classList.remove('active');
        burger.setAttribute('aria-expanded', 'false');
    });
});

document.querySelectorAll('.custom-select').forEach(container => {
    const select = container.querySelector('select');
    const summary = container.querySelector('summary');
    const options = container.querySelector('.select-options');

    Array.from(select.options).forEach(option => {
        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = option.textContent;

        if (option.selected) {
            button.classList.add('selected');
        }

        button.type = 'button';
        button.textContent = option.textContent;

        button.addEventListener('click', () => {
            options.querySelectorAll('button').forEach(btn => {
                btn.classList.remove('selected');
            });

            button.classList.add('selected');
            select.value = option.value;
            summary.textContent = option.textContent;
            container.open = false;

            select.dispatchEvent(new Event('change', {
                bubbles: true
            }));
        });

        options.appendChild(button);
    });
});

// Получение данных о проектах из JSON-файла
async function loadProjects(){};

// проверяет массив проектов на пустоту
function isEmptyProject(projects) {
    if (!projects || projects.length === 0) return 0;
    return 1;
}


// Отображение проектов на странице 
function displayProjects(projects) {
    const projectContainer = document.querySelector('.cards-container');
    projectContainer.innerHTML = '';

    if (!isEmptyProject(projects)) {
        projectContainer.textContent = "Проекты не найдены";
        return;
    }

    projects.forEach(project => {
        const card = document.createElement('a');
        card.href = `project.html?id=${project.id}`
        card.classList.add('card');
        
        const img = createImg(project.photos?.[0], project.name);

        card.appendChild(img);

        const cardTextContainer = document.createElement('div');
        cardTextContainer.classList.add('text-container'); 
        card.append(cardTextContainer);
        const title = document.createElement('h3');
        title.textContent = project.name || 'Без названия';
        cardTextContainer.appendChild(title);

        const description = document.createElement('p');
        description.textContent = project.description || 'Описание отсутствует';
        cardTextContainer.appendChild(description);

        const container = document.createElement('div');
        cardTextContainer.appendChild(container);

        const style = document.createElement('p');
        style.textContent = `${project.style || 'Не указан'}`;
        container.appendChild(style);

        const dot = document.createElement('p');
        dot.textContent = '|';
        container.appendChild(dot);

        const roomType = document.createElement('p');
        roomType.textContent = `${project.roomType || 'Не указан'}`;
        container.appendChild(roomType);

        projectContainer.appendChild(card);
    });
}

// фильтрует проекты по стилу и типу помещения
function filterProjects(projects, styleFilter, roomFilter) {
    const filteredProjects = [];

    projects.forEach(project => {
        if ((project.style === styleFilter || styleFilter === 'all') &&
            (project.roomType === roomFilter || roomFilter === 'all')) filteredProjects.push(project);
    })

    displayProjects(filteredProjects);
}

// устанавливает обработчики для фильтр-формы
function setupFilterListener(){
    const styleFilter = document.getElementById('style-filter');
    const roomFilter = document.getElementById('room-filter');
    const filterForm = document.getElementById('filter-form');
    
    styleFilter.addEventListener('change', () => {
        filterProjects(projects, styleFilter.value, roomFilter.value);
    });

    roomFilter.addEventListener('change', () => {
        filterProjects(projects, styleFilter.value, roomFilter.value);
    });

    filterForm.addEventListener('reset', () => {
        displayProjects(projects);

        document.querySelectorAll('.custom-select').forEach(container => {
            const summary = container.querySelector('summary');
            const options = container.querySelector('.select-options');

            summary.textContent = 'Все';

            options.querySelectorAll('button').forEach(button => {
                button.classList.remove('selected');
            });

            options.querySelector('button').classList.add('selected');

            container.open = false;
        });
    });
}

// обработчики для кнопки-связи
function setupContactButtonListener(){
    const contactButton = document.getElementById('contact-button');
    const contactModal = document.getElementById('contact-modal');

    contactButton.addEventListener('click', () =>{
        contactModal.showModal();
    });

    document.addEventListener('click', (e) =>{
        if (!e.target.classList.contains('close-button')) return;
        contactModal.close();
    })
}

// Проверка данных обращения
function validateContactForm(name, email, message) {
    const errors = [];

    if (name.length === 0) {
        errors.push('Введите имя');
    }

    if (email.length === 0) {
        errors.push('Введите email');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Некорректный email');
    }

    if (message.length === 0) {
        errors.push('Введите сообщение');
    } else if (message.length > 1000) {
        errors.push('Сообщение слишком длинное');
    }

    return errors;
}

// Обработка отправки формы
function setupContactFormListener() {
    const form = document.getElementById('contact-form');
    const contactModal = document.getElementById('contact-modal');
    const closeButton = document.querySelector('.modal-close');

    closeButton.addEventListener('click', () => {
        contactModal.close();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const message = form.elements.message.value.trim();

        const errors = validateContactForm(name, email, message);

        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }

        const request = {
            name: name,
            email: email,
            message: message
        };

        console.log('Подготовленное обращение:', request);
        alert('Данные обращения успешно проверены');

        form.reset();
    });
}

displayProjects(projects);
setupFilterListener();
setupContactButtonListener();
setupContactFormListener();