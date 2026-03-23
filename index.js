require('dotenv').config(); 
const mongoose = require('mongoose');
const dns = require('dns').promises;

async function diagnostiquerConnexion() {
    console.log("🔍 --- DÉBUT DU DIAGNOSTIC ---");
    
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("❌ ERREUR : Ton fichier .env est vide ou mal lu !");
        return;
    }
    console.log("1. ✅ Fichier .env détecté.");

    // TEST 1 : DNS (Est-ce que ton internet voit MongoDB ?)
    try {
        const hostname = "cluster0.wyxflb2.mongodb.net";
        const addresses = await dns.resolve4(hostname);
        console.log("2. ✅ DNS OK : Ton internet voit bien les serveurs MongoDB.");
    } catch (err) {
        console.error("2. ❌ ERREUR DNS : Ton internet (ou ton routeur) bloque l'accès à MongoDB.");
        console.log("   👉 Conseil : Essaie de changer tes DNS pour ceux de Google (8.8.8.8) ou Cloudflare (1.1.1.1).");
    }

    // TEST 2 : Tentative de connexion Mongoose
    console.log("3. ⏳ Tentative de connexion à la base de données...");
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000, // On n'attend pas plus de 5 secondes
        });
        console.log("-----------------------------------------");
        console.log("🚀 MAGIQUE : Connecté à MongoDB !");
        console.log("-----------------------------------------");
    } catch (err) {
        console.log("3. ❌ ÉCHEC DE LA CONNEXION :");
        
        if (err.message.includes("ECONNREFUSED")) {
            console.error("   👉 CAUSE : Connexion refusée. Ton pare-feu ou ton modem bloque le port 27017.");
        } else if (err.message.includes("Authentication failed")) {
            console.error("   👉 CAUSE : Ton mot de passe ou ton nom d'utilisateur est faux.");
        } else {
            console.error("   👉 MESSAGE D'ERREUR : " + err.message);
        }
    }
}

diagnostiquerConnexion();