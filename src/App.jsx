import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Search, 
  Wallet, 
  TrendingDown, 
  Calendar, 
  CreditCard, 
  Package, 
  Users, 
  Filter, 
  Trash2, 
  Save, 
  X, 
  PieChart, 
  Settings, 
  LogOut, 
  Menu, 
  Receipt, 
  Wrench, 
  Truck, 
  FileText, 
  Upload, 
  AlertCircle, 
  Shield, 
  ShieldOff, 
  Edit, 
  FilePlus, 
  Image as ImageIcon,
  Eye,
  Info,
  Store, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Phone, 
  Mail,
  User, 
  Briefcase, 
  UserCog, 
  Key,     
  QrCode,
  AlertTriangle,
  ClipboardList,
  Activity,
  AlertOctagon,
  Timer,
  Clock,
  Check,
  Building,
  BarChart3,
  FileBarChart,
  TrendingUp,
  Globe,
  ExternalLink,
  Sparkles,
  Loader2,
  Database
} from 'lucide-react';

// --- CONFIGURAÇÃO GEMINI API ---
const apiKey = ""; // A chave será injetada automaticamente pelo ambiente

// Função genérica para chamar o Gemini
const callGeminiAPI = async (prompt) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    
    if (!response.ok) throw new Error('Falha na API Gemini');
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Não foi possível gerar a resposta.";
  } catch (error) {
    console.error("Erro ao chamar Gemini:", error);
    return "Erro ao consultar a IA. Tente novamente mais tarde.";
  }
};

// --- FUNÇÕES AUXILIARES GLOBAIS ---
const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  try {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  } catch (e) {
    return dateString;
  }
};

// Função para simular ou abrir arquivo real
const handleOpenFile = (file) => {
  if (!file) return;
  if (typeof file === 'string' && (file.startsWith('http') || file.startsWith('blob:'))) {
    window.open(file, '_blank');
  } else {
    alert(`Visualização simulada do arquivo: "${file}"\n\n(Em produção, este arquivo seria baixado do servidor)`);
  }
};

// --- DADOS INICIAIS (LIMPOS) ---
const initialData = [];
const initialMaintenanceData = [];
const initialAvariasData = [];
const initialFleetData = [];
const initialWorkshopData = [];
const initialEmployeeData = [];
const initialDriversData = [];
const initialSuppliersData = [];

// Listas de Apoio (Mantidas para funcionamento dos dropdowns)
const accountsList = ["Conta Vitor", "Conta Wallace", "Conta Paulo", "Conta André", "Conta João", "Cartão Corporativo"];
const carParts = ["Para-choque Dianteiro", "Para-choque Traseiro", "Lateral Esquerda", "Lateral Direita", "Farol", "Retrovisor", "Vidros", "Pneus", "Motor", "Interior", "Outros"];
const supplierCategories = ["Peças", "Combustível", "Serviços", "Seguros", "Impostos/Taxas", "Aluguel", "Outros"];

