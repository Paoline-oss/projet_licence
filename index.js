//application Node.js
//utilisation de nodemon pour ne pas retapper la commande node index.js -> nodemon index.js puis actualisation du navigateur pour chaque modification dzs
const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();

//connexion MongoDB
const connectDB = require("./backend/db/db")
connectDB();

//Schéma mongodb
const User = require("./backend/db/User");
const Product = require("./backend/db/Product");

const JWT_SECRET = process.env.JWT_SECRET || "nintenmort_secret";

function generateToken(user) {
    return jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: "1h" });
}

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "Token manquant" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: "Token manquant" });
    }

    jwt.verify(token, JWT_SECRET, (err, payload) => {
        if (err) {
            return res.status(403).json({ error: "Token invalide" });
        }
        req.user = payload;
        next();
    });
}

//connexions de données json 
app.use(express.json());

app.use(express.static("public"));
app.use(express.static("frontend")); //je l'autorise a piocher dans le fichier frontend si un fichier a appélé doit charger de chose de ce dossier 


//ouverture du serveur sur le port 3000
app.listen(3000,function(){
     console.log("Serveur ouvert");
     console.log("http:localhost:3000");
});

//requête de démarrage du site page home
app.get("/",function(req,res){ //req = request, res = response
    res.sendFile(__dirname+"/frontend/Page_accueil.html");   //on concatén les chemins relatif pour puvoir avoir la page 
});

//requête pour créer un nouvel utilisateur
app.post("/api/register", async function(req,res){ //req = request, res = response
    try {
        console.log("Données reçues:", req.body); //teste
        const user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).json({ error: "Cet email est déjà utilisé" });
        }
        const newUser = new User(req.body);
        await newUser.save();
        const token = generateToken(newUser);
        res.status(201).json({
            message: "Utilisateur créé",
            user: {
                _id: newUser._id,
                nom: newUser.nom,
                email: newUser.email
            },
            token
        });
    } catch (error) {
        console.error("Erreur lors de la création de l'utilisateur:", error);
        res.status(400).json({ error: "Erreur lors de la création de l'utilisateur" });
    }
});

//requête pour se connecter
app.post("/api/login", async function(req,res){ //req = request, res = response
    try {
        console.log("Données reçues:", req.body); //teste
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(404).json("Utilisateur non trouvé");
        }
        const passwordMatch = await user.comparePassword(req.body.motdepasse);
        if (!passwordMatch) {
            return res.status(400).json("Mot de passe incorrect");
        }
        console.log("Connexion réussie");
        const token = generateToken(user);
        res.status(200).json({
            message: "Connexion réussie",
            user: {
                _id: user._id,
                nom: user.nom,
                email: user.email
            },
            token
        });

    } catch (error) {
        console.error("Erreur lors de la connexion:", error);
        res.status(500).json("Erreur lors de la connexion");
    }
});

//requête de modification nom mail 

app.put("/api/update-user", authenticateToken, async (req, res) => {
    const {id, nom, email } = req.body; 
    if (id !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }
    console.log("req, body", req.body);

    const updateField = {}; 

    if (nom && nom !== "" && nom !== " ") updateField.nom = nom; 
    if (email && email !== "" && email !== " ") updateField.email = email; 

    try {
        const updatedUser = await User.findByIdAndUpdate(
            id, 
            updateField, 
            {returnDocument : "after"}
        ); 

        if (!updatedUser) {
            return res.json({ success : false, message : "Utilisateur introuvable"}); 
        }

        res.json({
            success : true,
            user: {
                _id: updatedUser._id,
                nom: updatedUser.nom,
                email: updatedUser.email
            }
        }); 
    } catch (err) {
        console.error(err); 
        res.json({ success : false, message : "erreur serveur"}); 
    }
}); 

// requête vérifier mdp 

app.post("/api/check-password", authenticateToken, async (req, res) => {
    const {id, motdepasse} = req.body; 
    if (id !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }

    try {
        const user = await User.findById(id); 

        if (!user){
            return res.status(404).json({ success : false, message : "Utilisateur introuvable"}); 
        }

        const passwordMatch = await user.comparePassword(motdepasse);
        if (!passwordMatch) {
            return res.json({ success : false, message : "mot de passe incorrecte"}); 
        }

        res.json({ success : true, message : "Mot de passe Valide"}); 
    } catch (err) {
        console.error(err); 
        res.status(500).json({success : false, mesage : "erreur serveur motdepasse"}); 
    }
});

//requête modification du mdp 

app.put("/api/update-password", authenticateToken, async (req, res) => {
    const { id, newPassword } = req.body;
    if (id !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }

    try {
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Utilisateur introuvable"
            });
        }

        // Mise à jour du mot de passe
        user.motdepasse = newPassword;
        await user.save();

        res.json({
            success: true,
            message: "Mot de passe mis à jour"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Erreur serveur lors de la mise à jour du mot de passe"
        });
    }
});

//route de récupération des produits 

app.get("/api/products", async (req, res) => {
    try {
        const { search } = req.query;
        let query = {};
        if (search) {
            query = {
                $or: [
                    { titre: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { materiau: { $regex: search, $options: 'i' } }
                ]
            };
        }
        const products = await Product.find(query); 
        res.json({ success : true, products}); 
    } catch (err){
        console.error(err); 
        res.json({success : false, message : "Erreur serveur récupération produits"}); 
    }
}); 

//route pour récupérer un produit spécifique

app.get("/api/products/:id", async (req, res) => {
    const { id } = req.params; 
    try {
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ success : false, message : "Produit non trouvé"}); 
        }
        res.json({ success : true, product}); 
    } catch (err){
        console.error(err); 
        res.json({success : false, message : "Erreur serveur récupération produit"}); 
    }
});

//route ppur ajouter un produit au panier

app.post("/api/cart/add", authenticateToken, async (req, res) => {
    const { userId, productId } = req.body;
    if (userId !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
        }
        if (!user.cart.includes(productId)) {
            user.cart.push(productId);
            await user.save();
            return res.json({ success: true, message: "Produit ajouté au panier" });
        }
        res.json({ success: false, message: "Produit déjà dans le panier" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});


//route pour récupérer les produits du panier

app.get("/api/cart/:userId", authenticateToken, async (req, res) => {
    if (req.params.userId !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }

    try {
        const user = await User.findById(req.params.userId).populate("cart");

        if (!user) {
            return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
        }

        res.json({ success: true, cart: user.cart });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});

//route pour supprimer un produit du panier

app.post("/api/cart/remove", authenticateToken, async (req, res) => {
    const { userId, productId } = req.body;
    if (userId !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
    }

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
        }

        user.cart = user.cart.filter(id => id.toString() !== productId);
        await user.save();

        res.json({ success: true, message: "Produit retiré du panier" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});



