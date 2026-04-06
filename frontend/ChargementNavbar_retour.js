document.addEventListener("DOMContentLoaded", () => {
  fetch("/navbar_retour.html")
    .then(response => response.text())
    .then(html => {
      const navbar = document.getElementById("navbar_retour");
      if (navbar) {
        navbar.innerHTML = html;
      } else {
        console.error("Élément #navbar introuvable");
      }
    })
    .catch(err => console.error("Erreur chargement navbar :", err));
});
