async function loadCart() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
        alert("Vous devez être connecté pour voir votre panier");
        return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch(`/api/cart/${user._id}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    const data = await response.json();

    if (!data.success) {
        console.error("Erreur récupération panier");
        return;
    }

    const container = document.getElementById("cartContainer");
    let total = 0;

    container.innerHTML = data.cart.map(product => {
        total += product.prix;

        return `
            <div class="col-md-4">
                <div class="poke-card">
                    <img src="${product.photos[0]}" class="poke-img">
                    <h4 class="mt-3">${product.titre}</h4>
                    <p>${product.prix} €</p>

                    <button class="remove-btn" onclick="removeFromCart('${product._id}')">
                        Retirer
                    </button>
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("totalPrice").textContent = total.toFixed(2);
}

loadCart();

async function removeFromCart(productId) {
    const user = JSON.parse(localStorage.getItem("user"));

    const token = localStorage.getItem("token");
    const response = await fetch("/api/cart/remove", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            userId: user._id,
            productId
        })
    });

    const data = await response.json();

    if (data.success) {
        loadCart(); // recharge le panier
        
    }else {
        alert("Produit déjà ajouté"); 
    }
}
