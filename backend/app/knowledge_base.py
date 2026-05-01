KNOWLEDGE_BASE = {
    "tomate": "La tomate (Solanum lycopersicum) nécessite un arrosage régulier sans mouiller les feuilles. Elle aime les sols riches en compost et une exposition en plein soleil.",
    "mildiou": "Le mildiou se reconnaît à ses taches brunes sur les feuilles. Traitez avec de la bouillie bordelaise et coupez les parties atteintes immédiatement.",
    "puceron": "Contre les pucerons, utilisez un mélange d'eau et de savon noir (5%). C'est une solution écologique et efficace.",
    "arrosage": "L'arrosage idéal se fait tôt le matin ou tard le soir pour limiter l'évaporation. Notre système automatique gère cela pour vous via le capteur d'humidité.",
    "pomme de terre": "La pomme de terre aime les sols ameublis. Pensez à butter les pieds pour favoriser le développement des tubercules.",
    "mais": "Le maïs est gourmand en azote (N) et en eau, surtout pendant la période de floraison.",
    "ble": "Le blé nécessite un sol bien drainé. La surveillance de l'humidité en début de croissance est cruciale.",
    "vigne": "La vigne craint l'excès d'humidité qui favorise l'oïdium. Elle préfère les sols caillouteux et bien exposés.",
    "olivier": "L'olivier est très résistant à la sécheresse mais craint les sols détrempés. Un pH légèrement alcalin lui convient bien.",
    "citron": "Les agrumes comme le citronnier ont besoin d'un apport régulier en engrais spécial agrumes, riche en azote et en fer.",
    "fraise": "Paillez le pied des fraisiers pour garder l'humidité et protéger les fruits du contact direct avec la terre.",
    "poivron": "Le poivron demande de la chaleur et une humidité constante. Un manque d'eau peut rendre les fruits amers.",
    "ph": "Un sol trop acide peut être corrigé avec de la chaux, un sol trop basique avec de la tourbe ou du soufre.",
    "compost": "Le compost améliore la structure du sol et apporte des nutriments essentiels. C'est l'or noir du jardinier !",
    "rotation": "La rotation des cultures évite d'épuiser le sol et limite la prolifération des maladies spécifiques à une plante.",
    "azote": "L'azote (N) favorise le développement des feuilles et des tiges. Un excès peut cependant retarder la floraison.",
    "phosphore": "Le phosphore (P) est essentiel pour le développement des racines et la précocité de la floraison.",
    "potassium": "Le potassium (K) améliore la résistance des plantes aux maladies et au froid, et favorise la qualité des fruits.",
    "permaculture": "La permaculture vise à créer des écosystèmes auto-suffisants en s'inspirant de la nature. Elle privilégie le paillage et la biodiversité.",
    "gel": "En cas de gel annoncé, protégez vos plantes sensibles avec un voile d'hivernage ou rentrez-les si elles sont en pot.",
    "canicule": "Pendant une canicule, augmentez la fréquence d'arrosage et paillez généreusement pour limiter la surchauffe du sol.",
    "engrais": "Utilisez des engrais organiques pour une libération lente des nutriments et le respect de la vie du sol.",
    "limace": "Pour éloigner les limaces naturellement, utilisez des barrières de cendres, de marc de café ou des coquilles d'oeufs broyées."
}

def get_agricultural_answer(query):
    query = query.lower()
    # Recherche du meilleur match dans la base de connaissances
    for key, value in KNOWLEDGE_BASE.items():
        if key in query:
            return value
    
    # Fallback si aucun mot-clé précis n'est trouvé
    return "C'est une excellente question sur l'agriculture. Bien que ma base de connaissances soit encore en expansion, je vous conseille de surveiller vos indicateurs NPK et l'humidité sur le dashboard pour prendre la meilleure décision."
