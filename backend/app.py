from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from dateutil.parser import parse
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import or_

# ------------------------------
# Configuration
# ------------------------------
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = "mysql+pymysql://root:@localhost/blanchisserie"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
CORS(app, resources={r"/*": {"origins": "*"}})

# ------------------------------
# Modèles
# ------------------------------
class Customer(db.Model):
    __tablename__ = "customers"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    orders = db.relationship("Order", backref="customer", lazy=True)
    invoices = db.relationship("Invoice", backref="customer", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

class Staff(db.Model):
    __tablename__ = "staff"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.Enum('manager','operator','driver'), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)

    orders = db.relationship("Order", backref="staff", lazy=True)
    users = db.relationship("User", backref="staff_member", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role,
            "email": self.email,
            "phone": self.phone,
            "is_active": self.is_active
        }

class User(db.Model):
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

    items = db.relationship("OrderItem", backref="order", lazy=True, cascade="all, delete-orphan")
    invoices = db.relationship("Invoice", backref="order", lazy=True)

    def to_dict(self):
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
    __tablename__ = "inventory"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.Enum('detergent','fabric-softener','packaging','equipment'), nullable=False)
    current_stock = db.Column(db.Integer, default=0)
    min_threshold = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(20))
    price = db.Column(db.Numeric(10,2), default=0.0)

    def to_dict(self):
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
# Routes
# ------------------------------
@app.route("/")
def home():
    return "Bienvenue sur l'application Blanchisserie !"

# --- Customers CRUD ---
@app.route("/customers", methods=["GET"])
def get_customers():
    return jsonify([c.to_dict() for c in Customer.query.all()])

@app.route("/customers/<int:customer_id>", methods=["GET"])
def get_customer(customer_id):
    return jsonify(Customer.query.get_or_404(customer_id).to_dict())

@app.route("/customers", methods=["POST"])
def create_customer():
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
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()
    return jsonify({"message": "Client supprimé avec succès"})

# --- Staff CRUD ---
@app.route("/staff", methods=["GET"])
def get_staff():
    return jsonify([s.to_dict() for s in Staff.query.all()])

# --- Users CRUD et Auth ---

# Enregistrement d'un utilisateur
@app.route("/users", methods=["POST"])
def register_user():
    data = request.json
    if not data:
        return jsonify({"error": "Données manquantes"}), 400

    # Vérifier si username ou email existe déjà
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

# Connexion utilisateur
@app.route("/login", methods=["POST"])
def login_user():
    data = request.json
    if not data or "username" not in data or "password" not in data:
        return jsonify({"error": "Nom d'utilisateur et mot de passe requis"}), 400

    # Chercher l'utilisateur par username
    user = User.query.filter_by(username=data.get("username")).first()
    if not user:
        return jsonify({"error": "Identifiants invalides"}), 401

    # Vérifier le mot de passe
    if not check_password_hash(user.password, data.get("password")):
        return jsonify({"error": "Identifiants invalides"}), 401

    # Récupérer le staff lié
    staff = Staff.query.get(user.staff_id)

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "staff_id": user.staff_id,
        "full_name": staff.name if staff else user.username  # ✅ nom complet depuis staff
    })


# Récupérer l'utilisateur courant via username
@app.route("/me", methods=["GET"])
def get_current_user():
    username = request.args.get("username")
    if not username:
        return jsonify({"error": "Paramètre 'username' manquant"}), 400

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"error": "Utilisateur introuvable"}), 404

    return jsonify({"user": user.to_dict()})

# Liste de tous les utilisateurs
@app.route("/users", methods=["GET"])
def get_users():
    users = [u.to_dict() for u in User.query.all()]
    return jsonify({"users": users})

# Mise à jour utilisateur
@app.route("/users/<int:user_id>", methods=["PUT"])
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json

    user.username = data.get("username", user.username)
    user.email = data.get("email", user.email)
    user.role = data.get("role", user.role)
    user.is_active = data.get("is_active", user.is_active)

    # Modifier le mot de passe si fourni
    if data.get("password"):
        user.password = generate_password_hash(data["password"])

    db.session.commit()
    return jsonify({"message": "Utilisateur mis à jour", "user": user.to_dict()})

# Suppression utilisateur
@app.route("/users/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Utilisateur supprimé avec succès"})


# --- Orders CRUD ---
@app.route("/orders", methods=["GET"])
def get_orders():
    return jsonify([o.to_dict() for o in Order.query.all()])

