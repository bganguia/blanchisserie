from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

# ------------------------------
# Customer
# ------------------------------
class Customer(db.Model):
    __tablename__ = "customers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(255))

    orders = db.relationship("Order", backref="customer", cascade="all, delete-orphan")
    invoices = db.relationship("Invoice", backref="customer", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address
        }


# ------------------------------
# Staff
# ------------------------------
class Staff(db.Model):
    __tablename__ = "staff"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(50))
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)

    orders_assigned = db.relationship("Order", backref="assigned_staff", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role,
            "email": self.email,
            "phone": self.phone,
            "isActive": self.is_active
        }


# ------------------------------
# Order & OrderItem
# ------------------------------
class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_code = db.Column(db.String(20), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)
    status = db.Column(db.String(20), default="processing")
    priority = db.Column(db.String(20), default="normal")
    pickup_date = db.Column(db.DateTime)
    delivery_date = db.Column(db.DateTime)
    total_amount = db.Column(db.Float, default=0.0)
    assigned_staff_id = db.Column(db.Integer, db.ForeignKey("staff.id"))

    items = db.relationship("OrderItem", backref="order", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "orderCode": self.order_code,
            "customerId": self.customer_id,
            "customer": self.customer.to_dict() if self.customer else None,
            "status": self.status,
            "priority": self.priority,
            "pickupDate": self.pickup_date.isoformat() if self.pickup_date else None,
            "deliveryDate": self.delivery_date.isoformat() if self.delivery_date else None,
            "totalAmount": self.total_amount,
            "assignedStaffId": self.assigned_staff_id,
            "assignedStaff": self.assigned_staff.to_dict() if self.assigned_staff else None,
            "items": [item.to_dict() for item in self.items]
        }


class OrderItem(db.Model):
    __tablename__ = "orderitems"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False)
    type = db.Column(db.Enum("washing", "ironing", "dry-cleaning"), nullable=False)
    category = db.Column(db.String(50))
    quantity = db.Column(db.Integer, default=0)
    price = db.Column(db.Float, default=0.0)
    special_instructions = db.Column(db.Text)

    def to_dict(self):
        return {
            "id": self.id,
            "orderId": self.order_id,
            "type": self.type,
            "category": self.category,
            "quantity": self.quantity,
            "price": self.price,
            "specialInstructions": self.special_instructions
        }


# ------------------------------
# Inventory
# ------------------------------
class Inventory(db.Model):
    __tablename__ = "inventory"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.Enum("detergent", "fabric-softener", "packaging", "equipment"), nullable=False)
    current_stock = db.Column(db.Integer, default=0)
    min_threshold = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(20), nullable=False)
    price = db.Column(db.Float, default=0.0)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "currentStock": self.current_stock,
            "minThreshold": self.min_threshold,
            "unit": self.unit,
            "price": self.price
        }


# ------------------------------
# Invoice
# ------------------------------
class Invoice(db.Model):
    __tablename__ = "invoices"

    id = db.Column(db.Integer, primary_key=True)
    invoice_code = db.Column(db.String(20), nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)
    amount = db.Column(db.Float, default=0.0)
    status = db.Column(db.Enum('pending', 'paid'), default='pending')
    due_date = db.Column(db.DateTime)
    paid_date = db.Column(db.DateTime)
    payment_method = db.Column(db.String(50))

    order = db.relationship("Order", backref="invoice")
    customer = db.relationship("Customer", backref="invoices")   # 🔹 Ajout ici

    def to_dict(self):
        return {
            "id": self.id,
            "amount": float(self.amount) if self.amount else 0.0,
            "invoiceCode": self.invoice_code,
            "orderId": self.order_id,
            "customerId": self.customer_id,
            "totalAmount": float(self.amount) if self.amount else 0.0,
            "status": self.status,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "paidDate": self.paid_date.isoformat() if self.paid_date else None,
            "paymentMethod": self.payment_method,
            "order": self.order.to_dict() if self.order else None,
            "customer": self.customer.to_dict() if self.customer else None   # 🔹 Maintenant dispo
        }
# ------------------------------
# Payment   