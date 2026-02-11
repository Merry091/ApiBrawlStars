let allBrawlers = [];

document.addEventListener('DOMContentLoaded', () => {
    const containerLista = document.getElementById('data-container');
    const containerDetalle = document.getElementById('detail-container');

    if (containerLista) {
        cargarListaBrawlers(containerLista);
    } 
    
    if (containerDetalle) {
        cargarDetalleBrawler(containerDetalle);
    }
});

async function cargarListaBrawlers(container) {
    try {
        const respuesta = await fetch('https://api.brawlapi.com/v1/brawlers');
        if (!respuesta.ok) throw new Error('Error');
        const datos = await respuesta.json();
        allBrawlers = datos.list;
        llenarOpcionesFiltros();
        renderizarBrawlers(allBrawlers, container);
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p>Error al cargar la lista.</p>';
    }
}

function renderizarBrawlers(lista, container) {
    container.innerHTML = ''; 
    if (lista.length === 0) {
        container.innerHTML = '<p>No se encontraron brawlers.</p>';
        return;
    }
    lista.forEach(personaje => {
        const tarjeta = document.createElement('a');
        tarjeta.className = 'card';
        tarjeta.href = `detalles.html?id=${personaje.id}`; 
        const colorR = personaje.rarity.color; 
        tarjeta.style.border = `2px solid ${colorR}`;
        tarjeta.style.boxShadow = `0 0 10px ${colorR}80`;
        tarjeta.innerHTML = `
            <img src="${personaje.imageUrl}" alt="${personaje.name}">
            <h3 style="color: ${colorR};">${personaje.name}</h3>
            <p><strong>Clase:</strong> ${personaje.class.name}</p>
            <p style="color:${colorR}; font-weight:bold;">${personaje.rarity.name}</p>
        `;
        container.appendChild(tarjeta);
    });
}

function llenarOpcionesFiltros() {
    const rarezas = [...new Set(allBrawlers.map(b => b.rarity.name))];
    const clases = [...new Set(allBrawlers.map(b => b.class.name))];
    const selectRarity = document.getElementById('filter-rarity');
    const selectClass = document.getElementById('filter-class');
    rarezas.forEach(r => {
        const option = document.createElement('option');
        option.value = r;
        option.textContent = r;
        selectRarity.appendChild(option);
    });
    clases.forEach(c => {
        const option = document.createElement('option');
        option.value = c;
        option.textContent = c;
        selectClass.appendChild(option);
    });
}

function aplicarFiltros() {
    const container = document.getElementById('data-container');
    const rarityValue = document.getElementById('filter-rarity').value;
    const classValue = document.getElementById('filter-class').value;
    const sortValue = document.getElementById('sort-order').value;
    const searchValue = document.getElementById('search-input').value.toLowerCase();
    let filtrados = allBrawlers.filter(b => {
        const matchRarity = (rarityValue === 'all') || (b.rarity.name === rarityValue);
        const matchClass = (classValue === 'all') || (b.class.name === classValue);
        const matchName = b.name.toLowerCase().includes(searchValue);
        return matchRarity && matchClass && matchName;
    });
    filtrados.sort((a, b) => {
        if (sortValue === 'asc') return a.name.localeCompare(b.name);
        return b.name.localeCompare(a.name);
    });
    renderizarBrawlers(filtrados, container);
}

async function cargarDetalleBrawler(container) {
    const params = new URLSearchParams(window.location.search);
    const brawlerId = params.get('id');
    if (!brawlerId) {
        container.innerHTML = '<a href="brawlers.html" class="btn">Volver</a>';
        return;
    }
    try {
        const respuesta = await fetch(`https://api.brawlapi.com/v1/brawlers/${brawlerId}`);
        const data = await respuesta.json();
        const colorR = data.rarity.color; 
        document.title = `${data.name}`;
        const tituloH1 = document.getElementById('brawler-name');
        if(tituloH1) {
            tituloH1.textContent = data.name;
            tituloH1.style.color = colorR;
        }
        let gadgetsHtml = '';
        if (data.gadgets && data.gadgets.length > 0) {
            gadgetsHtml = data.gadgets.map(g => `
                <div class="item-box" style="border-left: 4px solid ${colorR};">
                    <div class="item-icon"><img src="${g.imageUrl}"></div>
                    <div class="item-info">
                        <h4 style="color:${colorR}">${g.name}</h4>
                        <p>${g.description}</p>
                    </div>
                </div>
            `).join('');
        } else {
            gadgetsHtml = '<p>Sin gadgets</p>';
        }
        let starPowersHtml = '';
        if (data.starPowers && data.starPowers.length > 0) {
            starPowersHtml = data.starPowers.map(sp => `
                <div class="item-box" style="border-left: 4px solid ${colorR};">
                    <div class="item-icon"><img src="${sp.imageUrl}"></div>
                    <div class="item-info">
                        <h4 style="color:${colorR}">${sp.name}</h4>
                        <p>${sp.description}</p>
                    </div>
                </div>
            `).join('');
        } else {
            starPowersHtml = '<p>Sin habilidades estelares</p>';
        }
        container.innerHTML = `
            <div class="detail-header" style="border-bottom-color: ${colorR};">
                <img src="${data.imageUrl}" class="main-img" style="border-color: ${colorR}; box-shadow: 0 0 15px ${colorR};">
                <div class="info-text">
                    <h2 style="color: ${colorR};">Descripción</h2>
                    <p>${data.description}</p>
                    <div class="tags-group">
                        <span class="tag" style="background-color:${colorR};">${data.rarity.name}</span>
                        <span class="tag">${data.class.name}</span>
                    </div>
                </div>
            </div>
            <div class="abilities-section">
                <h3 style="color: ${colorR};">🟢 Gadgets</h3>
                <div class="items-grid-column">${gadgetsHtml}</div>
            </div>
            <div class="abilities-section">
                <h3 style="color: ${colorR};">🟡 Habilidades Estelares</h3>
                <div class="items-grid-column">${starPowersHtml}</div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = '<p>Error</p>';
    }
}