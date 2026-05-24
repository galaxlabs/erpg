"""ERPG installer hooks.

ERPG is the base 'ERPGalaxy' app. It can optionally install ERPGalaxy module apps
(Accounting, Sales, etc.) during setup.

This file is intentionally small and side-effect free beyond the explicit
installation actions.
"""

from __future__ import annotations

from typing import Iterable

import frappe


DEFAULT_MODULE_APPS: tuple[str, ...] = (
    "accounting",
    "sales",
    "expenses",
    "payments",
    "geo",
)


def _get_skip_apps() -> set[str]:
    # Site config override, e.g. in site_config.json:
    # {
    #   "erpg_skip_install_apps": ["payments"]
    # }
    skip = frappe.conf.get("erpg_skip_install_apps") or []
    if isinstance(skip, str):
        skip = [s.strip() for s in skip.split(",") if s.strip()]
    return set(skip)


def _iter_installable(apps: Iterable[str]) -> list[str]:
    all_apps = set(frappe.get_all_apps())
    installed = set(frappe.get_installed_apps(_ensure_on_bench=True))
    skip = _get_skip_apps()

    out: list[str] = []
    for app in apps:
        if app in skip:
            continue
        if app not in all_apps:
            continue
        if app in installed:
            continue
        out.append(app)
    return out


def after_install() -> None:
    """Auto-install ERPGalaxy module apps after ERPG is installed.

    Behavior is controlled by site_config.json key `erpg_skip_install_apps`.
    """

    apps_to_install = _iter_installable(DEFAULT_MODULE_APPS)
    if not apps_to_install:
        return

    # Import inside the hook to avoid import-time side effects.
    from frappe.installer import install_app

    for app in apps_to_install:
        install_app(app, verbose=False)
