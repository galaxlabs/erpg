"""Server-side module management for ERPGalaxy.

This provides a simple API for enabling/disabling ERPGalaxy module apps at
runtime (install/uninstall). Keep it minimal and System Manager only.
"""

from __future__ import annotations

import frappe

from erpg.install import DEFAULT_MODULE_APPS


def _only_system_manager() -> None:
    frappe.only_for("System Manager")


@frappe.whitelist()
def get_module_apps() -> list[dict]:
    """Return ERPGalaxy module apps and their install status."""

    _only_system_manager()

    installed = set(frappe.get_installed_apps(_ensure_on_bench=True))
    all_apps = set(frappe.get_all_apps())

    out: list[dict] = []
    for app in DEFAULT_MODULE_APPS:
        out.append(
            {
                "app": app,
                "available_on_bench": app in all_apps,
                "installed": app in installed,
            }
        )
    return out


@frappe.whitelist()
def install_modules(apps: list[str]) -> dict:
    """Install one or more module apps on the current site."""

    _only_system_manager()

    from frappe.installer import install_app

    all_apps = set(frappe.get_all_apps())
    installed = set(frappe.get_installed_apps(_ensure_on_bench=True))

    installed_now: list[str] = []
    skipped: dict[str, str] = {}

    for app in apps:
        if app not in all_apps:
            skipped[app] = "not_on_bench"
            continue
        if app in installed:
            skipped[app] = "already_installed"
            continue
        install_app(app, verbose=False)
        installed_now.append(app)

    return {"installed": installed_now, "skipped": skipped}


@frappe.whitelist()
def uninstall_modules(apps: list[str], *, force: int = 0) -> dict:
    """Uninstall one or more module apps from the current site."""

    _only_system_manager()

    from frappe.installer import remove_app

    installed = set(frappe.get_installed_apps(_ensure_on_bench=True))

    removed_now: list[str] = []
    skipped: dict[str, str] = {}

    for app in apps:
        if app not in installed:
            skipped[app] = "not_installed"
            continue

        # yes=True avoids interactive confirmation in server context.
        remove_app(app_name=app, yes=True, force=bool(force))
        removed_now.append(app)

    return {"removed": removed_now, "skipped": skipped}
