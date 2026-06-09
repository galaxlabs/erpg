import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import ModulesManager from "@/pages/ModulesManager";
import HomeWorkspace from "@/pages/HomeWorkspace";
import AccountingDashboard from "@/pages/AccountingDashboard";
import Accounting from "@/pages/Accounting";
import Sales from "@/pages/Sales";
import Expenses from "@/pages/Expenses";
import Settings from "@/pages/Settings";
import CompanyPage from "@/pages/CompanyPage";
import BranchPage from "@/pages/BranchPage";
import AccountPage from "@/pages/AccountPage";
import JournalEntryPage from "@/pages/JournalEntryPage";
import ModulesPage from "@/pages/ModulesPage";

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workspace" element={<HomeWorkspace />} />
          <Route path="/modules" element={<ModulesPage />} />
          <Route path="/modules/manager" element={<ModulesManager />} />
          <Route path="/accounting" element={<AccountingDashboard />} />
          <Route path="/accounting/tabs" element={<Accounting />} />
          <Route path="/accounting/accounts" element={<AccountPage />} />
          <Route path="/accounting/journal-entries" element={<JournalEntryPage />} />
          <Route path="/sales/*" element={<Sales />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/companies" element={<CompanyPage />} />
          <Route path="/branches" element={<BranchPage />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
