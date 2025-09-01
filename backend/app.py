# ------------------------------
# Imports des bibliothèques nécessaires
# ------------------------------
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from dateutil.parser import parse
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import or_ 
from flask_mail import Mail, Message
from itsdangerous import URLSafeTimedSerializer
from sqlalchemy.orm import relationship

# ------------------------------
# Configuration de l'application Flask
# ------------------------------
app = Flask(__name__)

# Configuration de la base de données MySQL
app.config['SQLALCHEMY_DATABASE_URI'] = "mysql+pymysql://root:@localhost/blanchisserie"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Configuration de CORS pour permettre les requêtes depuis n'importe quelle origine
CORS(app, resources={r"/*": {"origins": "*"}})

# Initialisation de la base de données et des extensions
db = SQLAlchemy(app)

# Configuration Flask-Mail
app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USERNAME"] = "bernardganguiaitoua@gmail.com"
app.config["MAIL_PASSWORD"] = "vnix slml rhuz yugk"  # Mot de passe d'application
app.config["MAIL_DEFAULT_SENDER"] = "bernardganguiaitoua@gmail.com"

mail = Mail(app)
ADMIN_EMAIL = "bernardganguiaitoua@gmail.com"

# Serializer pour token sécurisé
SECRET_KEY = "ma_cle_secrete_pour_tokens" 
serializer = URLSafeTimedSerializer(SECRET_KEY)

# ------------------------------
# Modèles de la base de données
# ------------------------------

class Customer(db.Model):
    """Modèle pour la table 'customers' (Clients)."""
    __tablename__ = "customers"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relations
    orders = relationship("Order", backref="customer", lazy=True)
    invoices = relationship("Invoice", backref="customer", lazy=True)

    def to_dict(self):
        """Convertit l'objet Customer en dictionnaire."""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

class Staff(db.Model):
    """Modèle pour la table 'staff' (Membres du personnel)."""
    __tablename__ = "staff"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.Enum('admin','manager','operator','driver'), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)

    # Relations
    orders = relationship("Order", backref="staff", lazy=True)
    users = relationship("User", backref="staff_member", lazy=True)

    def to_dict(self):
        """Convertit l'objet Staff en dictionnaire."""
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role,
            "email": self.email,
            "phone": self.phone,
            "is_active": self.is_active
        }

class User(db.Model):
    """Modèle pour la table 'users' (Comptes utilisateurs)."""
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('admin','manager','operator','driver'), default='operator')
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """Convertit l'objet User en dictionnaire."""
        return {
            "id": self.id,
            "staff_id": self.staff_id,
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

class Order(db.Model):
    """Modèle pour la table 'orders' (Commandes)."""
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_code = db.Column(db.String(20), unique=True, nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=False)
    status = db.Column(db.Enum('processing','collected','ready','delivered'), default='processing')
    priority = db.Column(db.Enum('normal','urgent','express'), default='normal')
    pickup_date = db.Column(db.DateTime)
    delivery_date = db.Column(db.DateTime)
    total_amount = db.Column(db.Numeric(10,2))
    assigned_staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relations
    items = relationship("OrderItem", backref="order", lazy=True, cascade="all, delete-orphan")
    invoices = relationship("Invoice", backref="order", lazy=True)

    def to_dict(self):
        """Convertit l'objet Order en dictionnaire avec les détails des relations."""
        return {
            "id": self.id,
            "order_code": self.order_code,
            "customer": self.customer.to_dict() if self.customer else None,
            "status": self.status,
            "priority": self.priority,
            "pickup_date": self.pickup_date.isoformat() if self.pickup_date else None,
            "delivery_date": self.delivery_date.isoformat() if self.delivery_date else None,
            "total_amount": float(self.total_amount or 0),
            "assigned_staff": self.staff.to_dict() if self.staff else None,
            "items": [item.to_dict() for item in self.items],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

class OrderItem(db.Model):
    """Modèle pour la table 'orderitems' (Articles des commandes)."""
    __tablename__ = "orderitems"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    type = db.Column(db.Enum('washing','ironing','dry-cleaning'), default='washing')
    service_type = db.Column(db.Enum('washing','ironing','dry-cleaning'), default='washing')
    category = db.Column(db.String(50))
    quantity = db.Column(db.Integer, default=0)
    price = db.Column(db.Numeric(10,2), default=0.0)
    special_instructions = db.Column(db.Text)

    def to_dict(self):
        """Convertit l'objet OrderItem en dictionnaire."""
        return {
            "id": self.id,
            "type": self.type,
            "service_type": self.service_type,
            "category": self.category,
            "quantity": self.quantity,
            "price": float(self.price or 0),
            "special_instructions": self.special_instructions
        }

class Invoice(db.Model):
    """Modèle pour la table 'invoices' (Factures)."""
    __tablename__ = "invoices"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    invoice_code = db.Column(db.String(20), unique=True, nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=False)
    amount = db.Column(db.Numeric(10,2))
    status = db.Column(db.Enum('pending','paid'), default='pending')
    due_date = db.Column(db.DateTime)
    paid_date = db.Column(db.DateTime)
    payment_method = db.Column(db.String(50))

    def to_dict(self):
        """Convertit l'objet Invoice en dictionnaire."""
        return {
            "id": self.id,
            "invoice_code": self.invoice_code,
            "order": self.order.to_dict() if self.order else None,
            "customer": self.customer.to_dict() if self.customer else None,
            "amount": float(self.amount or 0),
            "status": self.status,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "paid_date": self.paid_date.isoformat() if self.paid_date else None,
            "payment_method": self.payment_method
        }

class Inventory(db.Model):
    """Modèle pour la table 'inventory' (Inventaire des stocks)."""
    __tablename__ = "inventory"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.Enum('detergent','fabric-softener','packaging','equipment'), nullable=False)
    current_stock = db.Column(db.Integer, default=0)
    min_threshold = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(20))
    price = db.Column(db.Numeric(10,2), default=0.0)

    def to_dict(self):
        """Convertit l'objet Inventory en dictionnaire."""
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "current_stock": self.current_stock,
            "min_threshold": self.min_threshold,
            "unit": self.unit,
            "price": float(self.price or 0)
        }

