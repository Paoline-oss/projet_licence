async function loadProductPage(id) {
    const response = await fetch(`/api/products/${id}`);
    const data = await response.json();

    if (!data.success) {
        console.error("Erreur chargement produit");
        return;
    }

    const product = data.product;

    document.getElementById("productTitle").textContent = product.titre;
    document.getElementById("productPrice").textContent = product.prix;
    document.getElementById("productDescription").textContent = product.description;
    document.getElementById("productMaterial").textContent = product.materiau || "inconnu";

    const slides = product.photos.map((photo, i) => `
        <div class="carousel-item ${i === 0 ? "active" : ""}">
            <img src="${photo}" class="d-block w-100">
        </div>
    `).join("");

    document.getElementById("carouselSlides").innerHTML = slides;
}


const params = new URLSearchParams(window.location.search);
const id = params.get("id");

loadProductPage(id);

document.getElementById("addToCartBtn").addEventListener("click", async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user._id) {
        alert("Vous devez être connecté(e) pour ajouter un produit au panier.");
        window.location.href = "/Page_compte.html";
        return;
    }

    const userId = user._id; // récupération de l'utilisateur connecté
    const productId = id; // récupéré depuis l’URL

    try {
        const token = localStorage.getItem("token");
        const response = await fetch("/api/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ userId, productId })
        });

        const data = await response.json();

        if (!response.ok) {
            const message = data.error || data.message || "Erreur ajout au panier";
            alert("Échec de l'ajout au panier : " + message);
            return;
        }

        alert("Produit ajouté au panier !");
        console.log("Ajout panier OK", data);
    } catch (error) {
        console.error("Erreur API panier :", error);
        alert("Erreur réseau lors de l'ajout au panier.");
    }
});

