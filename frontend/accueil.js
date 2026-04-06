const message = [
    "Bienvenue",
    "Welcome",
    "Bienvenido",
    "Willkommen",
    "Benvenuto",
    "ようこそ",
    "欢迎",
    "Добро пожаловать"
];

let index = 0;
setInterval(()=>{
    document.getElementById("welcome").textContent = message[index];
    if(index == message.length - 1){
        index = 0;
    }else {
        index ++;
    }
},1500);

const discoverProduct = document.getElementById("discoverProduct"); 

discoverProduct.addEventListener("click", () => {
    window.location.href = "produit.html"; 
});

async function loadFeaturedProduct(id) {
    const response = await fetch(`/api/products/${id}`);
    const data = await response.json();

    if (!data.success) {
        console.error("Erreur chargement produit phare");
        return;
    }

    injectFeaturedCard(data.product);
}

function injectFeaturedCard(product) {
    const container = document.getElementById("produitPhare");

    const carouselId = "carouselFeatured";

    const slides = product.photos.map((photo, i) => `
        <div class="carousel-item ${i === 0 ? "active" : ""}">
            <img src="${photo}" class="d-block w-100">
        </div>
    `).join("");

    const card = `
          <div class="col-md-4">
                <div class="poke-card">
                    <div class="poke-inner">

                        <h3 class="poke-title">${product.titre}</h3>

                        <div id="${carouselId}" class="carousel slide poke-carousel" data-bs-ride="carousel">
                            <div class="carousel-inner">
                                ${slides}
                            </div>

                            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
                                <span class="carousel-control-prev-icon"></span>
                            </button>
                            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
                                <span class="carousel-control-next-icon"></span>
                            </button>
                        </div>

                        <p class="poke-desc">${product.description}</p>
                        <p class="poke-desc"><strong>${product.prix} €</strong></p>

                        <button class="poke-btn" onclick="window.location.href='produit_seul.html?id=${product._id}'">Voir le produit</button>

                    </div>
                </div>
            </div>
    `;

    container.innerHTML = card;
}

loadFeaturedProduct("69c836f523982e9b7e48dc19");

