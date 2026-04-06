const mongoose = require("mongoose"); //constante pour la base de donnée
const bcrypt = require("bcryptjs");

//Schéma utilisateur 
//Pas d'identifiant mongoose le gére deja tous seul
const userSchema = new mongoose.Schema({
    nom: { type: String, required: true }, //nom utilisateut non demandé pour la connexion
    email: { type: String, required: true }, //adresse mail obligatoire pour la connexion
    motdepasse: { type: String, required: true }, //mot de passe obligatoire pour la connexions 
    cart : [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }] // Référence aux produits dans le panier
});

userSchema.pre("save", async function() {
    if (!this.isModified("motdepasse")) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.motdepasse = await bcrypt.hash(this.motdepasse, salt);
});

userSchema.methods.comparePassword = function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.motdepasse);
};

module.exports = mongoose.model("User", userSchema)