# ------------------------------
# Routes API
# ------------------------------

@app.route("/")
def home():
    """Route d'accueil de l'API."""
    return "Bienvenue sur l'application Blanchisserie !"

# --- Routes CRUD pour les clients (Customers) ---
@app.route("/customers", methods=["GET"])
def get_customers():
    """Récupère tous les clients."""
    return jsonify([c.to_dict() for c in Customer.query.all()])

@app.route("/customers/<int:customer_id>", methods=["GET"])
def get_customer(customer_id):
    """Récupère un client par son ID."""
    return jsonify(Customer.query.get_or_404(customer_id).to_dict())

@app.route("/customers", methods=["POST"])
def create_customer():
    """Crée un nouveau client."""
    data = request.json
    customer = Customer(
        name=data.get("name"),
        email=data.get("email"),
        phone=data.get("phone"),
        address=data.get("address")
    )
    db.session.add(customer)
    db.session.commit()
    return jsonify(customer.to_dict()), 201

@app.route("/customers/<int:customer_id>", methods=["PUT"])
def update_customer(customer_id):
    """Met à jour un client existant."""
    customer = Customer.query.get_or_404(customer_id)
    data = request.json
    customer.name = data.get("name", customer.name)
    customer.email = data.get("email", customer.email)
    customer.phone = data.get("phone", customer.phone)
    customer.address = data.get("address", customer.address)
    db.session.commit()
    return jsonify(customer.to_dict())

@app.route("/customers/<int:customer_id>", methods=["DELETE"])
def delete_customer(customer_id):
    """Supprime un client."""
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()
    return jsonify({"message": "Client supprimé avec succès"})

# --- Routes CRUD pour le personnel (Staff) ---
@app.route("/staff", methods=["GET"])
def get_staff():
    """Récupère tout le personnel."""
    return jsonify([s.to_dict() for s in Staff.query.all()])

@app.route("/staff", methods=["POST"])
def create_staff():
    """Crée un nouveau membre du personnel."""
    data = request.json
    staff = Staff(
        name=data.get("name"),
        role=data.get("role"),
        email=data.get("email"),
        phone=data.get("phone")
    )
    db.session.add(staff)
    db.session.commit()
    return jsonify(staff.to_dict()), 201

@app.route("/staff/<int:staff_id>", methods=["PUT"])
def update_staff(staff_id):
    """Met à jour un membre du personnel existant."""
    staff = Staff.query.get_or_404(staff_id)
    data = request.json
    staff.name = data.get("name", staff.name)
    staff.role = data.get("role", staff.role)
    staff.email = data.get("email", staff.email)
    staff.phone = data.get("phone", staff.phone)
    staff.is_active = data.get("is_active", staff.is_active)
    db.session.commit()
    return jsonify(staff.to_dict())

