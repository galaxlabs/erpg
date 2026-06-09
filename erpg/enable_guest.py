import frappe
frappe.db.set_value("User", "Guest", "enabled", 1)
frappe.db.commit()
print("Guest enabled")