export default function BrummieLinesDashboard() {
  const [currentView, setCurrentView] = useState("overview"); 
  const [maintenanceSubView, setMaintenanceSubView] = useState("services");

  // --- Estados de Dados ---
  const [expenses, setExpenses] = useState(initialData);
  const [maintenanceList, setMaintenanceList] = useState(initialMaintenanceData);
  const [avariasList, setAvariasList] = useState(initialAvariasData);
  const [fleetData, setFleetData] = useState(initialFleetData);
  const [workshopData, setWorkshopData] = useState(initialWorkshopData);
  const [employeeData, setEmployeeData] = useState(initialEmployeeData);
  const [driversData, setDriversData] = useState(initialDriversData);
  const [suppliersData, setSuppliersData] = useState(initialSuppliersData);
  const [companySettings, setCompanySettings] = useState({ name: "Brummie Lines", cnpj: "", address: "", email: "", phone: "" });

  // --- Filtros ---
  const [filterText, setFilterText] = useState("");
  const [filterAccount, setFilterAccount] = useState("Todos");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [maintFilterText, setMaintFilterText] = useState("");
  const [maintStartDate, setMaintStartDate] = useState("");
  const [maintEndDate, setMaintEndDate] = useState("");

  // --- Modais (Visibilidade) ---
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isMaintenanceFormOpen, setIsMaintenanceFormOpen] = useState(false);
  const [isAvariaFormOpen, setIsAvariaFormOpen] = useState(false);
  const [isVehicleFormOpen, setIsVehicleFormOpen] = useState(false);
  const [isWorkshopFormOpen, setIsWorkshopFormOpen] = useState(false);
  const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState(false);
  const [isDriverFormOpen, setIsDriverFormOpen] = useState(false);
  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);

  // --- Estados de IA ---
  const [isAnalyzingReports, setIsAnalyzingReports] = useState(false);
  const [aiReportAnalysis, setAiReportAnalysis] = useState("");
  const [isAnalyzingDiagnosis, setIsAnalyzingDiagnosis] = useState(false);

  // --- Modais (Seleção para Visualização) ---
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [selectedMaintenance, setSelectedMaintenance] = useState(null);
  const [selectedAvaria, setSelectedAvaria] = useState(null);
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // --- IDs para Edição ---
  const [editingExpenseId, setEditingExpenseId] = useState(null); 
  const [editingMaintenanceId, setEditingMaintenanceId] = useState(null); 
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [editingWorkshopId, setEditingWorkshopId] = useState(null); 
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [editingDriverId, setEditingDriverId] = useState(null);
  const [editingAvariaId, setEditingAvariaId] = useState(null);
  const [editingSupplierId, setEditingSupplierId] = useState(null);

  // --- Form Data States ---
  const [formData, setFormData] = useState({ item: "", supplier: "", quantity: 1, unitPrice: 0, date: new Date().toISOString().split('T')[0], account: accountsList[0], fileName: null });
  const [maintenanceFormData, setMaintenanceFormData] = useState({ vehicle: "", plate: "", date: new Date().toISOString().split('T')[0], service: "", kmCurrent: "", kmNext: "", cost: "", workshop: "", observation: "", fileName: null, isStopped: false, returnDate: "" });
  const [avariaFormData, setAvariaFormData] = useState({ driver: "", osNumber: "", carPart: "", date: new Date().toISOString().split('T')[0], cost: "", observation: "", file: null, vehicle: "", plate: "", status: "Pendente" });
  const [vehicleFormData, setVehicleFormData] = useState({ brand: "", model: "", plate: "", color: "", isArmored: false, chassis: "", renavam: "", docFile: null, image: null, status: "Operacional" });
  const [workshopFormData, setWorkshopFormData] = useState({ name: "", address: "", contact: "", phone: "", email: "", isPartner: false, observation: "" });
  const [employeeFormData, setEmployeeFormData] = useState({ name: "", birthDate: "", role: "", department: "", admissionDate: "", employeeId: "", photo: null, phone: "", pixKey: "" });
  const [driverFormData, setDriverFormData] = useState({ name: "", birthDate: "", phone: "", cnhNumber: "", cnhCategory: "", matricula: "", fuelPassword: "", pixKey: "", photo: null, docFile: null, isBilingual: false, languages: "" });
  const [supplierFormData, setSupplierFormData] = useState({ name: "", docType: "CNPJ", document: "", category: "Outros", contact: "", phone: "", email: "", address: "" });

  const formTotal = (Number(formData.quantity) || 0) * (Number(formData.unitPrice) || 0);

  // --- Cálculos ---
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const matchesText = (expense.item || "").toLowerCase().includes(filterText.toLowerCase()) || (expense.supplier || "").toLowerCase().includes(filterText.toLowerCase());
      const matchesAccount = filterAccount === "Todos" || expense.account === filterAccount;
      const expenseDate = new Date(expense.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      let matchesDate = true;
      if (start && end) matchesDate = expenseDate >= start && expenseDate <= end;
      else if (start) matchesDate = expenseDate >= start;
      else if (end) matchesDate = expenseDate <= end;
      return matchesText && matchesAccount && matchesDate;
    });
  }, [expenses, filterText, filterAccount, startDate, endDate]);

  const totalSpent = filteredExpenses.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  const totalTransactions = filteredExpenses.length;
  
  const expensesByAccount = useMemo(() => {
    const group = {};
    filteredExpenses.forEach(e => { if (!group[e.account]) group[e.account] = 0; group[e.account] += (Number(e.total) || 0); });
    return Object.entries(group).sort((a, b) => b[1] - a[1]);
  }, [filteredExpenses]);

  const filteredMaintenance = useMemo(() => {
    return maintenanceList.filter(record => {
      const matchesText = (record.vehicle || "").toLowerCase().includes(maintFilterText.toLowerCase()) || (record.plate || "").toLowerCase().includes(maintFilterText.toLowerCase()) || (record.workshop || "").toLowerCase().includes(maintFilterText.toLowerCase());
      const recordDate = new Date(record.date);
      const start = maintStartDate ? new Date(maintStartDate) : null;
      const end = maintEndDate ? new Date(maintEndDate) : null;
      let matchesDate = true;
      if (start && end) matchesDate = recordDate >= start && recordDate <= end;
      else if (start) matchesDate = recordDate >= start;
      else if (end) matchesDate = recordDate <= end;
      return matchesText && matchesDate;
    });
  }, [maintenanceList, maintFilterText, maintStartDate, maintEndDate]);

  const kpiData = useMemo(() => {
    const totalMaintenance = maintenanceList.reduce((acc, curr) => acc + (Number(curr.cost) || 0), 0);
    const totalAvarias = avariasList.reduce((acc, curr) => acc + (Number(curr.cost) || 0), 0);
    const vehiclesInMaintenance = fleetData.filter(v => v.status === "Manutenção");
    return { totalExpenses: totalSpent, totalMaintenance, totalAvarias, vehiclesInMaintenanceCount: vehiclesInMaintenance.length, vehiclesInMaintenanceList: vehiclesInMaintenance };
  }, [totalSpent, maintenanceList, avariasList, fleetData]);

  const reportsData = useMemo(() => {
    const monthlyExpenses = {};
    expenses.forEach(e => { 
        if(e.date) {
            const month = e.date.substring(0, 7); 
            if (!monthlyExpenses[month]) monthlyExpenses[month] = 0; 
            monthlyExpenses[month] += (Number(e.total) || 0); 
        }
    });
    const sortedMonths = Object.entries(monthlyExpenses).sort((a, b) => a[0].localeCompare(b[0]));
    
    const vehicleExpenses = {};
    maintenanceList.forEach(m => { 
        if(m.vehicle) {
            if (!vehicleExpenses[m.vehicle]) vehicleExpenses[m.vehicle] = { total: 0, count: 0 }; 
            vehicleExpenses[m.vehicle].total += (Number(m.cost) || 0); 
            vehicleExpenses[m.vehicle].count += 1; 
        }
    });
    const sortedVehicles = Object.entries(vehicleExpenses).sort((a, b) => b[1].total - a[1].total);

    const driverAvarias = {};
    avariasList.forEach(a => {
        if(a.driver) {
             if (!driverAvarias[a.driver]) driverAvarias[a.driver] = { total: 0, count: 0 };
             driverAvarias[a.driver].total += (Number(a.cost) || 0);
             driverAvarias[a.driver].count += 1;
        }
    });
    const sortedDriversAvarias = Object.entries(driverAvarias).sort((a, b) => b[1].total - a[1].total);

    const serviceCounts = {};
    maintenanceList.forEach(m => { 
        if(m.service) {
            if (!serviceCounts[m.service]) serviceCounts[m.service] = 0; 
            serviceCounts[m.service] += 1; 
        }
    });
    const sortedServices = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]);

    return { monthlyExpenses: sortedMonths, topVehicles: sortedVehicles, topServices: sortedServices, topDriversAvarias: sortedDriversAvarias };
  }, [expenses, maintenanceList, avariasList]);

  // --- Handlers (IA) ---
  
  const handleAnalyzeReports = async () => {
    if (kpiData.totalExpenses === 0 && kpiData.totalMaintenance === 0 && kpiData.totalAvarias === 0) {
      setAiReportAnalysis("Ainda não há dados suficientes para uma análise. Cadastre despesas e manutenções.");
      return;
    }
    setIsAnalyzingReports(true);
    const prompt = `
      Atue como um gestor de frota sênior para a empresa Brummie Lines.
      Analise os seguintes dados financeiros e operacionais atuais:
      
      - Total Gasto em Despesas Administrativas: ${formatCurrency(kpiData.totalExpenses)}
      - Total Gasto em Manutenção da Frota: ${formatCurrency(kpiData.totalMaintenance)}
      - Total de Custos Repassados (Avarias): ${formatCurrency(kpiData.totalAvarias)}
      - Número de Veículos Parados em Manutenção Agora: ${kpiData.vehiclesInMaintenanceCount}
      
      Por favor, forneça um resumo executivo curto (máximo 3 parágrafos) em Português do Brasil.
      Destaque se os gastos com manutenção estão desproporcionais e sugira 2 ações práticas para reduzir custos ou melhorar a eficiência.
      Use formatação markdown simples.
    `;
    
    const result = await callGeminiAPI(prompt);
    setAiReportAnalysis(result);
    setIsAnalyzingReports(false);
  };

  const handleAnalyzeDiagnosis = async () => {
    if (!maintenanceFormData.vehicle || !maintenanceFormData.service) {
      alert("Por favor, preencha o Veículo e o Serviço/Problema antes de pedir ajuda à IA.");
      return;
    }

    setIsAnalyzingDiagnosis(true);
    const prompt = `
      Atue como um mecânico especialista em veículos pesados (caminhões Scania, Volvo, Mercedes).
      
      Veículo: ${maintenanceFormData.vehicle}
      Problema Relatado / Serviço: ${maintenanceFormData.service}
      
      Com base nisso, sugira uma "Observação Técnica" curta e profissional para ser registrada no sistema.
      Inclua:
      1. Possível causa raiz (se for um problema).
      2. Itens que devem ser verificados obrigatoriamente.
      
      Responda apenas com o texto da observação, direto e objetivo, sem introduções.
    `;

    const result = await callGeminiAPI(prompt);
    setMaintenanceFormData(prev => ({ ...prev, observation: result }));
    setIsAnalyzingDiagnosis(false);
  };


  // --- Handlers (CRUD) ---
  
  // Custos
  const handleInputChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: name === 'quantity' || name === 'unitPrice' ? parseFloat(value) || 0 : value })); };
  const handleExpenseFileChange = (e) => { if (e.target.files?.[0]) setFormData(prev => ({ ...prev, fileName: e.target.files[0].name })); };
  const openExpenseForm = (expense = null) => {
    if (expense) { setEditingExpenseId(expense.id); setFormData(expense); } 
    else { setEditingExpenseId(null); setFormData({ item: "", supplier: "", quantity: 1, unitPrice: 0, date: new Date().toISOString().split('T')[0], account: accountsList[0], fileName: null }); }
    setIsFormOpen(true);
  };
  const handleSubmit = (e) => { 
    e.preventDefault();
    const payload = { ...formData, total: (Number(formData.quantity) || 0) * (Number(formData.unitPrice) || 0) };
    if (editingExpenseId) { setExpenses(expenses.map(e => e.id === editingExpenseId ? { ...payload, id: e.id } : e)); } 
    else { setExpenses([{ id: Date.now(), ...payload }, ...expenses]); }
    setIsFormOpen(false); 
  };
  const handleDelete = (id) => setExpenses(expenses.filter(e => e.id !== id));

  // Manutenção
  const handleMaintInputChange = (e) => { const { name, value, type, checked } = e.target; setMaintenanceFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : (name === 'cost' || name === 'kmCurrent' || name === 'kmNext') && value !== "" ? parseFloat(value) : value })); };
  const handleMaintVehicleSelect = (e) => { const v = fleetData.find(v => v.id === parseInt(e.target.value)); if (v) setMaintenanceFormData(prev => ({ ...prev, vehicle: `${v.brand} ${v.model}`, plate: v.plate })); };
  const handleMaintFileChange = (e) => { if (e.target.files?.[0]) setMaintenanceFormData(prev => ({ ...prev, fileName: e.target.files[0].name })); };
  const openMaintenanceForm = (record = null) => {
    if (record) { setEditingMaintenanceId(record.id); setMaintenanceFormData(record); } 
    else { setEditingMaintenanceId(null); setMaintenanceFormData({ vehicle: "", plate: "", date: new Date().toISOString().split('T')[0], service: "", kmCurrent: "", kmNext: "", cost: "", workshop: "", observation: "", fileName: null, isStopped: false, returnDate: "" }); }
    setIsMaintenanceFormOpen(true);
  };
  const handleMaintSubmit = (e) => { e.preventDefault(); if (editingMaintenanceId) { setMaintenanceList(maintenanceList.map(m => m.id === editingMaintenanceId ? { ...maintenanceFormData, id: m.id } : m)); } else { setMaintenanceList([{ id: Date.now(), ...maintenanceFormData }, ...maintenanceList]); } setIsMaintenanceFormOpen(false); };
  const handleMaintDelete = (id) => setMaintenanceList(maintenanceList.filter(m => m.id !== id));
  const handleCompleteMaintenance = (record) => { 
    const updatedRecord = { ...record, isStopped: false, returnDate: "" }; 
    setMaintenanceList(maintenanceList.map(m => m.id === record.id ? updatedRecord : m)); 
    if (record.plate) { setFleetData(fleetData.map(v => v.plate === record.plate ? { ...v, status: "Operacional" } : v)); }
  };

  // Avarias
  const handleAvariaInputChange = (e) => { const { name, value } = e.target; setAvariaFormData(prev => ({ ...prev, [name]: name === 'cost' ? parseFloat(value) || 0 : value })); };
  const handleAvariaFileChange = (e) => { if (e.target.files?.[0]) setAvariaFormData(prev => ({ ...prev, file: e.target.files[0].name })); };
  const handleAvariaVehicleSelect = (e) => { 
    const v = fleetData.find(v => v.id === parseInt(e.target.value)); 
    if (v) setAvariaFormData(prev => ({ ...prev, vehicle: `${v.brand} ${v.model}`, plate: v.plate })); 
  };
  const openAvariaForm = (avaria = null) => {
    if (avaria) { setEditingAvariaId(avaria.id); setAvariaFormData(avaria); } 
    else { setEditingAvariaId(null); setAvariaFormData({ driver: "", osNumber: "", carPart: "", date: new Date().toISOString().split('T')[0], cost: "", observation: "", file: null, vehicle: "", plate: "", status: "Pendente" }); }
    setIsAvariaFormOpen(true);
  };
  const handleAvariaSubmit = (e) => { e.preventDefault(); if (editingAvariaId) { setAvariasList(avariasList.map(a => a.id === editingAvariaId ? { ...a, ...avariaFormData } : a)); } else { setAvariasList([{ id: Date.now(), ...avariaFormData }, ...avariasList]); } setIsAvariaFormOpen(false); };
  const handleAvariaDelete = (id) => setAvariasList(avariasList.filter(a => a.id !== id));
  const handleCompleteAvaria = (record) => { setAvariasList(avariasList.map(a => a.id === record.id ? { ...a, status: "Concluído" } : a)); if (record.plate) { setFleetData(fleetData.map(v => v.plate === record.plate ? { ...v, status: "Operacional" } : v)); } };

  // Veículos
  const handleVehicleInputChange = (e) => { const { name, value, type, checked } = e.target; setVehicleFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value })); };
  const handleVehicleFileChange = (e) => { if (e.target.files?.[0]) setVehicleFormData(prev => ({ ...prev, docFile: e.target.files[0].name })); };
  const handleVehicleImageChange = (e) => { if (e.target.files?.[0]) setVehicleFormData(prev => ({ ...prev, image: URL.createObjectURL(e.target.files[0]) })); };
  const openVehicleForm = (vehicle = null) => {
    if (vehicle) { setEditingVehicleId(vehicle.id); setVehicleFormData(vehicle); } 
    else { setEditingVehicleId(null); setVehicleFormData({ brand: "", model: "", plate: "", color: "", isArmored: false, chassis: "", renavam: "", docFile: null, image: null, status: "Operacional" }); }
    setIsVehicleFormOpen(true);
  };
  const handleVehicleSubmit = (e) => {
    e.preventDefault();
    if (editingVehicleId) setFleetData(fleetData.map(v => v.id === editingVehicleId ? { ...v, ...vehicleFormData } : v));
    else setFleetData([{ id: Date.now(), ...vehicleFormData }, ...fleetData]);
    setIsVehicleFormOpen(false);
  };
  const handleVehicleDelete = (id) => setFleetData(fleetData.filter(v => v.id !== id));

  // Oficinas
  const handleWorkshopInputChange = (e) => { const { name, value, type, checked } = e.target; setWorkshopFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value })); };
  const openWorkshopForm = (workshop = null) => {
    if (workshop) { setEditingWorkshopId(workshop.id); setWorkshopFormData(workshop); } 
    else { setEditingWorkshopId(null); setWorkshopFormData({ name: "", address: "", contact: "", phone: "", email: "", isPartner: false, observation: "" }); }
    setIsWorkshopFormOpen(true);
  };
  const handleWorkshopSubmit = (e) => { e.preventDefault(); if (editingWorkshopId) { setWorkshopData(workshopData.map(w => w.id === editingWorkshopId ? { ...w, ...workshopFormData } : w)); } else { setWorkshopData([{ id: Date.now(), ...workshopFormData }, ...workshopData]); } setIsWorkshopFormOpen(false); };
  const handleWorkshopDelete = (id) => setWorkshopData(workshopData.filter(w => w.id !== id));

  // Funcionários
  const handleEmployeeInputChange = (e) => { const { name, value } = e.target; setEmployeeFormData(prev => ({ ...prev, [name]: value })); };
  const handleEmployeePhotoChange = (e) => { if (e.target.files?.[0]) setEmployeeFormData(prev => ({ ...prev, photo: URL.createObjectURL(e.target.files[0]) })); };
  const openEmployeeForm = (employee = null) => {
    if (employee) { setEditingEmployeeId(employee.id); setEmployeeFormData(employee); } 
    else { setEditingEmployeeId(null); setEmployeeFormData({ name: "", birthDate: "", role: "", department: "", admissionDate: "", employeeId: "", photo: null, phone: "", pixKey: "" }); }
    setIsEmployeeFormOpen(true);
  };
  const handleEmployeeSubmit = (e) => { e.preventDefault(); if (editingEmployeeId) setEmployeeData(employeeData.map(emp => emp.id === editingEmployeeId ? { ...emp, ...employeeFormData } : emp)); else setEmployeeData([{ id: Date.now(), ...employeeFormData }, ...employeeData]); setIsEmployeeFormOpen(false); };
  const handleEmployeeDelete = (id) => setEmployeeData(employeeData.filter(emp => emp.id !== id));

  // Motoristas
  const handleDriverInputChange = (e) => { const { name, value, type, checked } = e.target; setDriverFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value })); };
  const handleDriverPhotoChange = (e) => { if (e.target.files?.[0]) setDriverFormData(prev => ({ ...prev, photo: URL.createObjectURL(e.target.files[0]) })); };
  const handleDriverFileChange = (e) => { if (e.target.files?.[0]) setDriverFormData(prev => ({ ...prev, docFile: e.target.files[0].name })); };
  const openDriverForm = (driver = null) => {
    if (driver) { setEditingDriverId(driver.id); setDriverFormData(driver); } 
    else { setEditingDriverId(null); setDriverFormData({ name: "", birthDate: "", phone: "", cnhNumber: "", cnhCategory: "", matricula: "", fuelPassword: "", pixKey: "", photo: null, docFile: null, isBilingual: false, languages: "" }); }
    setIsDriverFormOpen(true);
  };
  const handleDriverSubmit = (e) => {
    e.preventDefault();
    if (editingDriverId) setDriversData(driversData.map(d => d.id === editingDriverId ? { ...d, ...driverFormData } : d));
    else setDriversData([{ id: Date.now(), ...driverFormData }, ...driversData]);
    setIsDriverFormOpen(false);
  };
  const handleDriverDelete = (id) => setDriversData(driversData.filter(d => d.id !== id));

  // Fornecedores
  const handleSupplierInputChange = (e) => { const { name, value } = e.target; setSupplierFormData(prev => ({ ...prev, [name]: value })); };
  const openSupplierForm = (supplier = null) => { if (supplier) { setEditingSupplierId(supplier.id); setSupplierFormData(supplier); } else { setEditingSupplierId(null); setSupplierFormData({ name: "", docType: "CNPJ", document: "", category: "Outros", contact: "", phone: "", email: "", address: "" }); } setIsSupplierFormOpen(true); };
  const handleSupplierSubmit = (e) => { e.preventDefault(); if (editingSupplierId) { setSuppliersData(suppliersData.map(s => s.id === editingSupplierId ? { ...s, ...supplierFormData } : s)); } else { setSuppliersData([{ id: Date.now(), ...supplierFormData }, ...suppliersData]); } setIsSupplierFormOpen(false); };
  const handleSupplierDelete = (id) => setSuppliersData(suppliersData.filter(s => s.id !== id));

  const handleSettingsChange = (e) => { const { name, value } = e.target; setCompanySettings(prev => ({ ...prev, [name]: value })); };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex-col hidden md:flex shadow-xl z-20">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-amber-500 p-2 rounded-lg text-slate-900 shadow-amber-500/20 shadow-lg"><Package size={24} strokeWidth={2.5} /></div>
          <div><h1 className="text-lg font-bold tracking-tight leading-none">BRUMMIE</h1><p className="text-xs text-amber-500 font-medium tracking-widest">LINES</p></div>
        </div>
        <nav className="flex-1 py-6 px-3 overflow-y-auto">
          <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Gestão</div>
          <button onClick={() => setCurrentView("overview")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "overview" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><LayoutDashboard size={20} /><span>Visão Geral</span></button>
          <button onClick={() => setCurrentView("costs")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "costs" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Receipt size={20} /><span>Custos da Empresa</span></button>
          <button onClick={() => setCurrentView("fleet")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "fleet" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Truck size={20} /><span>Veículos da Frota</span></button>
          <button onClick={() => setCurrentView("maintenance")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "maintenance" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Wrench size={20} /><span>Manutenção</span></button>
          <button onClick={() => setCurrentView("workshops")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "workshops" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Store size={20} /><span>Oficinas</span></button>
          
          <div className="px-3 mt-8 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Outros</div>
          <button onClick={() => setCurrentView("reports")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "reports" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><PieChart size={20} /><span>Relatórios</span></button>
          <button onClick={() => setCurrentView("suppliers")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "suppliers" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Building size={20} /><span>Fornecedores</span></button>
          <button onClick={() => setCurrentView("drivers")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "drivers" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><UserCog size={20} /><span>Motoristas (Free)</span></button>
          <button onClick={() => setCurrentView("employees")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "employees" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><User size={20} /><span>Funcionários</span></button>
          
          <div className="px-3 mt-8 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sistema</div>
          <button onClick={() => setCurrentView("settings")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium mb-1 ${currentView === "settings" ? "bg-amber-500 text-slate-900 shadow-md font-semibold" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}><Settings size={20} /><span>Configurações</span></button>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-md"><Menu size={24} /></button>
            <h2 className="text-xl font-bold text-slate-800">
              {currentView === 'overview' && "Visão Geral da Empresa"}
              {currentView === 'costs' && "Custos da Empresa"}
              {currentView === 'fleet' && "Veículos da Frota"}
              {currentView === 'maintenance' && "Manutenção de Frota"}
              {currentView === 'workshops' && "Gestão de Oficinas"}
              {currentView === 'suppliers' && "Gestão de Fornecedores"}
              {currentView === 'drivers' && "Motoristas (Freelancers)"}
              {currentView === 'employees' && "Gestão de Funcionários"}
              {currentView === 'reports' && "Relatórios Gerenciais"}
              {currentView === 'settings' && "Configurações do Sistema"}
            </h2>
          </div>

          {currentView === 'costs' && <button onClick={() => openExpenseForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Lançamento</span></button>}
          {currentView === 'maintenance' && (
            <div className="flex gap-3">
              {maintenanceSubView === 'services' && <button onClick={() => openMaintenanceForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Serviço</span></button>}
              {maintenanceSubView === 'avarias' && <button onClick={() => openAvariaForm()} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><AlertTriangle size={18} /><span className="hidden sm:inline">Nova Avaria</span></button>}
            </div>
          )}
           {currentView === 'fleet' && <button onClick={() => openVehicleForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Veículo</span></button>}
          {currentView === 'workshops' && <button onClick={() => openWorkshopForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Nova Oficina</span></button>}
          {currentView === 'suppliers' && <button onClick={() => openSupplierForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Fornecedor</span></button>}
          {currentView === 'employees' && <button onClick={() => openEmployeeForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Funcionário</span></button>}
          {currentView === 'drivers' && <button onClick={() => openDriverForm()} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Novo Motorista</span></button>}
          
          {/* Botão de IA na Visão Geral */}
          {currentView === 'overview' && (
             <button onClick={() => setIsAIModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-colors shadow-sm text-sm animate-pulse">
               <Sparkles size={18} />
               <span className="hidden sm:inline">Analista Inteligente</span>
             </button>
          )}

        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* VISÃO GERAL */}
          {currentView === 'overview' && (
            <div className="space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2"><p className="text-sm font-semibold text-slate-500 uppercase">Custos Gerais</p><div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Wallet size={20} /></div></div>
                  <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(kpiData.totalExpenses)}</h3><p className="text-xs text-slate-400 mt-1">Despesas Administrativas</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2"><p className="text-sm font-semibold text-slate-500 uppercase">Manutenção</p><div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Wrench size={20} /></div></div>
                  <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(kpiData.totalMaintenance)}</h3><p className="text-xs text-slate-400 mt-1">Investido na Frota</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2"><p className="text-sm font-semibold text-slate-500 uppercase">Avarias (Repasse)</p><div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertTriangle size={20} /></div></div>
                  <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(kpiData.totalAvarias)}</h3><p className="text-xs text-slate-400 mt-1">Incidentes Registrados</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2"><p className="text-sm font-semibold text-slate-500 uppercase">Parados em Manutenção</p><div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><AlertOctagon size={20} /></div></div>
                  <h3 className="text-2xl font-bold text-slate-800">{kpiData.vehiclesInMaintenanceCount}</h3><p className="text-xs text-slate-400 mt-1">Veículos indisponíveis</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><AlertOctagon className="text-amber-500" /> Veículos em Manutenção</h3>
                  {kpiData.vehiclesInMaintenanceList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-400 border-2 border-dashed border-slate-100 rounded-lg"><CheckCircle size={32} className="mb-2 text-green-500" /><p>Toda a frota está operacional!</p></div>
                  ) : (
                    <div className="space-y-3">{kpiData.vehiclesInMaintenanceList.map(v => (<div key={v.id} className="flex items-center justify-between p-4 bg-amber-50 border border-amber-100 rounded-lg"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-amber-600 shadow-sm"><Truck size={20} /></div><div><p className="font-bold text-slate-800">{v.brand} {v.model}</p><p className="text-xs text-slate-500 font-mono">{v.plate}</p></div></div><div className="text-right"><span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white text-amber-700 border border-amber-200 shadow-sm"><Wrench size={12} /> Em Oficina</span></div></div>))}</div>
                  )}
                </div>
                <div className="bg-slate-900 text-white rounded-xl shadow-lg p-6 flex flex-col justify-between">
                  <div><h3 className="text-xl font-bold mb-1">Status do Sistema</h3><p className="text-slate-400 text-sm">Resumo operacional da Brummie Lines</p></div>
                  <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700"><span className="text-sm font-medium flex items-center gap-2"><Truck size={16} className="text-blue-400"/> Total de Veículos</span><span className="font-bold">{fleetData.length}</span></div>
                    <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700"><span className="text-sm font-medium flex items-center gap-2"><UserCog size={16} className="text-green-400"/> Motoristas Ativos</span><span className="font-bold">{driversData.length + employeeData.filter(e => e.role.includes("Motorista")).length}</span></div>
                    <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700"><span className="text-sm font-medium flex items-center gap-2"><Store size={16} className="text-purple-400"/> Oficinas Parceiras</span><span className="font-bold">{workshopData.filter(w => w.isPartner).length}</span></div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-slate-800"><p className="text-xs text-slate-500 text-center flex items-center justify-center gap-2"><Activity size={14} className="animate-pulse text-green-500" /> Sistema Operacional e Conectado</p></div>
                </div>
              </div>
            </div>
          )}
          
          {/* CUSTOS */}
          {currentView === 'costs' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-3">
                  <div className="flex flex-col md:flex-row gap-4 justify-between"><div className="flex items-center gap-2 flex-1"><Search className="text-slate-400" size={20} /><input type="text" placeholder="Buscar Item ou Fornecedor..." className="w-full bg-transparent border-b border-slate-200 focus:border-amber-500 outline-none py-1 text-sm" value={filterText} onChange={(e) => setFilterText(e.target.value)} /></div><div className="flex items-center gap-2 w-full md:w-auto"><Filter className="text-slate-400" size={20} /><select className="bg-slate-50 border border-slate-200 rounded-md text-sm p-2 outline-none focus:ring-2 focus:ring-amber-500 w-full" value={filterAccount} onChange={(e) => setFilterAccount(e.target.value)}><option value="Todos">Todas as Contas</option>{accountsList.map(acc => <option key={acc} value={acc}>{acc}</option>)}</select></div></div>
                  <div className="flex flex-col sm:flex-row gap-4 items-center border-t border-slate-100 pt-3"><span className="text-xs font-semibold text-slate-500 uppercase">Filtrar Data:</span><div className="flex items-center gap-2 w-full sm:w-auto"><span className="text-xs text-slate-400">De:</span><input type="date" className="border border-slate-200 rounded-md text-xs p-1.5 outline-none focus:border-amber-500 text-slate-600 w-full sm:w-auto" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div><div className="flex items-center gap-2 w-full sm:w-auto"><span className="text-xs text-slate-400">Até:</span><input type="date" className="border border-slate-200 rounded-md text-xs p-1.5 outline-none focus:border-amber-500 text-slate-600 w-full sm:w-auto" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>{(startDate || endDate) && <button onClick={() => { setStartDate(""); setEndDate(""); }} className="text-xs text-red-500 hover:text-red-700 font-medium ml-auto sm:ml-0">Limpar Data</button>}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Data</th><th className="p-4 font-semibold">Item / Fornecedor</th><th className="p-4 font-semibold">Conta</th><th className="p-4 font-semibold text-right">Qtd</th><th className="p-4 font-semibold text-right">Unit.</th><th className="p-4 font-semibold text-right">Total</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredExpenses.length === 0 ? (<tr><td colSpan="7" className="p-8 text-center text-slate-400">Nenhum lançamento encontrado neste período.</td></tr>) : (filteredExpenses.map((expense) => (<tr key={expense.id} className="hover:bg-slate-50 transition-colors group"><td className="p-4 text-sm text-slate-500 whitespace-nowrap">{formatDate(expense.date)}</td><td className="p-4"><div className="font-medium text-slate-800">{expense.item}</div><div className="text-xs text-slate-500">{expense.supplier}</div></td><td className="p-4"><span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">{expense.account}</span></td><td className="p-4 text-sm text-right text-slate-600">{expense.quantity}</td><td className="p-4 text-sm text-right text-slate-600">{formatCurrency(expense.unitPrice)}</td><td className="p-4 text-right font-bold text-slate-800">{formatCurrency(expense.total)}</td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => setSelectedExpense(expense)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openExpenseForm(expense)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleDelete(expense.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Remover"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
              </div>
              <div className="space-y-6"><div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200"><h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Wallet size={20} className="text-amber-500" />Gastos por Conta</h3><div className="space-y-4">{expensesByAccount.length === 0 ? <p className="text-sm text-slate-400">Sem dados.</p> : expensesByAccount.map(([account, value], index) => { const percentage = totalSpent > 0 ? (value / totalSpent) * 100 : 0; return (<div key={index}><div className="flex justify-between text-sm mb-1"><span className="text-slate-600">{account}</span><span className="font-semibold text-slate-800">{formatCurrency(value)}</span></div><div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-slate-800 h-2 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div></div></div>) })}</div></div><div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-xl shadow-sm text-white"><h3 className="font-bold text-amber-500 mb-2">Brummie Status</h3><p className="text-sm text-slate-300 mb-4">O custo com combustível representa 40% das despesas totais este mês.</p><div className="h-px bg-slate-700 w-full mb-3"></div><div className="flex items-center gap-2 text-xs text-slate-400"><Calendar size={14} /><span>Atualizado hoje</span></div></div></div>
            </div>
          )}

          {/* VEÍCULOS */}
          {currentView === 'fleet' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {fleetData.length === 0 ? (
                <div className="col-span-full text-center p-12 bg-white rounded-xl border border-slate-200 text-slate-400">Nenhum veículo cadastrado na frota.</div>
              ) : (
                fleetData.map((vehicle) => (
                  <div key={vehicle.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group">
                    <div className="h-48 w-full bg-slate-100 relative overflow-hidden group-hover:opacity-95 transition-opacity">
                      {vehicle.image ? (
                        <img src={vehicle.image} alt={`${vehicle.brand} ${vehicle.model}`} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300"><Truck size={48} strokeWidth={1.5} /><span className="text-xs font-medium mt-2">Sem Foto</span></div>
                      )}
                      <div className={`absolute top-3 right-3 p-2 rounded-full shadow-lg ${vehicle.isArmored ? "bg-slate-900 text-amber-500" : "bg-white/90 text-slate-400 backdrop-blur-sm"}`} title={vehicle.isArmored ? "Veículo Blindado" : "Não Blindado"}>{vehicle.isArmored ? <Shield size={18} /> : <ShieldOff size={18} />}</div>
                      {vehicle.status === 'Manutenção' && (<div className="absolute bottom-3 left-3 px-3 py-1 bg-amber-500 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md flex items-center gap-1 animate-pulse"><Wrench size={12} /> Em Manutenção</div>)}
                      {vehicle.status === 'Operacional' && (<div className="absolute bottom-3 left-3 px-3 py-1 bg-green-500 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md flex items-center gap-1"><CheckCircle size={12} /> Operacional</div>)}
                    </div>
                    <div className="p-5 border-b border-slate-100"><h3 className="text-lg font-bold text-slate-800">{vehicle.brand}</h3><p className="text-sm text-slate-500">{vehicle.model}</p></div>
                    <div className="p-5 space-y-3">
                      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100"><span className="text-xs text-slate-500 font-semibold uppercase">Placa</span><span className="text-lg font-mono font-bold text-slate-800 tracking-wider">{vehicle.plate}</span></div>
                      <div className="grid grid-cols-2 gap-4 text-sm"><div><span className="block text-xs text-slate-400 mb-0.5">Cor</span><span className="font-medium text-slate-700">{vehicle.color}</span></div><div><span className="block text-xs text-slate-400 mb-0.5">Renavam</span><span className="font-medium text-slate-700 truncate" title={vehicle.renavam}>{vehicle.renavam || "-"}</span></div></div>
                      {vehicle.docFile && (
                        <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => handleOpenFile(vehicle.docFile)}>
                          <FileText size={14} /><span className="truncate">{vehicle.docFile}</span><ExternalLink size={10} className="ml-auto" />
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2"><button onClick={() => setSelectedVehicle(vehicle)} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-md bg-white border border-slate-200 text-slate-600 text-sm hover:border-blue-500 hover:text-blue-600 transition-colors"><Eye size={16} /> Ver</button><button onClick={() => openVehicleForm(vehicle)} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-md bg-white border border-slate-200 text-slate-600 text-sm hover:border-amber-500 hover:text-amber-600 transition-colors"><Edit size={16} /> Editar</button><button onClick={() => handleVehicleDelete(vehicle.id)} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-md bg-white border border-slate-200 text-slate-600 text-sm hover:border-red-500 hover:text-red-600 transition-colors"><Trash2 size={16} /> Excluir</button></div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MANUTENÇÃO E AVARIAS */}
          {currentView === 'maintenance' && (
            <div className="grid grid-cols-1 gap-6">
              <div className="flex gap-4 border-b border-slate-200">
                <button onClick={() => setMaintenanceSubView("services")} className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 ${maintenanceSubView === 'services' ? "border-amber-500 text-amber-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>Histórico de Serviços</button>
                <button onClick={() => setMaintenanceSubView("avarias")} className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 ${maintenanceSubView === 'avarias' ? "border-red-500 text-red-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>Registro de Avarias</button>
              </div>
              {maintenanceSubView === 'services' && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-2 w-full md:w-1/3"><Search className="text-slate-400" size={20} /><input type="text" placeholder="Filtrar por Veículo, Placa ou Oficina..." className="w-full bg-transparent border-b border-slate-200 focus:border-amber-500 outline-none py-1 text-sm" value={maintFilterText} onChange={(e) => setMaintFilterText(e.target.value)} /></div>
                    <div className="flex items-center gap-2 w-full md:w-auto"><span className="text-xs font-semibold text-slate-500 uppercase">Data:</span><input type="date" className="border border-slate-200 rounded-md text-xs p-1.5 outline-none focus:border-amber-500 text-slate-600" value={maintStartDate} onChange={(e) => setMaintStartDate(e.target.value)} /><span className="text-xs text-slate-400">até</span><input type="date" className="border border-slate-200 rounded-md text-xs p-1.5 outline-none focus:border-amber-500 text-slate-600" value={maintEndDate} onChange={(e) => setMaintEndDate(e.target.value)} />{(maintStartDate || maintEndDate) && (<button onClick={() => { setMaintStartDate(""); setMaintEndDate(""); }} className="text-xs text-red-500 hover:text-red-700 font-medium ml-2">Limpar</button>)}</div>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Data / Serviço</th><th className="p-4 font-semibold">Veículo / Placa</th><th className="p-4 font-semibold">Oficina</th><th className="p-4 font-semibold text-right">KM Atual</th><th className="p-4 font-semibold text-right">Custo</th><th className="p-4 font-semibold text-center">Status</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredMaintenance.length === 0 ? (<tr><td colSpan="8" className="p-8 text-center text-slate-400">Nenhum serviço encontrado.</td></tr>) : (filteredMaintenance.map((record) => (<tr key={record.id} className="hover:bg-slate-50 transition-colors"><td className="p-4"><div className="text-sm font-semibold text-slate-800">{record.service}</div><div className="text-xs text-slate-500">{formatDate(record.date)}</div></td><td className="p-4"><div className="flex items-center gap-2"><Truck size={16} className="text-slate-400" /><span className="font-medium text-slate-700">{record.vehicle}</span></div><div className="text-xs text-slate-500 ml-6">{record.plate}</div></td><td className="p-4 text-sm text-slate-600">{record.workshop}</td><td className="p-4 text-sm text-right text-slate-700 font-mono">{record.kmCurrent?.toLocaleString('pt-BR')} km</td><td className="p-4 text-right font-bold text-slate-800">{formatCurrency(record.cost)}</td><td className="p-4 text-center">{record.isStopped ? (<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700 border border-red-200" title={`Retorno previsto: ${record.returnDate}`}><Timer size={12} /> Parado até {formatDate(record.returnDate)}</span>) : (<span className="text-xs text-green-600 font-medium">Finalizado</span>)}</td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => handleCompleteMaintenance(record)} className="text-green-600 hover:text-green-700 transition-colors" title="Concluir e Liberar Veículo"><CheckCircle size={16} /></button><button onClick={() => setSelectedMaintenance(record)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openMaintenanceForm(record)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleMaintDelete(record.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
                </div>
              )}
              {maintenanceSubView === 'avarias' && (
                <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-red-50 border-b border-red-100 text-red-800 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Data / Ocorrido</th><th className="p-4 font-semibold">Motorista Responsável</th><th className="p-4 font-semibold">OS / Peça</th><th className="p-4 font-semibold text-right">Custo (Repasse)</th><th className="p-4 font-semibold text-center">Status</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{avariasList.length === 0 ? (<tr><td colSpan="6" className="p-8 text-center text-slate-400">Nenhuma avaria registrada.</td></tr>) : (avariasList.map((avaria) => (<tr key={avaria.id} className="hover:bg-slate-50 transition-colors"><td className="p-4"><div className="text-sm font-semibold text-slate-800">{formatDate(avaria.date)}</div><div className="text-xs text-slate-500 italic max-w-[250px] truncate">{avaria.observation || "Sem observação"}</div></td><td className="p-4"><div className="flex items-center gap-2"><User size={16} className="text-slate-400" /><span className="font-medium text-slate-700">{avaria.driver}</span></div></td><td className="p-4"><div className="text-sm text-slate-800 font-medium">{avaria.carPart}</div><div className="text-xs text-slate-500 flex items-center gap-1"><ClipboardList size={12} /> OS: {avaria.osNumber}</div></td><td className="p-4 text-right font-bold text-red-600">{formatCurrency(avaria.cost)}</td><td className="p-4 text-center">{avaria.status === 'Concluído' ? (<span className="text-xs text-green-600 font-bold flex items-center justify-center gap-1"><CheckCircle size={12} /> Resolvido</span>) : (<span className="text-xs text-amber-600 font-medium">Pendente</span>)}</td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => handleCompleteAvaria(avaria)} className="text-green-600 hover:text-green-700 transition-colors" title="Marcar como Concluído"><CheckCircle size={16} /></button><button onClick={() => setSelectedAvaria(avaria)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openAvariaForm(avaria)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleAvariaDelete(avaria.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
              )}
            </div>
          )}

          {/* OFICINAS */}
          {currentView === 'workshops' && (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Oficina / Endereço</th><th className="p-4 font-semibold">Contato</th><th className="p-4 font-semibold text-center">Parceiro Faturado?</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{workshopData.length === 0 ? (<tr><td colSpan="4" className="p-8 text-center text-slate-400">Nenhuma oficina cadastrada.</td></tr>) : (workshopData.map((workshop) => (<tr key={workshop.id} className="hover:bg-slate-50 transition-colors"><td className="p-4"><div className="font-bold text-slate-800 flex items-center gap-2"><Store size={18} className="text-slate-400" />{workshop.name}</div><div className="text-xs text-slate-500 mt-1 flex items-center gap-1"><MapPin size={12} /> {workshop.address || "Endereço não informado"}</div></td><td className="p-4"><div className="text-sm font-medium text-slate-700">{workshop.contact || "Sem contato"}</div><div className="text-xs text-slate-500 mt-0.5">{workshop.phone}</div></td><td className="p-4 text-center">{workshop.isPartner ? (<span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200"><CheckCircle size={12} /> Sim, Faturado</span>) : (<span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200"><XCircle size={12} /> Não / À Vista</span>)}</td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => setSelectedWorkshop(workshop)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openWorkshopForm(workshop)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleWorkshopDelete(workshop.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
            </div>
          )}

          {/* FORNECEDORES */}
          {currentView === 'suppliers' && (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Fornecedor / Documento</th><th className="p-4 font-semibold">Contato</th><th className="p-4 font-semibold">Categoria</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {suppliersData.length === 0 ? (<tr><td colSpan="4" className="p-8 text-center text-slate-400">Nenhum fornecedor cadastrado.</td></tr>) : (suppliersData.map((supplier) => (
                        <tr key={supplier.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4">
                            <div className="font-bold text-slate-800 flex items-center gap-2"><Building size={18} className="text-slate-400" />{supplier.name}</div>
                            <div className="text-xs text-slate-500 mt-1">{supplier.docType}: {supplier.document}</div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm font-medium text-slate-700">{supplier.contact}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{supplier.phone}</div>
                          </td>
                          <td className="p-4"><span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">{supplier.category}</span></td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button onClick={() => setSelectedSupplier(supplier)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button>
                              <button onClick={() => openSupplierForm(supplier)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button>
                              <button onClick={() => handleSupplierDelete(supplier.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FUNCIONÁRIOS */}
          {currentView === 'employees' && (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Funcionário</th><th className="p-4 font-semibold">Função / Depto.</th><th className="p-4 font-semibold text-center">Contato</th><th className="p-4 font-semibold text-center">Admissão</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{employeeData.length === 0 ? (<tr><td colSpan="5" className="p-8 text-center text-slate-400">Nenhum funcionário cadastrado.</td></tr>) : (employeeData.map((emp) => (<tr key={emp.id} className="hover:bg-slate-50 transition-colors"><td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200">{emp.photo ? (<img src={emp.photo} alt={emp.name} className="w-full h-full object-cover" />) : (<User size={20} className="text-slate-400" />)}</div><div><div className="font-bold text-slate-800">{emp.name}</div><div className="text-xs text-slate-500 font-mono">Mat: {emp.employeeId || "-"}</div></div></div></td><td className="p-4"><div className="text-sm font-medium text-slate-700 flex items-center gap-1.5"><Briefcase size={14} className="text-slate-400" /> {emp.role}</div><div className="text-xs text-slate-500 mt-0.5 ml-5">{emp.department}</div></td><td className="p-4 text-center text-sm text-slate-600">{emp.phone || "-"}</td><td className="p-4 text-center text-sm text-slate-600">{formatDate(emp.admissionDate)}</td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => setSelectedEmployee(emp)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openEmployeeForm(emp)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleEmployeeDelete(emp.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
            </div>
          )}

          {/* MOTORISTAS */}
          {currentView === 'drivers' && (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider"><th className="p-4 font-semibold">Motorista</th><th className="p-4 font-semibold">Contato</th><th className="p-4 font-semibold text-center">CNH / Categoria</th><th className="p-4 font-semibold text-center">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{driversData.length === 0 ? (<tr><td colSpan="4" className="p-8 text-center text-slate-400">Nenhum motorista cadastrado.</td></tr>) : (driversData.map((driver) => (<tr key={driver.id} className="hover:bg-slate-50 transition-colors"><td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200">{driver.photo ? (<img src={driver.photo} alt={driver.name} className="w-full h-full object-cover" />) : (<UserCog size={20} className="text-slate-400" />)}</div><div><div className="font-bold text-slate-800">{driver.name}</div><div className="text-xs text-slate-500 font-mono">Mat: {driver.matricula || "-"}</div></div></div></td><td className="p-4"><div className="text-sm font-medium text-slate-700 flex items-center gap-1.5"><Phone size={14} className="text-slate-400" /> {driver.phone}</div></td><td className="p-4 text-center"><div className="inline-flex flex-col items-center"><span className="text-xs text-slate-500 font-mono">{driver.cnhNumber}</span><span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded mt-1">Cat. {driver.cnhCategory}</span></div></td><td className="p-4 text-center"><div className="flex items-center justify-center gap-2"><button onClick={() => setSelectedDriver(driver)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Ver Detalhes"><Eye size={16} /></button><button onClick={() => openDriverForm(driver)} className="text-slate-300 hover:text-amber-500 transition-colors" title="Editar"><Edit size={16} /></button><button onClick={() => handleDriverDelete(driver.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Excluir"><Trash2 size={16} /></button></div></td></tr>)))}</tbody></table></div></div>
            </div>
          )}
          
          {currentView === 'reports' && (
            <div className="space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="flex justify-end">
                <button onClick={handleAnalyzeReports} disabled={isAnalyzingReports} className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">{isAnalyzingReports ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}{isAnalyzingReports ? "Analisando dados..." : "Análise Inteligente (IA)"}</button>
              </div>
              {aiReportAnalysis && (<div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl shadow-sm animate-in slide-in-from-top-4"><h3 className="text-lg font-bold text-indigo-900 mb-3 flex items-center gap-2"><Sparkles className="text-indigo-600" size={20} /> Análise da IA</h3><div className="prose prose-indigo text-slate-700 whitespace-pre-line" dangerouslySetInnerHTML={{ __html: aiReportAnalysis.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} /></div>)}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><BarChart3 className="text-blue-500" /> Gasto Mensal na Garagem</h3><div className="space-y-4">{reportsData.monthlyExpenses.length === 0 ? <p className="text-sm text-slate-400">Sem dados financeiros.</p> : reportsData.monthlyExpenses.map(([month, total], idx) => (<div key={month}><div className="flex justify-between text-sm mb-1"><span className="font-semibold text-slate-700">{month}</span><span className="font-bold text-slate-900">{formatCurrency(total)}</span></div><div className="w-full bg-slate-100 rounded-full h-3"><div className="bg-blue-500 h-3 rounded-full" style={{ width: `${Math.min((total / 5000) * 100, 100)}%` }}></div></div></div>))}</div></div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><FileBarChart className="text-amber-500" /> Veículos com Maior Custo de Manutenção</h3><div className="space-y-4">{reportsData.topVehicles.length === 0 ? <p className="text-sm text-slate-400">Sem dados de manutenção.</p> : reportsData.topVehicles.slice(0, 5).map(([vehicle, data], idx) => (<div key={idx} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0"><div><p className="font-bold text-slate-800 text-sm">{vehicle}</p><p className="text-xs text-slate-500">{data.count} serviços realizados</p></div><div className="text-right"><span className="font-bold text-amber-700 block">{formatCurrency(data.total)}</span><div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 ml-auto"><div className="h-full bg-amber-500 rounded-full" style={{width: `${Math.min((data.total / 10000) * 100, 100)}%`}}></div></div></div></div>))}</div></div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><TrendingUp className="text-red-500" /> Custo de Avarias por Motorista</h3><div className="space-y-4">{reportsData.topDriversAvarias.length === 0 ? <p className="text-sm text-slate-400">Sem registro de avarias.</p> : reportsData.topDriversAvarias.slice(0, 5).map(([driver, data], idx) => (<div key={idx} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">{driver.charAt(0)}</div><div><p className="font-bold text-slate-800 text-sm">{driver}</p><p className="text-xs text-slate-500">{data.count} ocorrências</p></div></div><span className="font-bold text-red-700">{formatCurrency(data.total)}</span></div>))}</div></div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Wrench className="text-slate-500" /> Serviços Mais Recorrentes</h3><div className="space-y-2">{reportsData.topServices.length === 0 ? <p className="text-sm text-slate-400">Sem dados.</p> : reportsData.topServices.slice(0, 5).map(([service, count], idx) => (<div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded hover:bg-slate-100 transition-colors"><span className="text-sm font-medium text-slate-700">{service}</span><span className="text-xs font-bold bg-white px-2 py-1 rounded border border-slate-200 text-slate-600">{count}x</span></div>))}</div></div>
              </div>
            </div>
          )}

          {currentView === 'settings' && (
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200 animate-in fade-in zoom-in duration-300">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2"><Settings className="text-slate-400" /> Configurações do Sistema</h2>
              <div className="space-y-6">
                 {/* Dados da Empresa */}
                 <div><h3 className="text-sm font-bold text-slate-400 uppercase mb-4 border-b border-slate-100 pb-2">Dados da Empresa</h3><div className="grid grid-cols-2 gap-4"><div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Nome Fantasia</label><input type="text" name="name" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" value={companySettings.name} onChange={handleSettingsChange} /></div><div><label className="block text-xs font-semibold text-slate-500 mb-1">CNPJ</label><input type="text" name="cnpj" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" value={companySettings.cnpj} onChange={handleSettingsChange} /></div><div><label className="block text-xs font-semibold text-slate-500 mb-1">Telefone</label><input type="text" name="phone" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" value={companySettings.phone} onChange={handleSettingsChange} /></div><div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Endereço</label><input type="text" name="address" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" value={companySettings.address} onChange={handleSettingsChange} /></div></div></div>
                 
                 {/* Ações de Dados */}
                 <div>
                   <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 border-b border-slate-100 pb-2 flex items-center gap-2"><Database size={16}/> Gerenciamento de Dados</h3>
                   <div className="flex flex-col gap-3">
                     <button onClick={handleOpenFile} className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 border border-indigo-200">
                       <Sparkles size={16} /> Carregar Dados de Exemplo (Não implementado nesta versão limpa)
                     </button>
                   </div>
                 </div>

                 <div className="pt-4"><button className="w-full px-6 py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-lg">Salvar Configurações</button></div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* --- MODAIS DE CADASTRO E EDIÇÃO --- */}

      {/* MODAL: NOVA DESPESA (CUSTOS) */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><PlusCircle size={20} className="text-amber-500" />{editingExpenseId ? "Editar Despesa" : "Nova Despesa"}</h2><button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Item / Descrição</label><input type="text" name="item" required placeholder="Ex: Pneus Michelin" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={formData.item} onChange={handleInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fornecedor</label><input type="text" name="supplier" required placeholder="Ex: Auto Center Ltda" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={formData.supplier} onChange={handleInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Quantidade</label><input type="number" name="quantity" min="1" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={formData.quantity} onChange={handleInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Preço Unit. (R$)</label><input type="number" name="unitPrice" min="0" step="0.01" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={formData.unitPrice} onChange={handleInputChange} /></div>
                <div className="col-span-2 bg-slate-50 p-3 rounded-md border border-slate-200 flex justify-between items-center"><span className="text-sm font-semibold text-slate-600">Total Calculado:</span><span className="text-lg font-bold text-slate-900">{formatCurrency(formTotal)}</span></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Data</label><input type="date" name="date" required className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={formData.date} onChange={handleInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Conta de Pagamento</label><select name="account" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={formData.account} onChange={handleInputChange}>{accountsList.map(acc => <option key={acc} value={acc}>{acc}</option>)}</select></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nota Fiscal / Comprovante</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"><input type="file" accept=".pdf,.jpg,.jpeg" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleExpenseFileChange} /><div className="flex items-center justify-center gap-2 p-3 text-slate-500 text-sm group-hover:text-amber-600"><Upload size={18} /><span className="truncate max-w-[200px]">{formData.fileName || "Clique para anexar PDF/JPEG"}</span></div></div></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2"><Save size={18} /> Salvar</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DA DESPESA */}
      {selectedExpense && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Receipt size={20} className="text-amber-500" />Detalhes da Despesa</h2><button onClick={() => setSelectedExpense(null)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <div className="p-6 space-y-5">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4"><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Item</p><h3 className="text-lg font-bold text-slate-800 leading-tight">{selectedExpense.item}</h3></div><div className="text-right"><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Data</p><span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-sm font-medium">{formatDate(selectedExpense.date)}</span></div></div>
              <div className="space-y-4">
                <div className="flex justify-between"><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Fornecedor</p><div className="text-sm font-medium text-slate-800">{selectedExpense.supplier}</div></div><div className="text-right"><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Conta</p><span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">{selectedExpense.account}</span></div></div>
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100"><div><p className="text-xs text-slate-400 font-semibold uppercase">Qtd</p><p className="text-sm font-medium text-slate-700">{selectedExpense.quantity}</p></div><div className="text-center"><p className="text-xs text-slate-400 font-semibold uppercase">Unitário</p><p className="text-sm font-medium text-slate-700">{formatCurrency(selectedExpense.unitPrice)}</p></div><div className="text-right"><p className="text-xs text-slate-400 font-semibold uppercase">Total</p><p className="text-sm font-bold text-slate-900">{formatCurrency(selectedExpense.total)}</p></div></div>
                
                {/* Visualização de Arquivo com Ação de Clique */}
                <div>
                   <p className="text-xs text-slate-500 font-semibold uppercase mb-2">Comprovante / Nota Fiscal</p>
                   {selectedExpense.fileName ? (
                     <div 
                       className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors group"
                       onClick={() => handleOpenFile(selectedExpense.fileName)}
                     >
                        <div className="bg-white p-2 rounded border border-blue-200 text-blue-500 group-hover:text-blue-600 transition-colors">
                          <FileText size={20} />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="text-sm font-medium text-slate-700 truncate group-hover:text-blue-800 transition-colors">{selectedExpense.fileName}</p>
                          <p className="text-xs text-blue-500 flex items-center gap-1">Clique para abrir <ExternalLink size={10}/></p>
                        </div>
                     </div>
                   ) : (
                     <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-center text-sm text-slate-400 italic">
                       Nenhum arquivo anexado.
                     </div>
                   )}
                </div>

              </div>
              <div className="pt-2"><button onClick={() => setSelectedExpense(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MANUTENÇÃO (NOVO) */}
      {isMaintenanceFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Wrench size={20} className="text-amber-500" />{editingMaintenanceId ? "Editar Manutenção" : "Registrar Manutenção"}</h2><button onClick={() => setIsMaintenanceFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleMaintSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1"><Truck size={14}/> Dados do Veículo</h3>
                  <div className="mb-3"><label className="block text-xs font-semibold text-slate-500 mb-1">Selecionar da Frota</label><select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white text-slate-700" onChange={handleMaintVehicleSelect} defaultValue=""><option value="">-- Selecione para preencher automaticamente --</option>{fleetData.map(v => (<option key={v.id} value={v.id}>{v.brand} {v.model} - {v.plate}</option>))}</select></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-semibold text-slate-500 mb-1">Veículo / Modelo</label><input type="text" name="vehicle" placeholder="Ex: Scania R450" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-100" value={maintenanceFormData.vehicle} onChange={handleMaintInputChange} /></div>
                    <div><label className="block text-xs font-semibold text-slate-500 mb-1">Placa</label><input type="text" name="plate" placeholder="AAA-0000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-100 uppercase" value={maintenanceFormData.plate} onChange={handleMaintInputChange} /></div>
                  </div>
                  <div className="mt-3 bg-amber-50 border border-amber-100 rounded-md p-2 flex items-start gap-2"><Info size={16} className="text-amber-600 mt-0.5" /><p className="text-xs text-amber-800 leading-tight"><strong>Dica:</strong> Se este serviço for uma <strong>Troca de Óleo</strong>, lembre-se de preencher a "Próxima Revisão".</p></div>
                </div>
                
                {/* Seção de Status do Veículo */}
                <div className="md:col-span-2 grid grid-cols-2 gap-4 bg-red-50 p-3 rounded-lg border border-red-100">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" name="isStopped" id="isStopped" className="w-5 h-5 accent-red-600 cursor-pointer" checked={maintenanceFormData.isStopped} onChange={handleMaintInputChange} />
                    <label htmlFor="isStopped" className="text-sm font-bold text-red-700 cursor-pointer flex items-center gap-1"><AlertOctagon size={16} /> Veículo ficará parado?</label>
                  </div>
                  {maintenanceFormData.isStopped && (<div className="animate-in fade-in slide-in-from-left-2"><label className="block text-xs font-semibold text-red-600 mb-1 flex items-center gap-1"><Clock size={12}/> Previsão de Entrega</label><input type="date" name="returnDate" className="w-full border border-red-300 rounded-md px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-red-500 text-red-800 bg-white" value={maintenanceFormData.returnDate} onChange={handleMaintInputChange} /></div>)}
                </div>

                <div className="md:col-span-2 relative">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Serviço Realizado / Peça</label>
                  </div>
                  <input type="text" name="service" placeholder="Ex: Troca de pastilhas de freio" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.service} onChange={handleMaintInputChange} />
                </div>

                <div><label className="block text-xs font-semibold text-slate-500 mb-1">KM Atual</label><input type="number" name="kmCurrent" placeholder="0" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.kmCurrent} onChange={handleMaintInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 mb-1">Próxima Revisão (KM)</label><input type="number" name="kmNext" placeholder="Opcional" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.kmNext} onChange={handleMaintInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Oficina</label><input type="text" name="workshop" placeholder="Nome da Oficina" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.workshop} onChange={handleMaintInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Custo Total (R$)</label><input type="number" name="cost" step="0.01" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.cost} onChange={handleMaintInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Data do Serviço</label><input type="date" name="date" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={maintenanceFormData.date} onChange={handleMaintInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nota Fiscal / Recibo</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"><input type="file" accept=".pdf,.jpg,.jpeg" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleMaintFileChange} /><div className="flex items-center justify-center gap-2 p-2 text-slate-500 text-sm group-hover:text-amber-600"><Upload size={16} /><span className="truncate max-w-[150px]">{maintenanceFormData.fileName || "Upload PDF/JPEG"}</span></div></div></div>
                
                <div className="md:col-span-2 relative">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Observações</label>
                    <button 
                      type="button"
                      onClick={handleAnalyzeDiagnosis}
                      disabled={isAnalyzingDiagnosis}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 transition-colors"
                    >
                      {isAnalyzingDiagnosis ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12} />}
                      {isAnalyzingDiagnosis ? "Gerando..." : "Sugerir Diagnóstico com IA"}
                    </button>
                  </div>
                  <textarea name="observation" rows="2" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 resize-none" placeholder="Detalhes adicionais..." value={maintenanceFormData.observation} onChange={handleMaintInputChange}></textarea>
                </div>
              </div>
              <div className="pt-4 flex gap-3 border-t border-slate-100 mt-2"><button type="button" onClick={() => setIsMaintenanceFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2"><Save size={18} /> Salvar Serviço</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DA MANUTENÇÃO */}
      {selectedMaintenance && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><FileText size={20} className="text-amber-500" />Resumo da Manutenção</h2><button onClick={() => setSelectedMaintenance(null)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4"><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Serviço Realizado</p><h3 className="text-lg font-bold text-slate-800 leading-tight">{selectedMaintenance.service}</h3></div><div className="text-right"><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Data</p><span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-sm font-medium">{formatDate(selectedMaintenance.date)}</span></div></div>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Veículo</p><div className="text-sm font-medium text-slate-800">{selectedMaintenance.vehicle}</div><div className="text-xs text-slate-500 mt-0.5">{selectedMaintenance.plate}</div></div>
                <div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Oficina</p><div className="text-sm font-medium text-slate-800">{selectedMaintenance.workshop}</div></div>
                <div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Custo</p><div className="text-sm font-bold text-slate-800">{formatCurrency(selectedMaintenance.cost)}</div></div>
                <div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Quilometragem</p><div className="text-sm text-slate-700"><span className="font-medium">{selectedMaintenance.kmCurrent ? selectedMaintenance.kmCurrent.toLocaleString('pt-BR') : 0} km</span>{selectedMaintenance.kmNext && (<span className="block text-xs text-amber-600 mt-0.5">Próx: {selectedMaintenance.kmNext.toLocaleString('pt-BR')} km</span>)}</div></div>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4"><p className="text-xs text-amber-700 font-bold uppercase mb-2 flex items-center gap-2"><AlertCircle size={14} /> Observações</p><p className="text-sm text-slate-700 leading-relaxed italic">"{selectedMaintenance.observation || "Nenhuma observação registrada."}"</p></div>
              {selectedMaintenance.fileName && (
                <div 
                  className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors group"
                  onClick={() => handleOpenFile(selectedMaintenance.fileName)}
                >
                  <div className="bg-white p-2 rounded border border-slate-100 text-blue-500 group-hover:text-blue-600"><FileText size={20} /></div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-slate-700 truncate group-hover:text-blue-800">{selectedMaintenance.fileName}</p>
                    <p className="text-xs text-blue-500 flex items-center gap-1">Clique para visualizar <ExternalLink size={10}/></p>
                  </div>
                </div>
              )}
              <div className="pt-2"><button onClick={() => setSelectedMaintenance(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVA AVARIA (ATUALIZADO - COM EDIÇÃO) */}
      {isAvariaFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-red-600 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><AlertTriangle size={20} className="text-white" />{editingAvariaId ? "Editar Avaria" : "Registrar Avaria"}</h2><button onClick={() => setIsAvariaFormOpen(false)} className="text-white/80 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleAvariaSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Motorista Responsável</label><select name="driver" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500 bg-white" value={avariaFormData.driver} onChange={handleAvariaInputChange} required><option value="">Selecione...</option><optgroup label="Motoristas Freelancers">{driversData.map(d => <option key={`d-${d.id}`} value={d.name}>{d.name}</option>)}</optgroup><optgroup label="Funcionários">{employeeData.map(e => <option key={`e-${e.id}`} value={e.name}>{e.name}</option>)}</optgroup></select></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Número da O.S.</label><input type="text" name="osNumber" placeholder="Ex: OS-1234" required className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500" value={avariaFormData.osNumber} onChange={handleAvariaInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Data do Ocorrido</label><input type="date" name="date" required className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500" value={avariaFormData.date} onChange={handleAvariaInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Parte do Carro</label><select name="carPart" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500 bg-white" value={avariaFormData.carPart} onChange={handleAvariaInputChange} required><option value="">Selecione...</option>{carParts.map(part => <option key={part} value={part}>{part}</option>)}</select></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1 text-red-600">Custo (Repasse)</label><input type="number" name="cost" step="0.01" required className="w-full border border-red-200 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500 text-red-700 font-bold bg-red-50" value={avariaFormData.cost} onChange={handleAvariaInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Foto da Avaria</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group h-24 flex items-center justify-center"><input type="file" accept="image/*,.pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleAvariaFileChange} /><div className="flex flex-col items-center justify-center gap-1 p-2 text-slate-500 text-sm group-hover:text-red-600"><ImageIcon size={24} /><span className="truncate max-w-[200px]">{avariaFormData.file || "Clique para enviar foto"}</span></div></div></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Detalhes da Avaria</label><textarea name="observation" rows="3" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500 resize-none" placeholder="Descreva o dano..." value={avariaFormData.observation} onChange={handleAvariaInputChange}></textarea></div>
              </div>
              <div className="pt-4 flex gap-3 border-t border-slate-100 mt-2"><button type="button" onClick={() => setIsAvariaFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium transition-colors">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-bold flex justify-center items-center gap-2 transition-colors"><Save size={18} /> {editingAvariaId ? "Salvar Alterações" : "Salvar Registro"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DA AVARIA */}
      {selectedAvaria && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-red-600 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><AlertTriangle size={20} className="text-white" />Detalhes da Avaria</h2><button onClick={() => setSelectedAvaria(null)} className="text-white/80 hover:text-white"><X size={24} /></button></div>
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start border-b border-red-100 pb-4"><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Parte Afetada</p><h3 className="text-lg font-bold text-slate-800 leading-tight">{selectedAvaria.carPart}</h3></div><div className="text-right"><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Data</p><span className="bg-red-50 text-red-700 px-2 py-1 rounded text-sm font-medium">{formatDate(selectedAvaria.date)}</span></div></div>
              <div className="grid grid-cols-2 gap-4"><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Motorista</p><div className="text-sm font-medium text-slate-800">{selectedAvaria.driver}</div></div><div><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Número O.S.</p><div className="text-sm font-medium text-slate-800 flex items-center gap-1"><ClipboardList size={14} className="text-slate-400"/> {selectedAvaria.osNumber}</div></div><div className="col-span-2"><p className="text-xs text-slate-500 font-semibold uppercase mb-1">Custo do Conserto (Repasse)</p><div className="text-xl font-bold text-red-600">{formatCurrency(selectedAvaria.cost)}</div></div></div>
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-4"><p className="text-xs text-slate-500 font-bold uppercase mb-2">Descrição do Ocorrido</p><p className="text-sm text-slate-700 leading-relaxed italic">"{selectedAvaria.observation || "Sem detalhes registrados."}"</p></div>
              {selectedAvaria.file && (
                <div 
                  className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors group"
                  onClick={() => handleOpenFile(selectedAvaria.file)}
                >
                  <div className="bg-white p-2 rounded border border-slate-100 text-red-500 group-hover:text-red-600"><ImageIcon size={20} /></div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-slate-700 truncate group-hover:text-red-800">{selectedAvaria.file}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 group-hover:text-red-500">Clique para visualizar <ExternalLink size={10}/></p>
                  </div>
                </div>
              )}
              <div className="pt-2"><button onClick={() => setSelectedAvaria(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VEÍCULO (NOVO/EDITAR) */}
      {isVehicleFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Truck size={20} className="text-amber-500" />{editingVehicleId ? "Editar Veículo" : "Novo Veículo"}</h2><button onClick={() => setIsVehicleFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleVehicleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Marca</label><input type="text" name="brand" required placeholder="Ex: Scania" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={vehicleFormData.brand} onChange={handleVehicleInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Modelo</label><input type="text" name="model" required placeholder="Ex: R450 Highline" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={vehicleFormData.model} onChange={handleVehicleInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Placa</label><input type="text" name="plate" required placeholder="AAA-0000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 uppercase" value={vehicleFormData.plate} onChange={handleVehicleInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cor</label><input type="text" name="color" required placeholder="Ex: Branca" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={vehicleFormData.color} onChange={handleVehicleInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status Operacional</label><select name="status" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={vehicleFormData.status || "Operacional"} onChange={handleVehicleInputChange}><option value="Operacional">Operacional</option><option value="Manutenção">Em Manutenção / Parado</option></select></div>
                <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center gap-3"><input type="checkbox" name="isArmored" id="isArmored" className="w-5 h-5 accent-amber-500" checked={vehicleFormData.isArmored} onChange={handleVehicleInputChange} /><label htmlFor="isArmored" className="text-sm font-medium text-slate-700 flex items-center gap-2 cursor-pointer"><Shield size={18} className="text-amber-600" /> Veículo Blindado?</label></div>
                <div className="col-span-2 border-t border-slate-100 my-2 pt-2"><p className="text-xs font-bold text-slate-400 uppercase mb-3">Dados Técnicos</p><div className="space-y-3"><div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Chassi</label><input type="text" name="chassis" placeholder="Número do Chassi" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={vehicleFormData.chassis} onChange={handleVehicleInputChange} /></div><div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Renavam</label><input type="text" name="renavam" placeholder="Número do Renavam" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={vehicleFormData.renavam} onChange={handleVehicleInputChange} /></div></div></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Foto do Veículo</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group h-24 flex items-center justify-center"><input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleVehicleImageChange} /><div className="flex flex-col items-center justify-center gap-1 p-3 text-slate-500 text-sm group-hover:text-amber-600"><ImageIcon size={24} /><span className="truncate max-w-[200px]">{vehicleFormData.image ? "Imagem Selecionada" : "Clique para adicionar foto"}</span></div></div></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Documento do Veículo (PDF)</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"><input type="file" accept=".pdf,.jpg,.jpeg" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleVehicleFileChange} /><div className="flex items-center justify-center gap-2 p-3 text-slate-500 text-sm group-hover:text-amber-600"><FilePlus size={18} /><span className="truncate max-w-[200px]">{vehicleFormData.docFile || "Clique para fazer upload"}</span></div></div></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsVehicleFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2"><Save size={18} /> {editingVehicleId ? "Salvar Alterações" : "Adicionar Veículo"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DO VEÍCULO (NOVO) */}
      {selectedVehicle && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Truck size={20} className="text-amber-500" />Detalhes do Veículo</h2><button onClick={() => setSelectedVehicle(null)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
             <div className="p-0">
               {selectedVehicle.image && (<div className="h-48 w-full bg-slate-100 relative"><img src={selectedVehicle.image} className="w-full h-full object-cover" /></div>)}
               <div className="p-6 space-y-4">
                 <div className="flex justify-between items-start"><div><h3 className="text-xl font-bold text-slate-800">{selectedVehicle.brand} {selectedVehicle.model}</h3><p className="text-sm text-slate-500">Placa: {selectedVehicle.plate}</p></div><div className={`px-3 py-1 rounded-full text-xs font-bold ${selectedVehicle.status === 'Operacional' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{selectedVehicle.status}</div></div>
                 <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                   <div><p className="text-slate-400 text-xs uppercase">Renavam</p><p className="font-semibold text-slate-700">{selectedVehicle.renavam}</p></div>
                   <div><p className="text-slate-400 text-xs uppercase">Chassi</p><p className="font-semibold text-slate-700">{selectedVehicle.chassis}</p></div>
                   <div><p className="text-slate-400 text-xs uppercase">Cor</p><p className="font-semibold text-slate-700">{selectedVehicle.color}</p></div>
                   <div><p className="text-slate-400 text-xs uppercase">Blindado</p><p className="font-semibold text-slate-700">{selectedVehicle.isArmored ? "Sim" : "Não"}</p></div>
                 </div>
                 
                 {/* Visualização de Arquivo com Ação de Clique */}
                 {selectedVehicle.docFile && (
                   <div 
                     className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded border border-blue-100 mt-2 cursor-pointer hover:bg-blue-100 transition-colors"
                     onClick={() => handleOpenFile(selectedVehicle.docFile)}
                   >
                     <FileText size={14} />
                     <span className="truncate">{selectedVehicle.docFile}</span>
                     <ExternalLink size={10} className="ml-auto" />
                   </div>
                 )}
                 
                 <div className="pt-2"><button onClick={() => setSelectedVehicle(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
               </div>
             </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVA OFICINA */}
      {isWorkshopFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Store size={20} className="text-amber-500" />{editingWorkshopId ? "Editar Oficina" : "Nova Oficina"}</h2><button onClick={() => setIsWorkshopFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleWorkshopSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nome da Oficina</label><input type="text" name="name" required placeholder="Ex: Auto Elétrica Central" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={workshopFormData.name} onChange={handleWorkshopInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Endereço</label><input type="text" name="address" placeholder="Rua, Número, Bairro, Cidade" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={workshopFormData.address} onChange={handleWorkshopInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nome do Contato</label><input type="text" name="contact" placeholder="Gerente / Atendente" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={workshopFormData.contact} onChange={handleWorkshopInputChange} /></div>
                <div><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Telefone / WhatsApp</label><input type="text" name="phone" placeholder="(00) 00000-0000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={workshopFormData.phone} onChange={handleWorkshopInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label><input type="email" name="email" placeholder="oficina@exemplo.com" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={workshopFormData.email} onChange={handleWorkshopInputChange} /></div>
                <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center gap-3"><input type="checkbox" name="isPartner" id="isPartner" className="w-5 h-5 accent-amber-500 cursor-pointer" checked={workshopFormData.isPartner} onChange={handleWorkshopInputChange} /><label htmlFor="isPartner" className="text-sm font-bold text-slate-700 flex items-center gap-2 cursor-pointer"><Receipt size={18} className="text-green-600" /> Oficina Parceira (Aceita Faturado?)</label></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Observações</label><textarea name="observation" rows="3" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 resize-none" placeholder="Detalhes sobre pagamento, horários, especialidades..." value={workshopFormData.observation} onChange={handleWorkshopInputChange}></textarea></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsWorkshopFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2"><Save size={18} /> Salvar Oficina</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DA OFICINA */}
      {selectedWorkshop && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Store size={20} className="text-amber-500" />Detalhes da Oficina</h2><button onClick={() => setSelectedWorkshop(null)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <div className="p-6 space-y-6">
              <div className="text-center pb-4 border-b border-slate-100"><div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400"><Store size={32} /></div><h3 className="text-xl font-bold text-slate-800">{selectedWorkshop.name}</h3>{selectedWorkshop.isPartner ? (<span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200"><CheckCircle size={14} /> Parceiro Faturado</span>) : (<span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200"><XCircle size={14} /> Pagamento à Vista</span>)}</div>
              <div className="space-y-4">
                <div className="flex items-start gap-3"><MapPin className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Endereço</p><p className="text-sm text-slate-700">{selectedWorkshop.address || "Não informado"}</p></div></div>
                <div className="flex items-start gap-3"><Users className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Contato</p><p className="text-sm text-slate-700">{selectedWorkshop.contact || "-"}</p></div></div>
                <div className="flex items-start gap-3"><Phone className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Telefone</p><p className="text-sm text-slate-700 font-mono">{selectedWorkshop.phone || "-"}</p></div></div>
                <div className="flex items-start gap-3"><Mail className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Email</p><p className="text-sm text-slate-700">{selectedWorkshop.email || "-"}</p></div></div>
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-100 mt-4"><p className="text-xs text-amber-700 font-bold uppercase mb-2 flex items-center gap-2"><Info size={14} /> Observações</p><p className="text-sm text-slate-700 italic">"{selectedWorkshop.observation || "Sem observações adicionais."}"</p></div>
              </div>
              <div className="pt-2"><button onClick={() => setSelectedWorkshop(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVO FORNECEDOR */}
      {isSupplierFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Building size={20} className="text-amber-500" />{editingSupplierId ? "Editar Fornecedor" : "Novo Fornecedor"}</h2><button onClick={() => setIsSupplierFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleSupplierSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nome / Razão Social</label><input type="text" name="name" required placeholder="Ex: Peças & Cia" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.name} onChange={handleSupplierInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tipo Documento</label><select name="docType" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={supplierFormData.docType} onChange={handleSupplierInputChange}><option value="CNPJ">CNPJ</option><option value="CPF">CPF</option></select></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Documento</label><input type="text" name="document" placeholder="00.000.000/0000-00" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.document} onChange={handleSupplierInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Categoria</label><select name="category" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={supplierFormData.category} onChange={handleSupplierInputChange}>{supplierCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Contato</label><input type="text" name="contact" placeholder="Nome do Vendedor" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.contact} onChange={handleSupplierInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Telefone</label><input type="text" name="phone" placeholder="(00) 0000-0000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.phone} onChange={handleSupplierInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label><input type="email" name="email" placeholder="email@exemplo.com" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.email} onChange={handleSupplierInputChange} /></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Endereço</label><input type="text" name="address" placeholder="Rua, Número, Bairro" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={supplierFormData.address} onChange={handleSupplierInputChange} /></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsSupplierFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2"><Save size={18} /> {editingSupplierId ? "Salvar Alterações" : "Salvar Fornecedor"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DO FORNECEDOR */}
      {selectedSupplier && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><Building size={20} className="text-amber-500" />Detalhes do Fornecedor</h2><button onClick={() => setSelectedSupplier(null)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <div className="p-6 space-y-6">
              <div className="text-center pb-4 border-b border-slate-100"><div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400"><Building size={32} /></div><h3 className="text-xl font-bold text-slate-800">{selectedSupplier.name}</h3><span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">{selectedSupplier.category}</span></div>
              <div className="space-y-4">
                <div className="flex items-start gap-3"><FileText className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Documento ({selectedSupplier.docType})</p><p className="text-sm text-slate-700 font-mono">{selectedSupplier.document}</p></div></div>
                <div className="flex items-start gap-3"><Users className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Contato</p><p className="text-sm text-slate-700">{selectedSupplier.contact || "-"}</p></div></div>
                <div className="flex items-start gap-3"><Phone className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Telefone</p><p className="text-sm text-slate-700 font-mono">{selectedSupplier.phone || "-"}</p></div></div>
                <div className="flex items-start gap-3"><Mail className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Email</p><p className="text-sm text-slate-700">{selectedSupplier.email || "-"}</p></div></div>
                <div className="flex items-start gap-3"><MapPin className="text-slate-400 shrink-0 mt-1" size={20} /><div><p className="text-xs text-slate-500 font-semibold uppercase">Endereço</p><p className="text-sm text-slate-700">{selectedSupplier.address || "-"}</p></div></div>
              </div>
              <div className="pt-2"><button onClick={() => setSelectedSupplier(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg transition-colors">Fechar</button></div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: FUNCIONÁRIO (NOVO/EDITAR) */}
      {isEmployeeFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><User size={20} className="text-amber-500" />{editingEmployeeId ? "Editar Funcionário" : "Novo Funcionário"}</h2><button onClick={() => setIsEmployeeFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleEmployeeSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nome Completo</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500"><User size={18} className="text-slate-400 mr-2" /><input type="text" name="name" required placeholder="Ex: João da Silva" className="w-full outline-none text-sm text-slate-800" value={employeeFormData.name} onChange={handleEmployeeInputChange} /></div></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Data de Nascimento</label><input type="date" name="birthDate" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={employeeFormData.birthDate} onChange={handleEmployeeInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Matrícula / ID</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500"><CreditCard size={18} className="text-slate-400 mr-2" /><input type="text" name="employeeId" placeholder="0000" className="w-full outline-none text-sm text-slate-800" value={employeeFormData.employeeId} onChange={handleEmployeeInputChange} /></div></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Função / Cargo</label><input type="text" name="role" required placeholder="Ex: Motorista" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={employeeFormData.role} onChange={handleEmployeeInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Departamento</label><select name="department" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={employeeFormData.department} onChange={handleEmployeeInputChange}><option value="">Selecione...</option><option value="Administrativo">Administrativo</option><option value="Operacional">Operacional</option><option value="Financeiro">Financeiro</option><option value="RH">RH</option><option value="Logística">Logística</option></select></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Data de Admissão</label><input type="date" name="admissionDate" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={employeeFormData.admissionDate} onChange={handleEmployeeInputChange} /></div>
                <div className="col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Celular / WhatsApp</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500"><Phone size={18} className="text-slate-400 mr-2" /><input type="text" name="phone" placeholder="(00) 00000-0000" className="w-full outline-none text-sm text-slate-800" value={employeeFormData.phone} onChange={handleEmployeeInputChange} /></div></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Chave Pix</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500 bg-amber-50 border-amber-200"><QrCode size={18} className="text-amber-600 mr-2" /><input type="text" name="pixKey" placeholder="CPF, Email ou Telefone" className="w-full outline-none text-sm text-slate-800 bg-transparent" value={employeeFormData.pixKey} onChange={handleEmployeeInputChange} /></div></div>
                <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Foto 3x4</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group h-24 flex items-center justify-center overflow-hidden"><input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleEmployeePhotoChange} />{employeeFormData.photo ? (<div className="flex items-center gap-4"><img src={employeeFormData.photo} alt="Preview" className="h-20 w-16 object-cover rounded border border-slate-200" /><span className="text-sm text-green-600 font-medium flex items-center gap-1"><CheckCircle size={16} /> Foto selecionada</span></div>) : (<div className="flex flex-col items-center justify-center gap-1 p-2 text-slate-400 text-xs text-center group-hover:text-amber-600"><ImageIcon size={24} /><span>Clique para enviar foto</span></div>)}</div></div>
              </div>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsEmployeeFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium transition-colors">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2 transition-colors"><Save size={18} /> {editingEmployeeId ? "Salvar Alterações" : "Cadastrar Funcionário"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DO FUNCIONÁRIO */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 h-32 relative"><button onClick={() => setSelectedEmployee(null)} className="absolute top-4 right-4 text-white/70 hover:text-white"><X size={24} /></button><div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 h-40 bg-white rounded-lg shadow-md border-4 border-white overflow-hidden">{selectedEmployee.photo ? (<img src={selectedEmployee.photo} alt={selectedEmployee.name} className="w-full h-full object-cover" />) : (<div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400"><User size={48} /></div>)}</div></div>
            <div className="pt-20 pb-8 px-8 text-center space-y-5">
              <div><h3 className="text-2xl font-bold text-slate-800 leading-tight">{selectedEmployee.name}</h3><div className="flex justify-center items-center gap-2 mt-1"><p className="text-base text-amber-600 font-medium uppercase">{selectedEmployee.role}</p>{selectedEmployee.phone && (<span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1"><Phone size={10} /> {selectedEmployee.phone}</span>)}</div></div>
              <div className="grid grid-cols-2 gap-4 text-left bg-slate-50 p-5 rounded-lg border border-slate-100 text-sm"><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Departamento</p><p className="font-bold text-slate-700 text-base">{selectedEmployee.department || "-"}</p></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Matrícula</p><p className="font-bold text-slate-700 text-base">{selectedEmployee.employeeId || "-"}</p></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Admissão</p><p className="font-bold text-slate-700 text-base">{formatDate(selectedEmployee.admissionDate)}</p></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Nascimento</p><p className="font-bold text-slate-700 text-base">{formatDate(selectedEmployee.birthDate)}</p></div><div className="col-span-2 pt-3 mt-1 border-t border-slate-200"><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1 flex items-center gap-1"><QrCode size={12} /> Chave Pix</p><p className="font-mono text-slate-700 bg-white px-2 py-1 rounded border border-slate-200 text-center text-xs select-all">{selectedEmployee.pixKey || "Não cadastrada"}</p></div></div>
              <button onClick={() => setSelectedEmployee(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-lg transition-colors uppercase text-sm tracking-wide">Fechar Visualização</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MOTORISTA FREELANCER (NOVO/EDITAR) */}
      {isDriverFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center"><h2 className="text-white font-bold text-lg flex items-center gap-2"><UserCog size={20} className="text-amber-500" />{editingDriverId ? "Editar Motorista" : "Novo Motorista (Free)"}</h2><button onClick={() => setIsDriverFormOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button></div>
            <form onSubmit={handleDriverSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200"><h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1"><User size={14}/> Dados Pessoais</h3><div className="grid grid-cols-2 gap-4"><div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Nome Completo</label><input type="text" name="name" required placeholder="Ex: Marcos Oliveira" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={driverFormData.name} onChange={handleDriverInputChange} /></div><div><label className="block text-xs font-semibold text-slate-500 mb-1">Data de Nascimento</label><input type="date" name="birthDate" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={driverFormData.birthDate} onChange={handleDriverInputChange} /></div><div><label className="block text-xs font-semibold text-slate-500 mb-1">Celular / WhatsApp</label><input type="text" name="phone" placeholder="(00) 90000-0000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={driverFormData.phone} onChange={handleDriverInputChange} /></div></div></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nº CNH</label><input type="text" name="cnhNumber" placeholder="00000000000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500" value={driverFormData.cnhNumber} onChange={handleDriverInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Categoria CNH</label><input type="text" name="cnhCategory" placeholder="Ex: AE" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 uppercase" value={driverFormData.cnhCategory} onChange={handleDriverInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Matrícula (ID)</label><input type="text" name="matricula" placeholder="FREE-000" className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 uppercase" value={driverFormData.matricula} onChange={handleDriverInputChange} /></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Senha Abastecimento</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500"><Key size={16} className="text-slate-400 mr-2" /><input type="text" name="fuelPassword" placeholder="****" className="w-full outline-none text-sm text-slate-800" value={driverFormData.fuelPassword} onChange={handleDriverInputChange} /></div></div>
                <div className="md:col-span-2"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Chave PIX</label><div className="flex items-center border border-slate-300 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-amber-500 bg-amber-50 border-amber-200"><QrCode size={16} className="text-amber-600 mr-2" /><input type="text" name="pixKey" placeholder="CPF, Email ou Telefone" className="w-full outline-none text-sm text-slate-800 bg-transparent" value={driverFormData.pixKey} onChange={handleDriverInputChange} /></div></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Foto 3x4</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group h-28 flex items-center justify-center overflow-hidden"><input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={handleDriverPhotoChange} />{driverFormData.photo ? (<img src={driverFormData.photo} alt="Preview" className="w-full h-full object-cover" />) : (<div className="flex flex-col items-center justify-center gap-1 p-2 text-slate-400 text-xs text-center group-hover:text-amber-600"><ImageIcon size={24} /><span>Foto do Motorista</span></div>)}</div></div>
                <div className="md:col-span-1"><label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Documentos (CNH/Comp)</label><div className="relative border border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group h-28 flex items-center justify-center"><input type="file" accept=".pdf,.jpg,.jpeg" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleDriverFileChange} /><div className="flex flex-col items-center justify-center gap-1 p-2 text-slate-500 text-xs text-center group-hover:text-amber-600"><FilePlus size={24} /><span className="truncate max-w-[150px]">{driverFormData.docFile || "Upload Documentos"}</span></div></div></div>
                <div className="md:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 mt-2"><div className="flex items-center gap-3 mb-2"><input type="checkbox" name="isBilingual" id="isBilingual" className="w-5 h-5 accent-amber-500 cursor-pointer" checked={driverFormData.isBilingual} onChange={handleDriverInputChange} /><label htmlFor="isBilingual" className="text-sm font-bold text-slate-700 cursor-pointer flex items-center gap-1">Motorista Bilíngue?</label></div>{driverFormData.isBilingual && (<div className="animate-in fade-in slide-in-from-top-1"><label className="block text-xs font-semibold text-slate-500 mb-1">Quais idiomas?</label><input type="text" name="languages" placeholder="Ex: Inglês, Espanhol" className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white" value={driverFormData.languages} onChange={handleDriverInputChange} /></div>)}</div>
              </div>
              <div className="pt-4 flex gap-3 border-t border-slate-100 mt-2"><button type="button" onClick={() => setIsDriverFormOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 font-medium transition-colors">Cancelar</button><button type="submit" className="flex-1 px-4 py-2 bg-amber-500 text-slate-900 rounded-md hover:bg-amber-400 font-bold flex justify-center items-center gap-2 transition-colors"><Save size={18} /> {editingDriverId ? "Salvar Alterações" : "Cadastrar Motorista"}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DO MOTORISTA */}
      {selectedDriver && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 h-32 relative"><button onClick={() => setSelectedDriver(null)} className="absolute top-4 right-4 text-white/70 hover:text-white"><X size={24} /></button><div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 h-40 bg-white rounded-lg shadow-md border-4 border-white overflow-hidden">{selectedDriver.photo ? (<img src={selectedDriver.photo} alt={selectedDriver.name} className="w-full h-full object-cover" />) : (<div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400"><UserCog size={48} /></div>)}</div></div>
            <div className="pt-20 pb-8 px-8 text-center space-y-5">
              <div><h3 className="text-2xl font-bold text-slate-800 leading-tight">{selectedDriver.name}</h3><p className="text-base text-amber-600 font-medium uppercase mt-1 flex justify-center items-center gap-2"><Phone size={14} /> {selectedDriver.phone}</p></div>
              <div className="grid grid-cols-2 gap-4 text-left bg-slate-50 p-5 rounded-lg border border-slate-100 text-sm"><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Matrícula</p><p className="font-bold text-slate-700 text-base">{selectedDriver.matricula || "-"}</p></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">CNH / Categoria</p><p className="font-bold text-slate-700 text-base">{selectedDriver.cnhCategory ? `Cat. ${selectedDriver.cnhCategory}` : "-"}</p><p className="text-xs text-slate-500 font-mono">{selectedDriver.cnhNumber}</p></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Senha Abast.</p><div className="flex items-center gap-1 font-bold text-slate-700 text-base bg-white px-2 py-1 rounded border border-slate-200 w-fit"><Key size={12} className="text-slate-400" />{selectedDriver.fuelPassword || "****"}</div></div><div><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1">Nascimento</p><p className="font-bold text-slate-700 text-base">{formatDate(selectedDriver.birthDate)}</p></div><div className="col-span-2 mt-2 pt-2 border-t border-slate-200"><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1 flex items-center gap-1"><QrCode size={12} /> Chave Pix</p><p className="font-mono text-slate-700 bg-amber-50 px-2 py-1 rounded border border-amber-100 text-center select-all">{selectedDriver.pixKey || "Não cadastrada"}</p></div>{selectedDriver.isBilingual && (<div className="col-span-2 pt-2 border-t border-slate-100"><p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-1 flex items-center gap-1"><Globe size={12} /> Idiomas</p><p className="font-medium text-slate-700">{selectedDriver.languages}</p></div>)}</div>
              
              {/* Visualização de Documento com Ação de Clique */}
              {selectedDriver.docFile && (
                <div 
                  className="flex items-center justify-center gap-2 text-xs text-blue-500 bg-blue-50 p-2 rounded border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors"
                  onClick={() => handleOpenFile(selectedDriver.docFile)}
                >
                  <FileText size={14} />
                  <span>Documento anexado: {selectedDriver.docFile}</span>
                  <ExternalLink size={10} className="ml-1" />
                </div>
              )}

              <button onClick={() => setSelectedDriver(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-lg transition-colors uppercase text-sm tracking-wide">Fechar Visualização</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}