@app.route("/orders/<int:order_id>", methods=["GET"])
def get_order(order_id):
    return jsonify(Order.query.get_or_404(order_id).to_dict())

@app.route("/orders", methods=["POST"])
def create_order():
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
    order = Order.query.get_or_404(order_id)
    data = request.json
    order.status = data.get("status", order.status)
    order.priority = data.get("priority", order.priority)
    order.pickup_date = parse(data.get("pickupDate")) if data.get("pickupDate") else order.pickup_date
    order.delivery_date = parse(data.get("deliveryDate")) if data.get("deliveryDate") else order.delivery_date
    order.total_amount = data.get("totalAmount", order.total_amount)
    assigned_staff_id = data.get("assigned_staff", {}).get("id")
    if assigned_staff_id:
        staff_member = Staff.query.get(assigned_staff_id)
        if not staff_member:
            return jsonify({"error": "Staff introuvable"}), 400
        order.assigned_staff_id = assigned_staff_id
    if "items" in data:
        OrderItem.query.filter_by(order_id=order.id).delete()
        for item_data in data["items"]:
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
    order = Order.query.get_or_404(order_id)
    db.session.delete(order)
    db.session.commit()
    return jsonify({"message": "Commande supprimée avec succès"})

# --- Inventory CRUD ---
@app.route("/inventory", methods=["GET"])
def get_inventory():
    return jsonify([i.to_dict() for i in Inventory.query.all()])

@app.route("/inventory/<int:item_id>", methods=["GET"])
def get_inventory_item(item_id):
    return jsonify(Inventory.query.get_or_404(item_id).to_dict())

@app.route("/inventory", methods=["POST"])
def create_inventory_item():
    data = request.json
    item = Inventory(
        name=data.get("name"),
        category=data.get("category"),
        current_stock=data.get("current_stock", 0),
        min_threshold=data.get("min_threshold", 0),
        unit=data.get("unit"),
        price=data.get("price", 0.0)
    )
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201

@app.route("/inventory/<int:item_id>", methods=["PUT"])
def update_inventory_item(item_id):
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
    item = Inventory.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Article d'inventaire supprimé avec succès"})

# --- Invoices CRUD ---
@app.route("/invoices", methods=["GET"])
def get_invoices():
    return jsonify([i.to_dict() for i in Invoice.query.all()])

@app.route("/invoices/<int:invoice_id>", methods=["GET"])
def get_invoice(invoice_id):
    return jsonify(Invoice.query.get_or_404(invoice_id).to_dict())

@app.route("/invoices", methods=["POST"])
def create_invoice():
    data = request.json
    order_id = data.get("order", {}).get("id")
    customer_id = data.get("customer", {}).get("id")
    if not Order.query.get(order_id):
        return jsonify({"error": "Commande introuvable"}), 400
    if not Customer.query.get(customer_id):
        return jsonify({"error": "Client introuvable"}), 400

    invoice = Invoice(
        invoice_code=data.get("invoice_code"),
        order_id=order_id,
        customer_id=customer_id,
        amount=data.get("amount", 0.0),
        status=data.get("status", "pending"),
        due_date=parse(data.get("dueDate")) if data.get("dueDate") else None,
        paid_date=parse(data.get("paidDate")) if data.get("paidDate") else None,
        payment_method=data.get("payment_method")
    )
    db.session.add(invoice)
    db.session.commit()
    return jsonify(invoice.to_dict()), 201

@app.route("/invoices/<int:invoice_id>", methods=["PUT"])
def update_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    data = request.json
    invoice.amount = data.get("amount", invoice.amount)
    invoice.status = data.get("status", invoice.status)
    invoice.due_date = parse(data.get("dueDate")) if data.get("dueDate") else invoice.due_date
    invoice.paid_date = parse(data.get("paidDate")) if data.get("paidDate") else invoice.paid_date
    invoice.payment_method = data.get("payment_method", invoice.payment_method)
    db.session.commit()
    return jsonify(invoice.to_dict())

@app.route("/invoices/<int:invoice_id>", methods=["DELETE"])
def delete_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    db.session.delete(invoice)
    db.session.commit()
    return jsonify({"message": "Facture supprimée avec succès"})

# ------------------------------
# Lancement
# ------------------------------
if __name__ == "__main__":
    with app.app_context():
        db.create_all()   # ✅ création des tables dans le contexte Flask
    
    app.run(debug=True)
    print("Serveur démarré sur http://localhost:5000")