document.getElementById("formLogin").addEventListener("submit", async function(e) {
    e.preventDefault();

    const email = document.getElementById("InputEmail").value;
    const motdepasse = document.getElementById("InputPassword").value;
    const nom = document.getElementById("InputNom").value;

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, motdepasse, nom })
        });

        const data = await response.json();
        console.log(data);

        if (!response.ok) {
            const message = data.error || data.message || "Erreur inscription";
            alert("Impossible de créer le compte : " + message);
            return;
        }

        if (!data.user) {
            alert("Erreur : réponse serveur invalide pour la création de l'utilisateur.");
            return;
        }

        console.log("Compte créé avec succès");

        // 🔥 On stocke l'utilisateur et le token JWT
        localStorage.setItem("user", JSON.stringify({
            _id: data.user._id,
            nom: data.user.nom,
            email: data.user.email
        }));
        localStorage.setItem("token", data.token);

        window.location.href = "/Profil.html";

    } catch (error) {
        console.error("Erreur lors de la création du compte:", error);
    }
});
