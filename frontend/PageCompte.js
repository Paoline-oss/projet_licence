
const password = document.getElementById("InputPassworld")
const toggle = document.getElementById("check")
toggle.addEventListener("click", () => {
    //alert("bouton cliqué")
    if(password.type == "password") {
        password.type = "text";
        toggle.textContent = "Masquer";
        //console.log(password.type)
    }else{
        password.type = "password";
        toggle.textContent = "Afficher";
    }
});

//partie pour se connecter
document.getElementById("formLogin").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("InputEmail").value;
    const motdepasse = document.getElementById("InputPassworld").value;

    try {
        const response = await fetch("http://localhost:3000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, motdepasse })
        });
        const data = await response.json();
        if(response.ok){
            console.log("Utilisateur connecté");
            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.setItem("token", data.token);
            window.location.href = "/Profil.html";
        }else{
            console.log("Erreur de connexion :", data.error);
        }
    }
        catch(error){
            console.error("Erreur lors de la connexion :", error);
        }
    

});