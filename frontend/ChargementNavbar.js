document.addEventListener("DOMContentLoaded", () => {
  fetch("/navbar.html")
    .then(response => response.text())
    .then(html => {
      const navbar = document.getElementById("navbar");
      if (navbar) {
        navbar.innerHTML = html;
        const profileLink = document.getElementById("profileLink");
        if (profileLink) {
          const currentUser = localStorage.getItem("user");
          profileLink.href = currentUser ? "Profil.html" : "Page_compte.html";
        }

        // Ajouter l'événement de recherche
        const searchForm = document.getElementById("searchForm");
        if (searchForm) {
          searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const searchInput = document.getElementById("searchInput");
            const query = searchInput.value.trim();
            if (query) {
              window.location.href = `produit.html?search=${encodeURIComponent(query)}`;
            } else {
              window.location.href = "produit.html";
            }
          });
        }
      } else {
        console.error("Élément #navbar introuvable");
      }
    })
    .catch(err => console.error("Erreur chargement navbar :", err));
});


