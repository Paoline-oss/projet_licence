const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    // Si aucun utilisateur n'est connecté, on renvoie vers la connexion
    window.location.href = "/Page_compte.html";
}

const elementNom = document.querySelectorAll("#nom");
elementNom.forEach(el => el.textContent = user.nom);
document.getElementById("email").textContent = user.email;

const popup = document.getElementById("popup");
const closePopup = document.getElementById("closePopupContact");

const contactSendButton = document.getElementById("ContactButton"); 

const subjectField = document.getElementById("contactSubject"); 

const textField = document.getElementById("contactText"); 

const popupInfo = document.getElementById("popupInfo");
const closePopupInfo = document.getElementById("closePopupInfo");

const infoButton = document.getElementById("infoButton"); 
const nameText = document.getElementById("NameText");
const emailText = document.getElementById("EmailText");

const popupMDP = document.getElementById("popupMDP"); 
const closePopupMDPButton = document.getElementById("closePopupMDP"); 
const logoutButton = document.getElementById("logoutButton");

closePopupMDPButton.addEventListener("click",() => {
    popupMDP.style.display = "none"; 
})

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("user");
        window.location.href = "/Page_accueil.html";
    });
}

function openPopupMDP (){
    popupMDP.style.display = "flex"; 
}

infoButton.addEventListener("click", async () =>  {
    if (confirm("Voulez-vous vraiment changer vos informations ?")) {

        console.log(localStorage.getItem("user")); 

        

        //changer dans la BDD
        console.log("changement d'infos validée");
        const newName = nameText.value.trim(); 
        const newEmail = emailText.value.trim(); 
        
        //requête de changement : 

        const user = JSON.parse(localStorage.getItem("user")); 
        const updateData = {id : user._id};  

        if (newName !== "") updateData.nom = newName; 
        if (newEmail !== "") updateData.email = newEmail;

        //vérification au moins un champ remplie; 
        if (newName === "" && newEmail === "") {
            alert("Veuillez remplir au moins un champ.");
            return;
        }
        
        const token = localStorage.getItem("token");
        const response = await fetch("api/update-user", {
            method : "PUT",
            headers : {
                "Content-Type" : "application/json",
                "Authorization": `Bearer ${token}`
            }, 
            body : JSON.stringify(updateData)

        }); 

        const result = await response.json(); 

        if (result.success){
            //mise à jour dans le local Storage
            if (newName !== "") user.nom = newName; 
            if (newEmail !== "") user.email = newEmail;
            localStorage.setItem("user", JSON.stringify(user));  

            //mise à jour affichage site
            if (newName !== "") {
                elementNom.forEach((el) => el.textContent = newName); 
            }
            if (newEmail !== "") {
                document.getElementById("email").textContent = newEmail; 
            }

            popupInfo.style.display = "none"; 
            alert("Informations modifiées !")
        }else {
            alert("Erreur : " + result.message); 
        }


    }
    else{
        console.log("annulé"); 

    }
    
}); 

// Ouvrir la popup
function openPopupInfo() {
    popupInfo.style.display = "flex";
}; 

// Fermer la popup
closePopupInfo.addEventListener("click", () => {
    popupInfo.style.display = "none";
});


// Fonction pour ouvrir contact
function openPopupContact() {
    popup.style.display = "flex";
}



// Fonction pour fermer contact
closePopupContact.addEventListener("click", () => {
    popup.style.display = "none";
});

contactSendButton.addEventListener("click", () => {
    //récupérer les données des champs
    //à faire

    //vider les champs
    subjectField.textContent=""; 
    textField.textContent=""; 

    //fermer le popup

    popup.style.display = "none"; 

    //afficher un message de confirmation 
}); 

const mdpButton = document.getElementById("mdpButton"); 
const oldMPD = document.getElementById("oldMDP"); 
const newMDP = document.getElementById("newMDP");
const newMDP2 = document.getElementById("newMDP2");

mdpButton.addEventListener("click", async (event) => {
    event.preventDefault();
    const user = JSON.parse(localStorage.getItem("user")); 

    const token = localStorage.getItem("token");
    const response = await fetch("/api/check-password", {
        method : "POST", 
        headers : {
            "Content-Type" : "application/json",
            "Authorization": `Bearer ${token}`
        }, 
        body : JSON.stringify({
            id : user._id, 
            motdepasse : oldMDP.value
        })
    }); 

    const result = await response.json(); 

    if (!result.success) {
        alert("Mot de passe actuel incorrect");
        return;
    }

    if (newMDP.value !== newMDP2.value) {
        alert("Les deux nouveaux mots de passe doivent être identiques.");
        return;
    }

    modMDP(); 
})

let modMDP = async () => {
    const user = JSON.parse(localStorage.getItem("user"));

    const token = localStorage.getItem("token");
    const response = await fetch("/api/update-password", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            id: user._id,
            newPassword: newMDP.value
        })
    });

    const result = await response.json();

    if (result.success) {
        alert("Mot de passe modifié !");
    } else {
        alert(result.message);
    }
}