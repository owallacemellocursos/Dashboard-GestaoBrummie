import React, { useState, useMemo, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { 
  LayoutDashboard, History, Droplet, Plus, Calendar, Wrench, 
  Upload, X, AlertTriangle, Car, Pencil, Trash2, Search, FileText, Shield, Fuel, Camera, Image as ImageIcon
} from 'lucide-react';

// --- MOCK DATA (Veículos iniciais mantidos para uso do sistema) ---

const INITIAL_VEHICLES = [
  { id: 1, model: "AUDI A8", plate: "LSW9C12", chassi: "9999999999", renavam: "123456789", color: "Preto", isArmored: true, year: "2023", fuel: "Gasolina", photo: null },
  { id: 2, model: "BMW SÉRIE 745", plate: "RKP4D79", chassi: "8888888888", renavam: "987654321", color: "Prata", isArmored: true, year: "2024", fuel: "Gasolina", photo: null },
  { id: 3, model: "COMMANDER", plate: "TCU0G08", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2022", fuel: "Diesel", photo: null },
  { id: 4, model: "COROLLA", plate: "RIV5H37", chassi: "", renavam: "", color: "Prata", isArmored: false, year: "2021", fuel: "Flex", photo: null },
  { id: 5, model: "COROLLA", plate: "RJZ9B09", chassi: "", renavam: "", color: "Preto", isArmored: false, year: "2022", fuel: "Flex", photo: null },
  { id: 6, model: "COROLLA", plate: "SRS5I02", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2023", fuel: "Flex", photo: null },
  { id: 7, model: "DISCOVERY SPORT", plate: "FWT9A52", chassi: "", renavam: "", color: "Cinza", isArmored: false, year: "2020", fuel: "Diesel", photo: null },
  { id: 8, model: "FUSION", plate: "GGM2G76", chassi: "", renavam: "", color: "Preto", isArmored: true, year: "2018", fuel: "Gasolina", photo: null },
  { id: 9, model: "FUSION", plate: "FKJ3C99", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2019", fuel: "Flex", photo: null },
  { id: 10, model: "FUSION", plate: "QPO3E59", chassi: "", renavam: "", color: "Preto", isArmored: false, year: "2017", fuel: "Gasolina", photo: null },
  { id: 11, model: "FUSION", plate: "QQQ3845", chassi: "", renavam: "", color: "Prata", isArmored: true, year: "2018", fuel: "Gasolina", photo: null },
  { id: 12, model: "FUSION", plate: "FSZ4635", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2019", fuel: "Flex", photo: null },
  { id: 13, model: "FUSION", plate: "QNJ6B71", chassi: "", renavam: "", color: "Preto", isArmored: false, year: "2017", fuel: "Gasolina", photo: null },
  { id: 14, model: "JUMPY", plate: "LUG7G49", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2023", fuel: "Diesel", photo: null },
  { id: 15, model: "JUMPY", plate: "SRT0I11", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2024", fuel: "Diesel", photo: null },
  { id: 16, model: "MASTER", plate: "SVA8B50", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2022", fuel: "Diesel", photo: null },
  { id: 17, model: "VITO T119", plate: "LMI9D24", chassi: "", renavam: "", color: "Prata", isArmored: false, year: "2016", fuel: "Flex", photo: null },
  { id: 18, model: "VITO T119", plate: "KXC8J62", chassi: "", renavam: "", color: "Preto", isArmored: false, year: "2017", fuel: "Flex", photo: null },
  { id: 19, model: "SPRINTER", plate: "GGU6B02", chassi: "", renavam: "", color: "Branco", isArmored: false, year: "2021", fuel: "Diesel", photo: null }
];

// --- MOCK DATA (Histórico Limpo) ---
const INITIAL_HISTORY = [];

const OIL_DATA = [
  { vehicle: "FUSION", plate: "GGM2G76", currentKm: 145671, nextKm: 152929, status: "OK" },
  { vehicle: "FUSION", plate: "FKJ3C99", currentKm: 97844, nextKm: 99000, status: "Warning" },
  { vehicle: "FUSION", plate: "QPO3E59", currentKm: 137780, nextKm: 147700, status: "OK" },
  { vehicle: "FUSION", plate: "QQQ3845", currentKm: 114487, nextKm: 119000, status: "OK" },
  { vehicle: "FUSION", plate: "FSZ4635", currentKm: 150179, nextKm: 160000, status: "OK" },
  { vehicle: "COROLLA", plate: "SRS5I02", currentKm: 31800, nextKm: 32000, status: "Critical" },
  { vehicle: "AUDI A8", plate: "LSW9C12", currentKm: 14080, nextKm: 15000, status: "OK" },
  { vehicle: "COROLLA", plate: "RJZ9B09", currentKm: 144402, nextKm: 145000, status: "Warning" },
];

// --- UTILS ---

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const extractWorkshop = (comment) => {
  if (!comment) return "N/A";
  const parts = comment.split('-');
  if (parts.length > 1) {
    return parts[parts.length - 1].trim();
  }
  return "Não identificado";
};

// --- COMPONENTS ---

// 1. Sidebar
const Sidebar = ({ activeTab, setActiveTab }) => (
  <div className="w-64 bg-[#001f3f] text-white flex flex-col h-full shadow-xl fixed md:relative z-20">
    <div className="p-6 border-b border-blue-800">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Wrench className="w-6 h-6 text-blue-300" />
        Gestão Brummie
      </h1>
    </div>
    <nav className="flex-1 p-4 space-y-2">
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-800'}`}
      >
        <LayoutDashboard className="w-5 h-5" />
        Visão Geral
      </button>
      <button
        onClick={() => setActiveTab('vehicles')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'vehicles' ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-800'}`}
      >
        <Car className="w-5 h-5" />
        Veículos
      </button>
      <button
        onClick={() => setActiveTab('history')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-800'}`}
      >
        <History className="w-5 h-5" />
        Histórico Veicular
      </button>
      <button
        onClick={() => setActiveTab('oil')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'oil' ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-800'}`}
      >
        <Droplet className="w-5 h-5" />
        Troca de Óleo
      </button>
    </nav>
    <div className="p-4 border-t border-blue-800 text-xs text-blue-300 text-center">
      v1.3.1 - Frotas Brummie
    </div>
  </div>
);

// 2. Dashboard View
const DashboardView = ({ data, dateFilter, setDateFilter }) => {
  // Filter logic
  const filteredData = useMemo(() => {
    if (!dateFilter.start && !dateFilter.end) return data;
    const start = dateFilter.start ? new Date(dateFilter.start) : new Date('1900-01-01');
    const end = dateFilter.end ? new Date(dateFilter.end) : new Date('2100-01-01');
    return data.filter(item => {
      const d = new Date(item.date);
      return d >= start && d <= end;
    });
  }, [data, dateFilter]);

  // KPIs
  const totalSpent = filteredData.reduce((acc, curr) => acc + curr.cost, 0);
  const avgSpent = filteredData.length > 0 ? totalSpent / filteredData.length : 0;
  
  // Chart Prep
  const categoryData = useMemo(() => {
    const acc = {};
    filteredData.forEach(item => {
      acc[item.item] = (acc[item.item] || 0) + item.cost;
    });
    return Object.keys(acc).map(key => ({ name: key, value: acc[key] }));
  }, [filteredData]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  if (filteredData.length === 0) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800">Visão Geral</h2>
          <div className="flex gap-2 items-center mt-2 md:mt-0">
             <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-500">Sem dados para o período selecionado</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center bg-white p-12 rounded-lg shadow-sm text-center">
          <div className="bg-blue-50 p-4 rounded-full mb-4">
             <LayoutDashboard className="w-12 h-12 text-blue-900" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">Nenhum Registro Encontrado</h3>
          <p className="text-gray-500 mt-2 max-w-md">
            O histórico de manutenção está vazio. Adicione um "Novo Serviço" para começar a visualizar os indicadores e gráficos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">Visão Geral</h2>
        <div className="flex gap-2 items-center mt-2 md:mt-0">
          <Calendar className="w-4 h-4 text-gray-500" />
          <input 
            type="date" 
            className="border p-2 rounded text-sm"
            value={dateFilter.start} 
            onChange={(e) => setDateFilter({...dateFilter, start: e.target.value})} 
          />
          <span className="text-gray-400">até</span>
          <input 
            type="date" 
            className="border p-2 rounded text-sm"
            value={dateFilter.end} 
            onChange={(e) => setDateFilter({...dateFilter, end: e.target.value})} 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-600">
          <p className="text-gray-500 text-sm font-semibold">VALOR TOTAL GASTO</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <p className="text-gray-500 text-sm font-semibold">MÉDIA POR SERVIÇO</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{formatCurrency(avgSpent)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <p className="text-gray-500 text-sm font-semibold">SERVIÇOS REALIZADOS</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{filteredData.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Custos por Categoria</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Histórico de Custos</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredData.slice(-10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(str) => new Date(str).toLocaleDateString()} />
                <YAxis />
                <RechartsTooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="cost" fill="#001f3f" name="Custo (R$)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. Vehicles View (UPDATED - Displays Photo)
const VehiclesView = ({ vehicles, onAdd, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVehicles = vehicles.filter(v => 
    v.model.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.plate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow-sm gap-4">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Car className="w-6 h-6 text-blue-900" />
          Frota de Veículos
        </h2>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Buscar modelo ou placa..."
              className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={onAdd}
            className="bg-blue-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-800 shadow-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Adicionar Carro
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => (
          <div key={vehicle.id} className="bg-white rounded-lg shadow-md overflow-hidden border-l-4 border-blue-900 flex flex-col group">
             {/* Photo Area */}
             <div className="h-48 w-full bg-gray-200 relative">
               {vehicle.photo ? (
                 <img 
                  src={vehicle.photo} 
                  alt={`${vehicle.model} - ${vehicle.plate}`} 
                  className="w-full h-full object-cover"
                />
               ) : (
                 <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                   <Car className="w-16 h-16 mb-2" />
                   <span className="text-sm">Sem Foto</span>
                 </div>
               )}
               {vehicle.isArmored && (
                <div className="absolute top-2 right-2 bg-gray-900/80 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1 shadow-sm">
                  <Shield className="w-3 h-3" /> Blindado
                </div>
               )}
             </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{vehicle.model}</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-mono font-bold border border-gray-200">
                    {vehicle.plate}
                  </span>
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs flex items-center gap-1 border border-blue-100">
                    <div className="w-2 h-2 rounded-full border border-gray-300" style={{backgroundColor: vehicle.color === 'Branco' ? '#ffffff' : vehicle.color}}></div>
                    {vehicle.color || 'Cor N/A'}
                  </span>
                </div>
                
                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between border-b border-gray-100 pb-1">
                    <span>Ano:</span> <span className="font-medium">{vehicle.year || '-'}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 pb-1">
                    <span>Combustível:</span> <span className="font-medium">{vehicle.fuel || '-'}</span>
                  </div>
                  {vehicle.chassi && (
                    <div className="flex justify-between border-b border-gray-100 pb-1" title={vehicle.chassi}>
                    <span>Chassi:</span> <span className="font-mono truncate max-w-[120px]">{vehicle.chassi}</span>
                  </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
                <button 
                  onClick={() => onEdit(vehicle)}
                  className="flex items-center gap-1 px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors text-sm font-medium"
                >
                  <Pencil className="w-4 h-4" /> Editar
                </button>
                <button 
                  onClick={() => onDelete(vehicle.id)}
                  className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors text-sm font-medium"
                >
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredVehicles.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Nenhum veículo encontrado com este termo.
        </div>
      )}
    </div>
  );
};

// 4. Vehicle Modal (UPDATED - Handles Photo Upload)
const VehicleModal = ({ isOpen, onClose, onSave, vehicleToEdit }) => {
  const [formData, setFormData] = useState({
    model: '',
    plate: '',
    chassi: '',
    renavam: '',
    color: '',
    isArmored: false,
    year: '',
    fuel: 'Flex',
    photo: null
  });

  const fileInputRef = useRef(null);

  React.useEffect(() => {
    if (vehicleToEdit) {
      setFormData({ 
        model: vehicleToEdit.model || '', 
        plate: vehicleToEdit.plate || '',
        chassi: vehicleToEdit.chassi || '',
        renavam: vehicleToEdit.renavam || '',
        color: vehicleToEdit.color || '',
        isArmored: vehicleToEdit.isArmored || false,
        year: vehicleToEdit.year || '',
        fuel: vehicleToEdit.fuel || 'Flex',
        photo: vehicleToEdit.photo || null
      });
    } else {
      setFormData({ 
        model: '', 
        plate: '',
        chassi: '',
        renavam: '',
        color: '',
        isArmored: false,
        year: '',
        fuel: 'Flex',
        photo: null
      });
    }
  }, [vehicleToEdit, isOpen]);

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData(prev => ({ ...prev, photo: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-blue-900 p-4 flex justify-between items-center text-white shrink-0">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Car className="w-5 h-5" />
            {vehicleToEdit ? 'Editar Veículo' : 'Cadastrar Novo Veículo'}
          </h3>
          <button onClick={onClose} className="hover:bg-blue-800 p-1 rounded"><X className="w-5 h-5" /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
          
          {/* Photo Upload Section */}
          <div className="flex flex-col items-center justify-center mb-4">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 group">
              {formData.photo ? (
                <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Camera className="w-8 h-8 mb-1" />
                  <span className="text-xs">Adicionar Foto</span>
                </div>
              )}
              
              {/* Overlay for hover */}
              <div 
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <div className="mt-2 flex gap-2">
               <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                {formData.photo ? 'Alterar Foto' : 'Carregar Foto'}
              </button>
              {formData.photo && (
                <button 
                  type="button" 
                  onClick={removePhoto}
                  className="text-xs text-red-500 hover:underline font-medium"
                >
                  Remover
                </button>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handlePhotoUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* Dados Principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Modelo do Veículo</label>
              <input 
                type="text" 
                required
                placeholder="Ex: FUSION TITANIUM"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.model}
                onChange={e => setFormData({...formData, model: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Placa</label>
              <input 
                type="text" 
                required
                placeholder="Ex: ABC1D23"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 uppercase font-mono"
                value={formData.plate}
                onChange={e => setFormData({...formData, plate: e.target.value.toUpperCase()})}
              />
            </div>
          </div>

          {/* Dados Técnicos 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cor</label>
              <input 
                type="text" 
                placeholder="Ex: Preto"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.color}
                onChange={e => setFormData({...formData, color: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ano Fab./Modelo</label>
              <input 
                type="number" 
                placeholder="Ex: 2024"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.year}
                onChange={e => setFormData({...formData, year: e.target.value})}
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Combustível</label>
              <select 
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.fuel}
                onChange={e => setFormData({...formData, fuel: e.target.value})}
              >
                <option value="Gasolina">Gasolina</option>
                <option value="Etanol">Etanol</option>
                <option value="Diesel">Diesel</option>
                <option value="Flex">Flex</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Elétrico">Elétrico</option>
              </select>
            </div>
          </div>

          {/* Dados Técnicos 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chassi (VIN)</label>
              <input 
                type="text" 
                placeholder="Número do Chassi"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 font-mono uppercase"
                value={formData.chassi}
                onChange={e => setFormData({...formData, chassi: e.target.value.toUpperCase()})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Renavam</label>
              <input 
                type="text" 
                placeholder="Número do Renavam"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                value={formData.renavam}
                onChange={e => setFormData({...formData, renavam: e.target.value})}
              />
            </div>
          </div>

          {/* Blindagem */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="flex items-center h-5">
                <input
                  id="armored"
                  type="checkbox"
                  className="focus:ring-blue-500 h-4 w-4 text-blue-900 border-gray-300 rounded"
                  checked={formData.isArmored}
                  onChange={e => setFormData({...formData, isArmored: e.target.checked})}
                />
              </div>
              <div className="ml-2 text-sm">
                <label htmlFor="armored" className="font-medium text-gray-700 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Veículo Blindado
                </label>
                <p className="text-gray-500 text-xs">Marque se o veículo possui blindagem certificada.</p>
              </div>
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3 border-t shrink-0">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition-colors font-medium shadow-sm flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              {vehicleToEdit ? 'Salvar Alterações' : 'Cadastrar Carro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 5. History View
const HistoryView = ({ data, vehicles }) => {
  const [filters, setFilters] = useState({
    plate: '',
    model: '',
    workshop: '',
    minCost: '',
    maxCost: '',
    dateStart: '',
    dateEnd: ''
  });

  // Extract unique models from the current vehicle list (instead of history, to capture new cars even if they have no history)
  const uniqueModels = [...new Set(vehicles.map(v => v.model))];
  const uniqueWorkshops = [...new Set(data.map(i => extractWorkshop(i.comment)))];

  const filteredData = data.filter(item => {
    const workshop = extractWorkshop(item.comment);
    const matchesPlate = item.plate.toLowerCase().includes(filters.plate.toLowerCase());
    const matchesModel = filters.model ? item.vehicle === filters.model : true;
    const matchesWorkshop = filters.workshop ? workshop === filters.workshop : true;
    const matchesMinCost = filters.minCost ? item.cost >= Number(filters.minCost) : true;
    const matchesMaxCost = filters.maxCost ? item.cost <= Number(filters.maxCost) : true;
    
    // Date filter
    const itemDate = new Date(item.date);
    const start = filters.dateStart ? new Date(filters.dateStart) : null;
    const end = filters.dateEnd ? new Date(filters.dateEnd) : null;
    const matchesDate = (!start || itemDate >= start) && (!end || itemDate <= end);

    return matchesPlate && matchesModel && matchesWorkshop && matchesMinCost && matchesMaxCost && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Histórico do Veículo</h2>
        
        {/* Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Placa</label>
            <input 
              type="text" 
              placeholder="Pesquisar Placa..."
              className="w-full border p-2 rounded text-sm"
              value={filters.plate}
              onChange={e => setFilters({...filters, plate: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Modelo</label>
            <select 
              className="w-full border p-2 rounded text-sm"
              value={filters.model}
              onChange={e => setFilters({...filters, model: e.target.value})}
            >
              <option value="">Todos</option>
              {uniqueModels.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Oficina</label>
            <select 
              className="w-full border p-2 rounded text-sm"
              value={filters.workshop}
              onChange={e => setFilters({...filters, workshop: e.target.value})}
            >
              <option value="">Todas</option>
              {uniqueWorkshops.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Custo Mínimo</label>
            <input 
              type="number" 
              className="w-full border p-2 rounded text-sm"
              value={filters.minCost}
              onChange={e => setFilters({...filters, minCost: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Data Execução (De)</label>
            <input 
              type="date" 
              className="w-full border p-2 rounded text-sm"
              value={filters.dateStart}
              onChange={e => setFilters({...filters, dateStart: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Data Execução (Até)</label>
            <input 
              type="date" 
              className="w-full border p-2 rounded text-sm"
              value={filters.dateEnd}
              onChange={e => setFilters({...filters, dateEnd: e.target.value})}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="p-4 border-b">Data</th>
                <th className="p-4 border-b">Veículo</th>
                <th className="p-4 border-b">Placa</th>
                <th className="p-4 border-b">Item</th>
                <th className="p-4 border-b">Oficina (Comentário)</th>
                <th className="p-4 border-b text-right">Custo</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700">
              {filteredData.length > 0 ? filteredData.map((row) => (
                <tr key={row.id} className="hover:bg-blue-50 transition-colors">
                  <td className="p-4 border-b">{new Date(row.executionDate || row.date).toLocaleDateString()}</td>
                  <td className="p-4 border-b font-medium">{row.vehicle}</td>
                  <td className="p-4 border-b"><span className="bg-gray-200 px-2 py-1 rounded text-xs font-mono">{row.plate}</span></td>
                  <td className="p-4 border-b">{row.item}</td>
                  <td className="p-4 border-b max-w-xs truncate" title={row.comment}>
                    {row.comment}
                  </td>
                  <td className="p-4 border-b text-right font-medium">{formatCurrency(row.cost)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">Nenhum registro encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 6. Oil Alert View
const OilView = () => {
  const getStatusColor = (status) => {
    switch(status) {
      case 'Critical': return 'bg-red-100 border-red-500 text-red-700';
      case 'Warning': return 'bg-yellow-100 border-yellow-500 text-yellow-700';
      default: return 'bg-green-100 border-green-500 text-green-700';
    }
  };

  // Logic to simulate critical status based on KM
  const processedOilData = OIL_DATA.map(car => {
    const diff = car.nextKm - car.currentKm;
    let status = 'OK';
    if (diff <= 0) status = 'Critical';
    else if (diff <= 1000) status = 'Warning';
    return { ...car, status, diff };
  }).sort((a, b) => a.diff - b.diff);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 bg-white p-4 rounded-lg shadow-sm">
        <Droplet className="w-8 h-8 text-blue-900" />
        <h2 className="text-2xl font-bold text-gray-800">Avisos sobre Troca de Óleo</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {processedOilData.map((car, idx) => (
          <div key={idx} className={`p-6 rounded-lg shadow-md border-t-4 flex flex-col justify-between ${getStatusColor(car.status)}`}>
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">{car.vehicle}</h3>
                  <span className="font-mono text-sm opacity-80">{car.plate}</span>
                </div>
                {car.status !== 'OK' && <AlertTriangle className="w-6 h-6" />}
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>KM Atual:</span>
                  <span className="font-bold">{car.currentKm.toLocaleString()} km</span>
                </div>
                <div className="flex justify-between">
                  <span>Próxima Troca:</span>
                  <span className="font-bold">{car.nextKm.toLocaleString()} km</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-black/10">
              <p className="text-center font-bold">
                {car.status === 'Critical' && "TROCA VENCIDA / IMEDIATA"}
                {car.status === 'Warning' && `Trocar em ${car.diff.toLocaleString()} km`}
                {car.status === 'OK' && `Faltam ${car.diff.toLocaleString()} km`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 7. Add Service Modal
const AddServiceModal = ({ isOpen, onClose, onSave, vehicles }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().substr(0, 10),
    vehicle: vehicles[0]?.model || '',
    item: '',
    cost: '',
    manager: '',
    description: '',
    isOil: false,
    currentKm: '',
    nextKm: ''
  });

  // Update vehicle dropdown if vehicles change
  React.useEffect(() => {
    if (vehicles.length > 0 && !formData.vehicle) {
      setFormData(prev => ({ ...prev, vehicle: vehicles[0].model }));
    }
  }, [vehicles]);

  if (!isOpen) return null;

  const handleItemChange = (e) => {
    const val = e.target.value;
    const isOil = val.toLowerCase().includes('óleo') || val.toLowerCase().includes('oleo');
    setFormData({ ...formData, item: val, isOil });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b bg-blue-900 text-white rounded-t-xl">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Plus className="w-5 h-5" /> Adicionar Novo Serviço
          </h3>
          <button onClick={onClose} className="hover:bg-blue-800 p-1 rounded"><X className="w-6 h-6" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Data do Serviço</label>
              <input 
                type="date" 
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Veículo</label>
              <select 
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.vehicle}
                onChange={e => setFormData({...formData, vehicle: e.target.value})}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.model}>{v.model} - {v.plate}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Item / Manutenção</label>
            <input 
              type="text" 
              required
              placeholder="Ex: Pneus, Freios, Troca de Óleo..."
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.item}
              onChange={handleItemChange}
            />
          </div>

          {formData.isOil && (
            <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200 grid grid-cols-2 gap-4 animate-fadeIn">
              <div>
                <label className="block text-sm font-medium text-yellow-800">KM Atual</label>
                <input 
                  type="number" 
                  required
                  className="mt-1 block w-full border border-yellow-300 rounded-md shadow-sm p-2"
                  value={formData.currentKm}
                  onChange={e => setFormData({...formData, currentKm: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800">Próxima Troca (KM)</label>
                <input 
                  type="number" 
                  required
                  className="mt-1 block w-full border border-yellow-300 rounded-md shadow-sm p-2"
                  value={formData.nextKm}
                  onChange={e => setFormData({...formData, nextKm: e.target.value})}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Valor (R$)</label>
              <div className="relative mt-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">R$</span>
                </div>
                <input 
                  type="number" 
                  required
                  className="block w-full pl-10 border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.cost}
                  onChange={e => setFormData({...formData, cost: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Gestor Responsável</label>
              <input 
                type="text" 
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.manager}
                onChange={e => setFormData({...formData, manager: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Descrição do Serviço</label>
            <textarea 
              rows="3"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Upload Nota Fiscal (PDF/JPEG)</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-blue-500 transition-colors cursor-pointer">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <span className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                    Upload um arquivo
                  </span>
                  <p className="pl-1">ou arraste e solte</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, PDF até 5MB</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="bg-blue-900 text-white px-6 py-3 rounded-lg hover:bg-blue-800 transition-colors font-semibold shadow-lg"
            >
              Salvar Serviço
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [historyData, setHistoryData] = useState(INITIAL_HISTORY);
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState(null);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  // --- SERVICE HANDLERS ---
  const handleSaveService = (newService) => {
    // Determine Plate based on Model for the demo
    const vehicleInfo = vehicles.find(v => v.model === newService.vehicle);
    
    const entry = {
      id: Date.now(),
      date: newService.date,
      vehicle: newService.vehicle,
      plate: vehicleInfo ? vehicleInfo.plate : 'N/A',
      item: newService.item,
      cost: parseFloat(newService.cost),
      comment: `${newService.description} - Gestor: ${newService.manager}`,
      executionDate: newService.date
    };
    
    setHistoryData([entry, ...historyData]);
    alert("Serviço adicionado com sucesso! (Simulação)");
  };

  // --- VEHICLE HANDLERS ---
  const handleOpenAddVehicle = () => {
    setVehicleToEdit(null);
    setIsVehicleModalOpen(true);
  };

  const handleOpenEditVehicle = (vehicle) => {
    setVehicleToEdit(vehicle);
    setIsVehicleModalOpen(true);
  };

  const handleDeleteVehicle = (id) => {
    if (window.confirm("Tem certeza que deseja excluir este veículo?")) {
      setVehicles(vehicles.filter(v => v.id !== id));
    }
  };

  const handleSaveVehicle = (vehicleData) => {
    if (vehicleToEdit) {
      // Update existing
      setVehicles(vehicles.map(v => 
        v.id === vehicleToEdit.id ? { ...v, ...vehicleData } : v
      ));
    } else {
      // Add new
      const newVehicle = {
        id: Date.now(),
        ...vehicleData
      };
      setVehicles([...vehicles, newVehicle]);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Gestão de Frotas Brummie</h1>
            <p className="text-gray-500">Painel de Controle Administrativo</p>
          </div>
          {activeTab !== 'vehicles' && (
            <button 
              onClick={() => setIsServiceModalOpen(true)}
              className="bg-blue-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-800 shadow-lg transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Novo Serviço
            </button>
          )}
        </header>

        {activeTab === 'dashboard' && (
          <DashboardView 
            data={historyData} 
            dateFilter={dateFilter} 
            setDateFilter={setDateFilter} 
          />
        )}

        {activeTab === 'vehicles' && (
          <VehiclesView 
            vehicles={vehicles}
            onAdd={handleOpenAddVehicle}
            onEdit={handleOpenEditVehicle}
            onDelete={handleDeleteVehicle}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView data={historyData} vehicles={vehicles} />
        )}

        {activeTab === 'oil' && (
          <OilView />
        )}
      </main>

      <AddServiceModal 
        isOpen={isServiceModalOpen} 
        onClose={() => setIsServiceModalOpen(false)} 
        onSave={handleSaveService}
        vehicles={vehicles}
      />

      <VehicleModal 
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        onSave={handleSaveVehicle}
        vehicleToEdit={vehicleToEdit}
      />
    </div>
  );
};

export default App;