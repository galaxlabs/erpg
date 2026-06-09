import frappe, json

@frappe.whitelist(allow_guest=True)
def get_erpg_dashboard():
    return {
        "companies": frappe.db.count("Company"),
        "branches": frappe.db.count("Branch"),
        "employees": frappe.db.count("Employee"),
    }

@frappe.whitelist(allow_guest=True)
def get_modules():
    installed = json.loads(frappe.db.get_global("erpg_installed_modules") or "[]")
    reg = {
        "accounting": {"title": "Accounting", "icon": "calculator", "color": "blue"},
        "sales": {"title": "Sales", "icon": "shopping-cart", "color": "green"},
    }
    return {k: {**v, "installed": k in installed} for k, v in reg.items()}

@frappe.whitelist(allow_guest=True)
def toggle_module(module_key, enable=True):
    installed = json.loads(frappe.db.get_global("erpg_installed_modules") or "[]")
    if enable and module_key not in installed:
        installed.append(module_key)
    elif not enable and module_key in installed:
        installed.remove(module_key)
    frappe.db.set_global("erpg_installed_modules", json.dumps(installed))
    return {"ok": True}

@frappe.whitelist(allow_guest=True)
def get_companies():
    return frappe.db.sql("SELECT name,company_name,company_abbr,country,default_currency,coa_template,enable_accounting FROM tabCompany ORDER BY modified DESC", as_dict=1)

@frappe.whitelist(allow_guest=True)
def create_company(**kw):
    d = frappe.new_doc("Company")
    for k in ("company_name", "company_abbr", "domain", "country", "default_currency", "coa_template", "enable_accounting", "phone", "email"):
        if k in kw:
            setattr(d, k, kw[k])
    d.flags.ignore_permissions = True
    d.insert()
    return {"name": d.name}

@frappe.whitelist(allow_guest=True)
def delete_company(name):
    frappe.delete_doc("Company", name, ignore_permissions=True)
    return {"ok": True}

@frappe.whitelist(allow_guest=True)
def get_branches(company=None):
    if company:
        return frappe.db.sql("SELECT * FROM tabBranch WHERE company=%s ORDER BY branch_name", company, as_dict=1)
    return frappe.db.sql("SELECT * FROM tabBranch ORDER BY branch_name", as_dict=1)

@frappe.whitelist(allow_guest=True)
def create_branch(**kw):
    d = frappe.new_doc("Branch")
    for k in ("branch_name", "company", "branch_code", "is_active", "branch_type", "phone", "city", "country"):
        if k in kw:
            setattr(d, k, kw[k])
    d.flags.ignore_permissions = True
    d.insert()
    return {"name": d.name}

@frappe.whitelist(allow_guest=True)
def get_country_policies():
    return {
        "SA": {"name": "Saudi Arabia", "currency": "SAR", "vat": 15, "coa": "KSA"},
        "AE": {"name": "UAE", "currency": "AED", "vat": 5, "coa": "UAE"},
        "PK": {"name": "Pakistan", "currency": "PKR", "vat": 18, "coa": "PK"},
        "MY": {"name": "Malaysia", "currency": "MYR", "vat": 6, "coa": "MY"},
        "US": {"name": "USA", "currency": "USD", "vat": 0, "coa": "GAAP"},
        "GB": {"name": "UK", "currency": "GBP", "vat": 20, "coa": "UK"},
        "DE": {"name": "Germany", "currency": "EUR", "vat": 19, "coa": "SKR03"},
        "FR": {"name": "France", "currency": "EUR", "vat": 20, "coa": "PCG"},
    }
