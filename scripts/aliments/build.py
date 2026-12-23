"""Fabrique src/domain/foodData.js.

Protéines : table Ciqual 2025 de l'Anses (https://ciqual.anses.fr), lues par
code d'aliment. Portions : estimations courantes choisies pour l'app, que la
personne ajuste ensuite. Aucune valeur de protéines n'est écrite à la main.

    python3 scripts/aliments/build.py
"""
import json
import urllib.request

# famille : lignes "nom | code Ciqual | portion en g | poids d'une unité | unité"
LIST = {
    'poultry': """
Canard | 36202 | 150
Dinde, escalope | 36306 | 150
Escalope de dinde panée | 36318 | 150
Poulet, aile | 36033 | 120
Poulet, blanc (filet) | 36018 | 150
Poulet, cuisse | 36006 | 150
Poulet rôti avec la peau | 36005 | 150
""",
    'fish': """
Bar | 27030 | 150
Cabillaud | 25997 | 150
Calmar | 10037 | 120
Colin, lieu | 26192 | 150
Crevettes | 10007 | 100
Dorade | 27031 | 150
Hareng fumé | 25998 | 80
Huîtres | 10011 | 80
Maquereau frit | 26020 | 120
Merlu | 26120 | 150
Moules | 10013 | 120
Noix de Saint-Jacques | 10004 | 100
Sardines à l'huile | 26034 | 90
Saumon | 25996 | 150
Saumon fumé | 26037 | 80
Sole | 26060 | 150
Surimi | 26046 | 64 | 16 | bâtonnet
Thon en boîte, au naturel | 26039 | 100
Thon frais | 26041 | 150
Truite | 27006 | 150
""",
    'meat': """
Agneau, côte | 21522 | 120
Agneau, gigot | 21503 | 150
Bœuf, bavette | 6211 | 150
Bœuf, entrecôte | 6100 | 180
Bœuf, faux-filet | 6110 | 150
Bœuf, rumsteck | 6207 | 150
Bœuf bourguignon | 25033 | 300
Lapin | 34002 | 150
Lasagnes à la viande | 25081 | 300
Pâtes à la bolognaise | 25085 | 300
Porc, filet mignon | 28203 | 150
Porc, rôti | 28301 | 150
Steak haché 5 % | 6251 | 100
Steak haché 15 % | 6255 | 100
Veau, escalope | 6520 | 150
""",
    'cured': """
Bacon | 28727 | 30
Boudin noir | 8704 | 125
Chipolata | 30005 | 110 | 55 | pièce
Chorizo | 30315 | 30
Jambon blanc | 28900 | 80 | 40 | tranche
Jambon cru | 28800 | 45 | 15 | tranche
Jambon de dinde | 28964 | 80 | 40 | tranche
Jambon de poulet | 28963 | 80 | 40 | tranche
Lardons | 28725 | 50
Merguez | 30155 | 110 | 55 | pièce
Pâté de campagne | 8211 | 40
Rillettes de porc | 8001 | 40
Salami | 30350 | 30
Saucisse de Toulouse | 30011 | 120
Saucisson sec | 30300 | 30
""",
    'eggs': """
Blanc d'œuf | 22008 | 99 | 33 | blanc
Œuf à la coque | 22014 | 100 | 50 | œuf
Œuf au plat | 22505 | 100 | 50 | œuf
Œuf dur | 22010 | 100 | 50 | œuf
Œufs brouillés | 22502 | 120
Omelette | 22500 | 120
Omelette au fromage | 22506 | 140
""",
    'dairy': """
Beaufort | 12105 | 30
Brie | 12020 | 30
Camembert | 12001 | 30
Comté | 12110 | 30
Emmental | 12115 | 30
Feta | 12066 | 40
Fromage blanc 0 % | 19644 | 150
Fromage blanc 2-3 % | 19646 | 150
Fromage de chèvre, bûche | 12812 | 30
Gouda | 12736 | 30
Lait demi-écrémé | 19041 | 250
Lait écrémé | 19050 | 250
Mozzarella | 19590 | 60
Parmesan | 12120 | 15
Petit-suisse | 19664 | 120 | 60 | pot
Raclette (le fromage) | 12749 | 150
Roquefort | 12500 | 30
Skyr | - | 150
Yaourt à la grecque | 19860 | 125 | 125 | pot
Yaourt nature | 19593 | 125 | 125 | pot
""",
    'starches': """
Biscottes | 7300 | 30 | 10 | biscotte
Blé précuit | 9081 | 200
Gnocchis | 25510 | 200
Maïs | 20066 | 100
Pain blanc, baguette | 7001 | 60
Pain de mie | 7200 | 50 | 25 | tranche
Patate douce | 4102 | 200
Pâtes | 9811 | 200
Polenta | 9615 | 200
Pommes de terre | 4048 | 200
Purée de pommes de terre | 4047 | 200
Riz basmati | 9125 | 200
Riz blanc | 9104 | 200
Semoule | 9683 | 200
""",
    'grains': """
Boulgour | 9691 | 200
Flocons d'avoine | 32140 | 50
Galette de sarrasin | 23801 | 80 | 80 | galette
Muesli | 32004 | 50
Pain aux céréales | 7255 | 60
Pain complet | 7110 | 60
Pain de mie complet | 7111 | 50 | 25 | tranche
Pain de seigle | 7125 | 60
Pâtes complètes | 9871 | 200
Quinoa | 9341 | 200
Riz complet | 9103 | 200
""",
    'pulses': """
Falafels | 25590 | 100
Fèves | 20500 | 150
Flageolets | 20508 | 150
Haricots blancs | 20502 | 150
Haricots rouges | 20524 | 150
Houmous | 25621 | 50
Lentilles corail | 20589 | 150
Lentilles vertes | 20587 | 150
Pois cassés | 20506 | 150
Pois chiches | 20532 | 150
Chili con carne | 25111 | 300
""",
    'nuts': """
Amandes | 15000 | 30
Beurre de cacahuète | 15202 | 20
Cacahuètes | 15001 | 30
Graines de chia | 15047 | 15
Graines de courge | 15064 | 20
Noisettes | 15004 | 30
Noix | 15005 | 30
Noix de cajou | 15054 | 30
Pistaches | 15044 | 30
""",
    'vegetables': """
Artichaut | 20000 | 120
Asperges | 20349 | 150
Aubergine | 20002 | 150
Betterave | 20003 | 100
Brocoli | 20351 | 150
Carottes crues | 20009 | 100
Carottes cuites | 20353 | 150
Champignons de Paris | 20102 | 100
Chou-fleur | 20017 | 150
Chou rouge | 20014 | 100
Choux de Bruxelles | 20309 | 150
Concombre | 20019 | 100
Courgette | 20021 | 150
Endive | 20026 | 100
Épinards | 20027 | 150
Fenouil | 20356 | 150
Haricots verts | 20030 | 150
Navet | 20033 | 150
Petits pois | 20037 | 150
Poireau | 20040 | 150
Poivron | 19999 | 150
Potiron | 20096 | 150
Radis | 20045 | 80
Ratatouille | 25018 | 200
Salade verte | 25604 | 50
Soupe de légumes | 25963 | 300
Tomate | 20385 | 120
""",
    'fruits': """
Abricot | 13000 | 100
Ananas | 13002 | 120
Avocat | 13004 | 100
Banane | 13005 | 120
Cerises | 13008 | 120
Clémentine | 13024 | 120
Compote de pomme | 13038 | 100
Dattes | 13011 | 30
Figue | 13012 | 100
Fraises | 13014 | 150
Framboises | 13015 | 120
Kiwi | 13021 | 80
Litchi | 13023 | 100
Mangue | 13025 | 150
Melon | 13026 | 200
Myrtilles | 13028 | 100
Nectarine | 13399 | 130
Orange | 13034 | 150
Pamplemousse | 13040 | 150
Pastèque | 13036 | 200
Pêche | 13043 | 130
Poire | 13397 | 150
Pomme | 13039 | 150
Prune | 13100 | 100
Raisin | 13395 | 120
Raisins secs | 13046 | 30
""",
    'other': """
Boisson au soja | 18113 | 250
Galette de soja | 20914 | 100
Seitan | 25598 | 100
Tempeh | 20917 | 100
Tofu fumé | 20912 | 100
Tofu nature | 20904 | 100
Whey, protéine en poudre | - | 30
""",
    'cheat': """
Bonbons | 31060 | 50
Brownie | 23032 | 60
Burger au poulet | 25502 | 200
Burritos | 25459 | 250
Cheeseburger | 25414 | 120
Chips | 4004 | 50
Chocolat au lait | 31004 | 30
Chocolat noir | 31005 | 30
Cookie | 24684 | 40 | 40 | cookie
Couscous au poulet | 25138 | 400
Crêpe au sucre | 23815 | 60
Croissant | 7615 | 60 | 60 | pièce
Croque-monsieur | 25400 | 150
Donut | 23880 | 60 | 60 | pièce
Double cheeseburger | 25415 | 170
Frites | 4032 | 150
Gâteau au chocolat | 23585 | 80
Glace | 39515 | 100
Hamburger | 25413 | 110
Hot-dog | 25403 | 120
Kebab | 25429 | 350
Nems | 25674 | 120
Nuggets de poulet | 36027 | 120
Paella | 25031 | 350
Pain au chocolat | 7730 | 70 | 70 | pièce
Panini jambon mozzarella | 25434 | 200
Pâte à tartiner | 31032 | 20
Pâtes à la carbonara | 25135 | 300
Pizza | 25516 | 400
Pop-corn salé | 9230 | 50
Quiche lorraine | 25405 | 150
Sandwich jambon beurre | 25517 | 200
Sushis | 25456 | 250
Tacos français | - | 400
Tartiflette | 25137 | 350
""",
}


