import frappe, json

DT_DIR = '/home/dg/db-b/apps/erpg/erpg/doctype'

def create_child_dt():
    """Create Company User child table doctype"""
    if frappe.db.exists('DocType', 'Company User'):
        print('Company User already exists, skipping')
        return
    
    doc = frappe.new_doc('DocType')
    doc.name = 'Company User'
    doc.module = 'ERPGalaxy'
    doc.istable = 1
    doc.custom = 0
    fields = [
        {'fieldname': 'user', 'label': 'User', 'fieldtype': 'Link', 'options': 'User', 'reqd': 1, 'in_list_view': 1},
        {'fieldname': 'role', 'label': 'Role', 'fieldtype': 'Link', 'options': 'Role', 'in_list_view': 1},
        {'fieldname': 'is_active', 'label': 'Active', 'fieldtype': 'Check', 'default': 1},
    ]
    for f in fields:
        doc.append('fields', f)
    doc.flags.ignore_permissions = True
    doc.insert()
    print('Created Company User child doctype')

def create_company_dt():
    """Create Company doctype with all fields"""
    for t in ['Company', 'Branch']:
        if frappe.db.exists('DocType', t):
            print(f'{t} still exists, cannot proceed')
            return
    
    create_child_dt()
    
    # Create Company
    doc = frappe.new_doc('DocType')
    doc.name = 'Company'
    doc.module = 'ERPGalaxy'
    doc.custom = 0
    doc.istable = 0
    doc.autoname = 'field:company_name'
    doc.search_fields = 'company_name,company_abbr'
    doc.sort_field = 'modified'
    doc.sort_order = 'DESC'
    doc.track_changes = 1
    doc.quick_entry = 1
    
    fields = [
        {'fieldname': 'company_name', 'fieldtype': 'Data', 'label': 'Company Name', 'reqd': 1, 'unique': 1, 'in_list_view': 1},
        {'fieldname': 'company_abbr', 'fieldtype': 'Data', 'label': 'Abbreviation', 'reqd': 1},
        {'fieldname': 'domain', 'fieldtype': 'Select', 'label': 'Domain', 'options': '\nTransportation\nRetail\nServices\nManufacturing\nHealthcare\nEducation\nGovernment\nNon-Profit'},
        {'fieldname': 'country', 'fieldtype': 'Link', 'label': 'Country', 'options': 'Country'},
        {'fieldname': 'column_break_4', 'fieldtype': 'Column Break'},
        {'fieldname': 'default_currency', 'fieldtype': 'Link', 'label': 'Default Currency', 'options': 'Currency'},
        {'fieldname': 'language', 'fieldtype': 'Link', 'label': 'Language', 'options': 'Language'},
        {'fieldname': 'time_zone', 'fieldtype': 'Select', 'label': 'Time Zone', 'options': '\nUTC\nAsia/Riyadh\nAsia/Dubai\nAsia/Karachi\nAsia/Kolkata'},
        {'fieldname': 'section_accounting', 'fieldtype': 'Section Break', 'label': 'Accounting Settings'},
        {'fieldname': 'coa_template', 'fieldtype': 'Select', 'label': 'COA Template', 'options': '\nGAAP\nIFRS\nUK\nSKR03\nPCG\nKSA\nNGO\nPK\nMY\nUAE'},
        {'fieldname': 'fiscal_year_start', 'fieldtype': 'Date', 'label': 'Fiscal Year Start'},
        {'fieldname': 'fiscal_year_end', 'fieldtype': 'Date', 'label': 'Fiscal Year End'},
        {'fieldname': 'column_break_accounting', 'fieldtype': 'Column Break'},
        {'fieldname': 'enable_accounting', 'fieldtype': 'Check', 'label': 'Enable Accounting', 'default': 1},
        {'fieldname': 'default_fiscal_year', 'fieldtype': 'Link', 'label': 'Default Fiscal Year', 'options': 'Fiscal Year'},
        {'fieldname': 'section_address', 'fieldtype': 'Section Break', 'label': 'Contact'},
        {'fieldname': 'address', 'fieldtype': 'Small Text', 'label': 'Address'},
        {'fieldname': 'phone', 'fieldtype': 'Data', 'label': 'Phone'},
        {'fieldname': 'email', 'fieldtype': 'Data', 'label': 'Email'},
        {'fieldname': 'website', 'fieldtype': 'Data', 'label': 'Website'},
        {'fieldname': 'section_users', 'fieldtype': 'Section Break', 'label': 'User Access'},
        {'fieldname': 'users', 'fieldtype': 'Table', 'label': 'Company Users', 'options': 'Company User'},
    ]
    for f in fields:
        doc.append('fields', f)
    
    for p in [
        {'role': 'System Manager', 'read': 1, 'write': 1, 'create': 1, 'delete': 1},
        {'role': 'ERPG Admin', 'read': 1, 'write': 1, 'create': 1, 'delete': 1},
        {'role': 'ERPG Accounts Manager', 'read': 1, 'write': 1},
        {'role': 'ERPG User', 'read': 1},
    ]:
        doc.append('permissions', p)
    doc.flags.ignore_permissions = True
    doc.insert()
    print(f'Created Company doctype with {len(fields)} fields')

    # Create Branch
    doc2 = frappe.new_doc('DocType')
    doc2.name = 'Branch'
    doc2.module = 'ERPGalaxy'
    doc2.custom = 0
    doc2.istable = 0
    doc2.autoname = 'field:branch_name'
    doc2.search_fields = 'branch_name,branch_code'
    
    fields2 = [
        {'fieldname': 'branch_name', 'fieldtype': 'Data', 'label': 'Branch Name', 'reqd': 1, 'unique': 1, 'in_list_view': 1},
        {'fieldname': 'company', 'fieldtype': 'Link', 'label': 'Company', 'options': 'Company', 'reqd': 1, 'in_list_view': 1},
        {'fieldname': 'branch_code', 'fieldtype': 'Data', 'label': 'Branch Code', 'in_list_view': 1},
        {'fieldname': 'is_active', 'fieldtype': 'Check', 'label': 'Active', 'default': 1},
        {'fieldname': 'column_break_2', 'fieldtype': 'Column Break'},
        {'fieldname': 'branch_type', 'fieldtype': 'Select', 'label': 'Branch Type', 'options': '\nHead Office\nRegional Office\nBranch\nWarehouse\nShowroom'},
        {'fieldname': 'manager', 'fieldtype': 'Link', 'label': 'Manager', 'options': 'Employee'},
        {'fieldname': 'phone', 'fieldtype': 'Data', 'label': 'Phone'},
        {'fieldname': 'section_address', 'fieldtype': 'Section Break', 'label': 'Address'},
        {'fieldname': 'address', 'fieldtype': 'Small Text', 'label': 'Address'},
        {'fieldname': 'email', 'fieldtype': 'Data', 'label': 'Email'},
        {'fieldname': 'city', 'fieldtype': 'Data', 'label': 'City'},
        {'fieldname': 'country', 'fieldtype': 'Link', 'label': 'Country', 'options': 'Country'},
    ]
    for f in fields2:
        doc2.append('fields', f)
    
    for p in [
        {'role': 'System Manager', 'read': 1, 'write': 1, 'create': 1, 'delete': 1},
        {'role': 'ERPG Admin', 'read': 1, 'write': 1, 'create': 1, 'delete': 1},
        {'role': 'ERPG User', 'read': 1},
    ]:
        doc2.append('permissions', p)
    doc2.flags.ignore_permissions = True
    doc2.insert()
    print(f'Created Branch doctype with {len(fields2)} fields')

    # Verify
    for dt in ['Company', 'Branch', 'Company User']:
        exists = frappe.db.exists('DocType', dt)
        fcount = frappe.db.sql("SELECT COUNT(*) FROM tabDocField WHERE parent=%s", dt)[0][0]
        print(f'{dt}: exists={bool(exists)}, fields={fcount}')

create_company_dt()
