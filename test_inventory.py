import requests

BASE_URL = "http://127.0.0.1:5000/inventory"

def get_inventory():
    resp = requests.get(BASE_URL)
    if resp.status_code == 200:
        items = resp.json()
        print(f"{len(items)} article(s) trouvés dans la table Inventory :")
        for i in items:
            print(i)
    else:
        print("Erreur lors de la récupération des données :", resp.status_code, resp.text)

def create_inventory_item():
    new_item = {
        "name": "Nouveau produit test",
        "category": "detergent",
        "currentStock": 10,
        "minThreshold": 5,
        "unit": "L",
        "price": 5.5
    }
    resp = requests.post(BASE_URL, json=new_item)
    if resp.status_code == 201:
        print("Article créé :", resp.json())
        return resp.json()["id"]
    else:
        print("Erreur lors de la création :", resp.status_code, resp.text)

def update_inventory_item(item_id):
    updated_data = {
        "name": "Produit test mis à jour",
        "category": "fabric-softener",
        "currentStock": 20,
        "minThreshold": 10,
        "unit": "L",
        "price": 6.0
    }
    resp = requests.put(f"{BASE_URL}/{item_id}", json=updated_data)
    if resp.status_code == 200:
        print("Article mis à jour :", resp.json())
    else:
        print("Erreur lors de la mise à jour :", resp.status_code, resp.text)

def restock_inventory_item(item_id, quantity):
    resp = requests.put(f"{BASE_URL}/{item_id}/restock", json={"quantity": quantity})
    if resp.status_code == 200:
        print(f"Article réapprovisionné (+{quantity}) :", resp.json())
    else:
        print("Erreur lors du réapprovisionnement :", resp.status_code, resp.text)

if __name__ == "__main__":
    # 1. Récupérer les articles existants
    get_inventory()

    # 2. Créer un nouvel article
    item_id = create_inventory_item()

    # 3. Mettre à jour cet article
    update_inventory_item(item_id)

    # 4. Réapprovisionner l'article
    restock_inventory_item(item_id, 15)

    # 5. Vérifier la liste finale
    get_inventory()
        