import { initPanoramaViewer, startRendering as startPanoramaRendering, stopRendering as stopPanoramaRendering } from "./panorama360.js";
import { init3DViewer, startRendering as start3DRendering, stopRendering as stop3DRendering } from "./viewer3D.js";
import { createImg } from './utils.js';
import { projects } from './data.js';
import '@google/model-viewer';

const params = new URLSearchParams(window.location.search);
const id = Number(params.get('id'));
const projectContainer = document.getElementById('project-container');


function findProjectById(projects, id) {
    for (const project of projects) {
        if (project.id === id) return project;
    }

    return null;
}

// Отображение общей информации о проекте
function displayProjectInfo(project) {
    // Информация о проекте
    const projectInfo = document.getElementById('project-info');
    projectInfo.innerHTML = '';

    const subtitle = document.createElement('h2');
    subtitle.textContent = "ПРОЕКТ";
    projectInfo.appendChild(subtitle);

    const title = document.createElement('h1');
    title.textContent = project.name || 'Без названия';
    projectInfo.appendChild(title);

    const description = document.createElement('p');
    description.textContent = project.description || 'Описание отсутствует';
    projectInfo.appendChild(description);

    const tagsContainer = document.createElement('div');
    projectInfo.appendChild(tagsContainer);

    const style = document.createElement('p');
    style.textContent = `${project.style || 'Не указан'}`;
    tagsContainer.appendChild(style);

    const dot = document.createElement('p');
    dot.textContent = '|';
    tagsContainer.appendChild(dot);

    const roomType = document.createElement('p');
    roomType.textContent = `${project.roomType || 'Не указан'}`;
    tagsContainer.appendChild(roomType);
}

// Отображение галереи проекта
function displayGallery(project) {
    if (!project.photos?.length) return;
    // Галерея
    const projectInteract = document.getElementById('project-interact');
    projectInteract.innerHTML = '';

    const gallery = document.createElement('div');
    gallery.classList.add('gallery');
    projectInteract.appendChild(gallery);

    // Большая фотография
    const main = document.createElement('div');
    
    main.classList.add('gallery-main');

    const mainImg = createImg(project.photos?.[0], project.name)
    mainImg.id = 'main-img';
    main.appendChild(mainImg);

    const prevButton = document.createElement('button');
    prevButton.id = 'prev-button';
    prevButton.classList.add('gallery-button');
    prevButton.textContent = '←';

    const nextButton = document.createElement('button');
    nextButton.id = 'next-button';
    nextButton.classList.add('gallery-button');
    nextButton.textContent = '→';

    main.appendChild(prevButton);
    main.appendChild(nextButton);
    gallery.appendChild(main);

    // Миниатюры
    const sidebar = document.createElement('div');
    sidebar.classList.add('gallery-sidebar');

    const thumbnails = document.createElement('div');
    thumbnails.classList.add('gallery-thumbnails');

    project.photos.forEach((photo, index) => {
        const img = createImg(photo, project.name);
        img.dataset.number = index;

        thumbnails.appendChild(img);
    });

    const upButton = document.createElement('button');
    upButton.id = 'scroll-up';
    upButton.classList.add('gallery-button');

    const downButton = document.createElement('button');
    downButton.id = 'scroll-down';
    downButton.classList.add('gallery-button');

    const media = window.matchMedia('(max-width: 768px)');

    function updateArrows() {
        upButton.textContent = media.matches ? '←' : '↑';
        downButton.textContent = media.matches ? '→' : '↓';
    }

    updateArrows();

    media.addEventListener('change', updateArrows);

    sidebar.appendChild(upButton);
    sidebar.appendChild(thumbnails);
    sidebar.appendChild(downButton);

    gallery.appendChild(sidebar);
}

// Отображение кнопок открытия панорами и 3д-модели, если они есть
function displayInteractButtons(project) {
    // 360-панорама и 3D-модель, если есть
    if (project.panoramas === null && project.model3D === null) return;
    
    const projectInteract = document.getElementById('project-interact');

    const interactPart = document.createElement('div');
    interactPart.classList.add('interact-part');

    if (project.panoramas != null) {
        const buttonPanorama = document.createElement('button');
        buttonPanorama.textContent = '360-панорама интерьера';
        buttonPanorama.id = 'panorama-button';
        interactPart.appendChild(buttonPanorama);
    }

    // 3Д-модель, если есть
    if (project.model3D != null) {
        const buttonModel3D = document.createElement('button');
        buttonModel3D.textContent = '3D-модель интерьера';
        buttonModel3D.id = 'model-button';
        interactPart.appendChild(buttonModel3D);
    }

    projectInteract.appendChild(interactPart);
}

const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const isAndroid = /Android/i.test(navigator.userAgent);

// Отображение кнопки просмотра в AR
async function displayARObjects(project) {
    // Объекты интерьера, доступные в AR, если есть
    if (project.objects.length > 0) {
        const projectInteract = document.getElementById('project-interact');

        const titleAR = document.createElement('h2');
        titleAR.textContent = "Объекты доступные для просмотра в AR";
        projectInteract.appendChild(titleAR);

        const cardContainerAR = document.createElement('div');
        cardContainerAR.classList.add('ar-cards-container');

        project.objects.forEach(object => {
            const cardAR = document.createElement('div');
            cardAR.classList.add('ar-card');

            const imgAR = createImg(object.image, object.name);

            cardAR.appendChild(imgAR);

            const nameAR = document.createElement('h4');
            nameAR.textContent = object.name;
            cardAR.appendChild(nameAR);

            const descriptionAR = document.createElement('p');
            descriptionAR.textContent = object.description;
            cardAR.appendChild(descriptionAR);

            const buttonAR = document.createElement('button');
            buttonAR.textContent = 'Посмотреть в AR';
            buttonAR.classList.add('ar-button');

            buttonAR.dataset.model = object.model;

            cardAR.appendChild(buttonAR);

            cardContainerAR.appendChild(cardAR);
        });

        projectInteract.appendChild(cardContainerAR);
    }
}