@app.route("/staff/<int:staff_id>", methods=["DELETE"])
def delete_staff(staff_id):
    """Supprime un membre du personnel."""
    staff = Staff.query.get_or_404(staff_id)
    db.session.delete(staff)
    db.session.commit()
    return jsonify({"message": "Membre du personnel supprimé avec succès"})

# --- Routes pour les utilisateurs (Users) et l'authentification ---
@app.route("/users", methods=["POST"])
def register_user():
    """Crée un nouvel utilisateur. Utilisé par l'administrateur."""
    data = request.json
    if not data:
        return jsonify({"error": "Données manquantes"}), 400
    
    # Vérifie si l'utilisateur existe déjà par son nom d'utilisateur ou son email
    if User.query.filter(or_(User.username == data.get("username"), User.email == data.get("email"))).first():
        return jsonify({"error": "Utilisateur déjà existant"}), 400

    user = User(
        staff_id=data.get("staff_id"),
        username=data.get("username"),
        email=data.get("email"),
        password=generate_password_hash(data.get("password")),
        role=data.get("role", "operator")
    )
    db.session.add(user)
    db.session.commit()
    return jsonify({"message": "Utilisateur créé avec succès", "user": user.to_dict()}), 201

@app.route("/login", methods=["POST"])
def login_user():
    """Authentifie un utilisateur."""
    data = request.json
    if not data or "username" not in data or "password" not in data:
        return jsonify({"error": "Nom d'utilisateur et mot de passe requis"}), 400

    user = User.query.filter_by(username=data.get("username")).first()
    if not user or not check_password_hash(user.password, data.get("password")):
        return jsonify({"error": "Identifiants invalides"}), 401

    # Récupère les informations du staff pour le nom complet
    staff = Staff.query.get(user.staff_id)
    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "staff_id": user.staff_id,
        "full_name": staff.name if staff else user.username
    })

# Endpoint pour demander un compte
@app.route("/users/request-account", methods=["POST"])
def request_account():
    """Endpoint pour qu'un nouvel utilisateur demande un compte."""
    data = request.json
    if not data or "email" not in data or "name" not in data:
        return jsonify({"error": "Nom et email requis"}), 400

    email = data["email"]
    name = data["name"]
    username = data.get("username", email.split("@")[0])
    role = data.get("role", "operator")
    phone = data.get("phone", "")

    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({"message": "Utilisateur déjà existant"}), 200

    # Génère un token sécurisé
    token = serializer.dumps({
        "username": username,
        "email": email,
        "name": name,
        "role": role,
        "phone": phone
    })

    # Envoie l'email à l'administrateur
    try:
        msg = Message(
            subject="Nouvelle demande de création de compte",
            recipients=[ADMIN_EMAIL],
            body=f"""
Bonjour Administrateur,

Une nouvelle demande de création de compte utilisateur a été reçue.

Nom : {name}
Email : {email}
Nom d'utilisateur proposé : {username}
Rôle proposé : {role}

Pour créer le compte, cliquez sur le lien suivant :
http://localhost:5000/users/create-from-token?token={token}

Merci,
Système automatique Blanchisserie
"""
        )
        mail.send(msg)
        print(f"Mail envoyé à l'administrateur ({ADMIN_EMAIL})")
    except Exception as e_mail:
        return jsonify({
            "message": "Demande reçue mais échec de l'envoi du mail à l'administrateur",
            "mail_error": str(e_mail)
        }), 201

    return jsonify({"message": "Demande envoyée à l'administrateur"}), 201

# Endpoint pour créer un compte depuis le token
@app.route("/users/create-from-token", methods=["GET"])
def create_from_token():
    """Crée un utilisateur et un membre du personnel depuis un token sécurisé."""
    token = request.args.get("token")
    if not token:
        return jsonify({"error": "Token manquant"}), 400

    try:
        data = serializer.loads(token, max_age=3600)  # Token valable 1h

        username = data["username"]
        email = data["email"]
        name = data["name"]
        role = data.get("role", "operator")
        phone = data.get("phone", "")
        password = data.get("password", "monSecret123")

        if User.query.filter_by(username=username).first():
            return jsonify({"message": "Utilisateur déjà existant"}), 200

        staff = Staff.query.filter_by(email=email).first()
        if not staff:
            staff = Staff(name=name, email=email, phone=phone, role=role)
            db.session.add(staff)
            db.session.commit()

        user = User(
            staff_id=staff.id,
            username=username,
            email=email,
            password=generate_password_hash(password),
            role=role
        )
        db.session.add(user)
        db.session.commit()
        print(f"Utilisateur créé : {user.username}")

        try:
            msg_user = Message(
                subject="Votre compte Blanchisserie a été créé",
                recipients=[email],
                body=f"""
Bonjour {name},

Votre compte utilisateur sur l'application Blanchisserie a été créé !

Nom d'utilisateur : {username}
Mot de passe temporaire : {password}

Vous pouvez vous connecter directement ici : http://localhost:5173/

Nous vous recommandons de changer votre mot de passe après votre première connexion.

Merci,
L'équipe Blanchisserie
"""
            )
            mail.send(msg_user)
        except Exception as e_mail:
            print(f"Erreur lors de l'envoi du mail à l'utilisateur : {e_mail}")

        return jsonify({"message": "Compte créé avec succès", "user": user.to_dict()}), 201

    except Exception as e:
        return jsonify({"error": f"Token invalide ou expiré : {str(e)}"}), 400

