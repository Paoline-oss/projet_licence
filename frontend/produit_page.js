async function loadProducts() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    let apiUrl = "/api/products";
    if (searchQuery) {
        apiUrl += `?search=${encodeURIComponent(searchQuery)}`;
    }

    const response = await fetch(apiUrl);
    const data = await response.json();
    console.log("Réponse brut", data); 

    if (!data.success) {
        console.error("Erreur chargement produits");
        return;
    }

    const grid = document.getElementById("productGrid");

    data.products.forEach((product, index) => {
        const carouselId = "carousel" + index;

        // Génération dynamique des slides
        const slides = product.photos.map((photo, i) => `
            <div class="carousel-item ${i === 0 ? "active" : ""}">
                <img src="${photo}" class="d-block w-100">
            </div>
        `).join("");

        // Carte Pokémon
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

        grid.innerHTML += card;
    });
}

loadProducts();