async function displayProject(project) {
    if (!project) {
        projectContainer.textContent = "Проекты не найдены";
        return;
    }

    displayProjectInfo(project);
    displayGallery(project);
    displayInteractButtons(project);
    await displayARObjects(project);
}

// Обработчик мини-галереи
function setupMiniGalleryListener() {
    const upButton = document.getElementById('scroll-up');
    const downButton = document.getElementById('scroll-down');
    const thumbnails = document.querySelector('.gallery-thumbnails');

    upButton.addEventListener('click', () => {
        thumbnails.scrollBy({
            top: -150,
            behavior: 'smooth'
        });
    });

    downButton.addEventListener('click', () => {
        thumbnails.scrollBy({
            top: 150,
            behavior: 'smooth'
        });
    });
}

// Обработчик главной фотографии
function setupGalleryListener(){
    let currentIndex = 0;
    const prevButton = document.getElementById('prev-button');
    const nextButton = document.getElementById('next-button');
    const mainImg = document.getElementById('main-img');
    const photos = document.querySelectorAll('.gallery-thumbnails img');
    const thumbnails = document.querySelector('.gallery-thumbnails');

    prevButton.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + photos.length) % photos.length;
        mainImg.src = photos[currentIndex].src;
    });

    nextButton.addEventListener('click', () => {
        currentIndex = (currentIndex + 1 + photos.length) % photos.length;
        mainImg.src = photos[currentIndex].src;
    });

    thumbnails.addEventListener('click', (e) =>{
        if(e.target.tagName != "IMG") return;

        currentIndex = Number(e.target.dataset.number);
        mainImg.src = e.target.src;
    });

}

let initializedPanoramaViewer = false;
let loadingPanoramaViewer = false;

// Обработчик кнопки 360-панорамы
function setupPanoramaListener(project){
    const openButton = document.getElementById('panorama-button');
    const panoramaModal = document.getElementById('panorama-modal');
    const closeButton = panoramaModal.querySelector('.modal-close');

    openButton.addEventListener('click', async () => {
        panoramaModal.showModal();
        if (loadingPanoramaViewer) return;
        try {
            if (!initializedPanoramaViewer) {
                loadingPanoramaViewer = true;
                await initPanoramaViewer(project);
                initializedPanoramaViewer = true;
            }
            if (panoramaModal.open) {
            startPanoramaRendering();
            }
        } catch (error) {
            console.error(error);
            alert("Не удалось загрузить панораму")
        } finally {
            loadingPanoramaViewer = false;
        }
    });

    closeButton.addEventListener('click', () => {
        panoramaModal.close();
    });

    panoramaModal.addEventListener('close', () => {
        stopPanoramaRendering();
    });
}

let initialized3DViewer = false;
let loading3DViewer = false;

// Обработчик кнопки 3Д-модели
function setup3DmodelListener(project){
    const openButton = document.getElementById('model-button');
    const modelModal = document.getElementById('model-modal');
    const closeButton = modelModal.querySelector('.modal-close');

    openButton.addEventListener('click', async () =>{
        modelModal.showModal();
        if (loading3DViewer) return;
        try { 
            if(!initialized3DViewer) {
                loading3DViewer = true;
                await init3DViewer(project);
                initialized3DViewer = true;
            } 
            if (modelModal.open) {
                start3DRendering();
            }
        } catch (error) {
            alert('Не удалось загрузить модель');
            console.error(error);
        } finally {
            loading3DViewer = false;
        }
    });

    closeButton.addEventListener('click', () => {
        modelModal.close();
    });

    modelModal.addEventListener('close', () => {
        stop3DRendering();
    });
}

let initARViewer = false; 

// Обработчик кнопки AR
function setupARListener() {
    const ARModal = document.getElementById('ar-modal');
    const closeButton = ARModal.querySelector('.modal-close');
    const ARViewer = document.getElementById('ar-viewer');
    const openButtons = document.querySelectorAll('.ar-button');

    openButtons.forEach(button => {
        button.addEventListener('click', () => {
            console.log(new URL(button.dataset.model, window.location.href).href);
            ARViewer.setAttribute('src', button.dataset.model);
            ARModal.showModal();
        });
    });

    closeButton.addEventListener('click', () => {
        ARModal.close();
    });
}

// Обработчик кнопки обратной связи
function setupContactButtonListener(){
    const contactButton = document.getElementById('contact-button');
    const contactModal = document.getElementById('contact-modal');

    contactButton.addEventListener('click', () =>{
        contactModal.showModal();
    });

    document.addEventListener('click', (e) =>{
        if (!e.target.classList.contains('modal-close')) return;
        contactModal.close();
    })
}

const project = findProjectById(projects, id);

setupContactButtonListener();

if (project) {
    await displayProject(project);
    if (project.photos?.length > 0) {
        setupMiniGalleryListener();
        setupGalleryListener();
    }

    if (project.panoramas != null) {
        setupPanoramaListener(project);
    }

    if (project.model3D != null) {
        setup3DmodelListener(project);
    }

    if (project.objects?.length > 0) {
        setupARListener(project);
    }
} else {
    displayProject(null);
}