# Routes CRUD supplémentaires pour les utilisateurs
@app.route("/users", methods=["GET"])
def get_users():
    """Récupère tous les utilisateurs."""
    return jsonify({"users": [u.to_dict() for u in User.query.all()]})

@app.route("/users/<int:user_id>", methods=["PUT"])
def update_user(user_id):
    """Met à jour un utilisateur existant."""
    user = User.query.get_or_404(user_id)
    data = request.json
    user.username = data.get("username", user.username)
    user.email = data.get("email", user.email)
    user.role = data.get("role", user.role)
    user.is_active = data.get("is_active", user.is_active)
    if data.get("password"):
        user.password = generate_password_hash(data["password"])
    db.session.commit()
    return jsonify({"message": "Utilisateur mis à jour", "user": user.to_dict()})

@app.route("/users/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    """Supprime un utilisateur."""
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Utilisateur supprimé avec succès"})

# --- Routes CRUD pour les commandes (Orders) ---
@app.route("/orders", methods=["GET"])
def get_orders():
    """Récupère toutes les commandes."""
    return jsonify([o.to_dict() for o in Order.query.all()])

@app.route("/orders/<int:order_id>", methods=["GET"])
def get_order(order_id):
    """Récupère une commande par son ID."""
    return jsonify(Order.query.get_or_404(order_id).to_dict())

@app.route("/orders", methods=["POST"])
def create_order():
    """Crée une nouvelle commande."""
    data = request.json
    customer_id = data.get("customer", {}).get("id")
    assigned_staff_id = data.get("assigned_staff", {}).get("id")
    if not Customer.query.get(customer_id):
        return jsonify({"error": "Client introuvable"}), 400
    if assigned_staff_id and not Staff.query.get(assigned_staff_id):
        return jsonify({"error": "Staff introuvable"}), 400

    order = Order(
        order_code=data.get("order_code"),
        customer_id=customer_id,
        status=data.get("status", "processing"),
        priority=data.get("priority", "normal"),
        pickup_date=parse(data.get("pickupDate")) if data.get("pickupDate") else None,
        delivery_date=parse(data.get("deliveryDate")) if data.get("deliveryDate") else None,
        total_amount=data.get("totalAmount", 0.0),
        assigned_staff_id=assigned_staff_id
    )
    db.session.add(order)
    db.session.commit()

    for item_data in data.get("items", []):
        item = OrderItem(
            order_id=order.id,
            type=item_data.get("type", "washing"),
            service_type=item_data.get("service_type", item_data.get("type", "washing")),
            category=item_data.get("category", ""),
            quantity=item_data.get("quantity", 0),
            price=item_data.get("price", 0.0),
            special_instructions=item_data.get("special_instructions", "")
        )
        db.session.add(item)
    db.session.commit()
    return jsonify(order.to_dict()), 201

@app.route("/orders/<int:order_id>", methods=["PUT"])
def update_order(order_id):
    """Met à jour une commande existante et ses articles."""
    order = Order.query.get_or_404(order_id)
    data = request.json

    order.order_code = data.get("order_code", order.order_code)
    order.status = data.get("status", order.status)
    order.priority = data.get("priority", order.priority)
    order.pickup_date = parse(data.get("pickupDate")) if data.get("pickupDate") else order.pickup_date
    order.delivery_date = parse(data.get("deliveryDate")) if data.get("deliveryDate") else order.delivery_date
    order.total_amount = data.get("totalAmount", order.total_amount)
    order.assigned_staff_id = data.get("assigned_staff", {}).get("id")

    # Mise à jour des articles de la commande (suppression et recréation)
    OrderItem.query.filter_by(order_id=order.id).delete()
    db.session.commit()
    for item_data in data.get("items", []):
        item = OrderItem(
            order_id=order.id,
            type=item_data.get("type", "washing"),
            service_type=item_data.get("service_type", item_data.get("type", "washing")),
            category=item_data.get("category", ""),
            quantity=item_data.get("quantity", 0),
            price=item_data.get("price", 0.0),
            special_instructions=item_data.get("special_instructions", "")
        )
        db.session.add(item)
    db.session.commit()
    return jsonify(order.to_dict())

@app.route("/orders/<int:order_id>", methods=["DELETE"])
def delete_order(order_id):
    """Supprime une commande et ses articles associés."""
    order = Order.query.get_or_404(order_id)
    db.session.delete(order)
    db.session.commit()
    return jsonify({"message": "Commande supprimée avec succès"})

# --- Routes CRUD pour les factures (Invoices) ---
@app.route("/invoices", methods=["GET"])
def get_invoices():
    """Récupère toutes les factures."""
    return jsonify([i.to_dict() for i in Invoice.query.all()])

@app.route("/invoices/<int:invoice_id>", methods=["GET"])
def get_invoice(invoice_id):
    """Récupère une facture par son ID."""
    return jsonify(Invoice.query.get_or_404(invoice_id).to_dict())

@app.route("/invoices", methods=["POST"])
def create_invoice():
    """Crée une nouvelle facture."""
    data = request.json
    invoice = Invoice(
        invoice_code=data.get("invoice_code"),
        order_id=data.get("order_id"),
        customer_id=data.get("customer_id"),
        amount=data.get("amount"),
        status=data.get("status", "pending"),
        due_date=parse(data.get("due_date")) if data.get("due_date") else None
    )
    db.session.add(invoice)
    db.session.commit()
    return jsonify(invoice.to_dict()), 201

@app.route("/invoices/<int:invoice_id>", methods=["PUT"])
def update_invoice(invoice_id):
    """Met à jour une facture existante."""
    invoice = Invoice.query.get_or_404(invoice_id)
    data = request.json
    invoice.invoice_code = data.get("invoice_code", invoice.invoice_code)
    invoice.amount = data.get("amount", invoice.amount)
    invoice.status = data.get("status", invoice.status)
    invoice.due_date = parse(data.get("due_date")) if data.get("due_date") else invoice.due_date
    invoice.paid_date = parse(data.get("paid_date")) if data.get("paid_date") else invoice.paid_date
    invoice.payment_method = data.get("payment_method", invoice.payment_method)
    db.session.commit()
    return jsonify(invoice.to_dict())

@app.route("/invoices/<int:invoice_id>", methods=["DELETE"])
def delete_invoice(invoice_id):
    """Supprime une facture."""
    invoice = Invoice.query.get_or_404(invoice_id)
    db.session.delete(invoice)
    db.session.commit()
    return jsonify({"message": "Facture supprimée avec succès"})

# --- Routes CRUD pour l'inventaire (Inventory) ---
@app.route("/inventory", methods=["GET"])
def get_inventory():
    """Récupère tous les articles de l'inventaire."""
    return jsonify([i.to_dict() for i in Inventory.query.all()])

@app.route("/inventory/<int:item_id>", methods=["GET"])
def get_inventory_item(item_id):
    """Récupère un article de l'inventaire par son ID."""
    return jsonify(Inventory.query.get_or_404(item_id).to_dict())

@app.route("/inventory", methods=["POST"])
def create_inventory_item():
    """Crée un nouvel article d'inventaire."""
    data = request.json
    item = Inventory(
        name=data.get("name"),
        category=data.get("category"),
        current_stock=data.get("current_stock"),
        min_threshold=data.get("min_threshold"),
        unit=data.get("unit"),
        price=data.get("price")
    )
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201

@app.route("/inventory/<int:item_id>", methods=["PUT"])
def update_inventory_item(item_id):
    """Met à jour un article d'inventaire existant."""
    item = Inventory.query.get_or_404(item_id)
    data = request.json
    item.name = data.get("name", item.name)
    item.category = data.get("category", item.category)
    item.current_stock = data.get("current_stock", item.current_stock)
    item.min_threshold = data.get("min_threshold", item.min_threshold)
    item.unit = data.get("unit", item.unit)
    item.price = data.get("price", item.price)
    db.session.commit()
    return jsonify(item.to_dict())

@app.route("/inventory/<int:item_id>", methods=["DELETE"])
def delete_inventory_item(item_id):
    """Supprime un article de l'inventaire."""
    item = Inventory.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Article d'inventaire supprimé avec succès"})

# ------------------------------
# Lancement du serveur
# ------------------------------
if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)
    print("Serveur démarré sur http://localhost:5000")