def fetch(codes):
    query = {
        'size': len(codes) * 2,
        '_source': ['code', 'nomFr', 'compos.constNomFr', 'compos.compoTeneur'],
        'query': {'terms': {'code': codes}},
    }
    request = urllib.request.Request(
        'https://ciqual.anses.fr/esearch/aliments/_search',
        data=json.dumps(query).encode(),
        headers={'Content-Type': 'application/json'},
    )
    found = {}
    for hit in json.load(urllib.request.urlopen(request, timeout=60))['hits']['hits']:
        source = hit['_source']
        for compo in source['compos']:
            if compo['constNomFr'].startswith('Protéines, N x facteur de Jones'):
                found[source['code']] = (source['nomFr'], compo['compoTeneur'])
    return found


rows = []
for family, block in LIST.items():
    for line in block.strip().splitlines():
        name, code, portion, *unit = [part.strip() for part in line.split('|')]
        rows.append((family, name, code, int(portion), unit))

table = fetch([r[2] for r in rows if r[2] != '-'])
lines = []
for family, name, code, portion, unit in rows:
    if code == '-':
        protein, food_id = None, 'label-' + ''.join(c for c in name.lower() if c.isalpha() and c.isascii())
    else:
        label, value = table[code]
        protein, food_id = float(value.replace(',', '.').lstrip('< ')), 'c' + code
        print(f'{name:32}{value:>7}  {label}')
    food = {'id': food_id, 'name': name, 'family': family, 'portion': portion, 'protein': protein}
    if unit:
        food.update(unit=int(unit[0]), unitName=unit[1])
    lines.append('  ' + json.dumps(food, ensure_ascii=False) + ',')

assert len({r[2] for r in rows if r[2] != '-'}) == len([r for r in rows if r[2] != '-']), 'code en double'
with open('src/domain/foodData.js', 'w') as out:
    out.write(
        '// Fichier généré par scripts/aliments/build.py, ne pas modifier à la main.\n'
        '// protein : grammes pour 100 g, table Ciqual 2025 de l\'Anses ; null = dépend\n'
        '// de la marque ou de la recette, à lire sur l\'étiquette. portion et unit : en\n'
        '// grammes, estimations courantes (cuit et sans déchet).\n'
        'export const FOOD_LIST = [\n' + '\n'.join(lines) + '\n]\n'
    )
print(len(rows), 'aliments')
