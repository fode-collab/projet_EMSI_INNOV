import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Home, Activity, Cpu, Camera, Droplets, Thermometer, FlaskConical, Menu, Loader2, Power, Settings, AlertTriangle, CheckCircle2, Info, ChevronRight, Share2, Download, MessageCircle, Send, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { jsPDF } from "jspdf";

// Données fictives pour le graphique (évolution de l'humidité sur une semaine)
const chartData = [
  { name: 'Lun', humidite: 45 },
  { name: 'Mar', humidite: 48 },
  { name: 'Mer', humidite: 42 },
  { name: 'Jeu', humidite: 55 },
  { name: 'Ven', humidite: 60 },
  { name: 'Sam', humidite: 58 },
  { name: 'Dim', humidite: 52 },
];

function App() {
  const [sensorsData, setSensorsData] = useState({
    humidite: '--',
    temperature: '--',
    ph: '--',
    N: '--',
    P: '--',
    K: '--',
    rainfall: '--'
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [pumpState, setPumpState] = useState({ isActive: false, mode: 'manuel' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const fileInputRef = useRef(null);

  // États pour le recadrage (Crop)
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);

  // Nouveaux états pour le ML
  const [cropRecommendation, setCropRecommendation] = useState(null);
  const [isLoadingCrop, setIsLoadingCrop] = useState(false);
  const [fertilizerRecommendation, setFertilizerRecommendation] = useState(null);
  const [isLoadingFertilizer, setIsLoadingFertilizer] = useState(false);
  
  // États pour le Chatbot
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const analysisSteps = [
    "Téléchargement de l'image...",
    "Traitement par l'IA...",
    "Identification des symptômes...",
    "Finalisation du diagnostic..."
  ];

  const togglePump = async (key, value) => {
    try {
      const newState = { ...pumpState, [key]: value };
      const response = await axios.post('http://127.0.0.1:5000/api/pump/toggle', newState);
      if (response.data) {
        setPumpState(response.data.state);
      }
    } catch (error) {
      console.error("Erreur lors du contrôle de la pompe :", error);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImageToCrop(imageUrl);
      setShowCropModal(true);
      
      // Réinitialiser les états
      setAnalysisResult(null);
      setAnalysisStep(0);
      setCrop(undefined);
      setSelectedImage(null);
    }
    // Réinitialiser l'input pour permettre de resélectionner le même fichier
    event.target.value = null;
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        { unit: '%', width: 90 },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  };

  const handleCropComplete = async () => {
    if (!completedCrop || !imgRef.current) return;
    
    const canvas = document.createElement('canvas');
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext('2d');
    
    ctx.drawImage(
      imgRef.current,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );
    
    const base64Image = canvas.toDataURL('image/jpeg');
    setSelectedImage(base64Image);
    setShowCropModal(false);
    
    // Convertir en fichier pour l'envoi
    const response = await fetch(base64Image);
    const blob = await response.blob();
    const file = new File([blob], "cropped_leaf.jpg", { type: "image/jpeg" });
    
    processUpload(file);
  };

  const processUpload = async (file) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisStep(0);

    const stepInterval = setInterval(() => {
      setAnalysisStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 800);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('farmer_id', '1');

    try {
      const response = await axios.post('http://127.0.0.1:5000/upload_image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data && response.data.analyse) {
        setAnalysisResult(response.data.analyse);
      }
    } catch (error) {
      console.error("Erreur d'analyse IA:", error);
      setAnalysisResult({
        success: false,
        message: "Erreur lors de la communication avec le serveur Flask. Vérifiez qu'il est bien démarré."
      });
    } finally {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!analysisResult) return;
    
    const doc = new jsPDF();
    
    // Titre
    doc.setFontSize(22);
    doc.setTextColor(16, 185, 129); // Emerald 500
    doc.text("AgriNature - Rapport de Diagnostic", 20, 20);
    
    // Image
    if (selectedImage) {
      // On utilise l'image recadrée (qui est en base64)
      doc.addImage(selectedImage, 'JPEG', 20, 30, 80, 80);
    }
    
    // Informations
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.text(`Plante : ${analysisResult.plante}`, 110, 40);
    
    doc.setFontSize(12);
    doc.text(`Statut : ${analysisResult.is_healthy ? 'Saine' : 'Malade'}`, 110, 50);
    if (!analysisResult.is_healthy) {
      doc.text(`Maladie : ${analysisResult.maladie}`, 110, 60);
    }
    doc.text(`Confiance IA : ${analysisResult.score_confiance}%`, 110, 70);
    
    // Description
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129);
    doc.text("Description Pathologique", 20, 130);
    
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105); // Slate 600
    const splitDescription = doc.splitTextToSize(analysisResult.description, 170);
    doc.text(splitDescription, 20, 140);
    
    // Solutions
    const nextY = 140 + (splitDescription.length * 6) + 10;
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129);
    doc.text("Protocole de Traitement", 20, nextY);
    
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    let solY = nextY + 10;
    if (analysisResult.solutions) {
      analysisResult.solutions.forEach((sol) => {
        const splitSol = doc.splitTextToSize(`• ${sol}`, 170);
        doc.text(splitSol, 20, solY);
        solY += splitSol.length * 6;
      });
    }
    
    doc.save(`Rapport_AgriNature_${analysisResult.plante.replace(/\s+/g, '_')}.pdf`);
  };

  const handleShare = async () => {
    if (!analysisResult) return;
    
    const textToShare = `🌾 Diagnostic AgriNature 🌾\n\n` +
      `🌱 Plante : ${analysisResult.plante}\n` +
      `🩺 Statut : ${analysisResult.is_healthy ? 'Saine ✅' : 'Malade ⚠️'}\n` +
      `${!analysisResult.is_healthy ? `🦠 Maladie : ${analysisResult.maladie}\n` : ''}` +
      `🤖 Confiance IA : ${analysisResult.score_confiance}%\n\n` +
      `📝 Description :\n${analysisResult.description}\n\n` +
      `💊 Solutions :\n${analysisResult.solutions ? analysisResult.solutions.map(s => `• ${s}`).join('\n') : 'Aucune'}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rapport de Diagnostic AgriNature',
          text: textToShare,
        });
      } catch (err) {
        console.log('Partage annulé ou erreur:', err);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(textToShare);
      alert('Rapport complet copié dans le presse-papiers ! Vous pouvez maintenant le coller (Ctrl+V) où vous le souhaitez.');
    }
  };

  const handleRecommendCrop = async () => {
    setIsLoadingCrop(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/recommend/crop', {
        N: sensorsData.N !== '--' ? sensorsData.N : 90,
        P: sensorsData.P !== '--' ? sensorsData.P : 42,
        K: sensorsData.K !== '--' ? sensorsData.K : 43,
        temperature: sensorsData.temperature !== '--' ? sensorsData.temperature : 25,
        humidity: sensorsData.humidite !== '--' ? sensorsData.humidite : 80,
        ph: sensorsData.ph !== '--' ? sensorsData.ph : 6.5,
        rainfall: sensorsData.rainfall !== '--' ? sensorsData.rainfall : 200
      });
      setCropRecommendation(response.data.culture_recommandee);
    } catch (error) {
      console.error("Erreur de recommandation de culture:", error);
    } finally {
      setIsLoadingCrop(false);
    }
  };

  const handleRecommendFertilizer = async () => {
    setIsLoadingFertilizer(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/recommend/fertilizer', {
        culture: cropRecommendation || 'rice',
        N: sensorsData.N !== '--' ? sensorsData.N : 90,
        P: sensorsData.P !== '--' ? sensorsData.P : 42,
        K: sensorsData.K !== '--' ? sensorsData.K : 43
      });
      setFertilizerRecommendation(response.data.recommandations);
    } catch (error) {
      console.error("Erreur de recommandation d'engrais:", error);
    } finally {
      setIsLoadingFertilizer(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = { role: 'user', text: inputMessage };
    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api/chat', { message: inputMessage });
      setChatMessages(prev => [...prev, { role: 'bot', text: response.data.response }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'bot', text: "Désolé, j'ai une petite panne de connexion. Réessayez ?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    const fetchSensorsData = async () => {
      try {
        const [sensorsRes, pumpRes] = await Promise.all([
          axios.get('http://127.0.0.1:5000/api/sensors'),
          axios.get('http://127.0.0.1:5000/api/pump')
        ]);

        if (sensorsRes.data) {
          setSensorsData(sensorsRes.data);
          if (pumpRes.data) setPumpState(pumpRes.data);
        }
      } catch (error) {
        console.error("Erreur capteurs: ", error);
        setSensorsData({ humidite: 52, temperature: 24, ph: 6.5, N: 80, P: 40, K: 40, rainfall: 200 });
      }
    };

    fetchSensorsData();
    const interval = setInterval(fetchSensorsData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {/* Mobile Menu Button */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 transition-transform duration-300 ease-in-out
        fixed md:static inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white flex flex-col
        shadow-2xl border-r border-slate-800
      `}>
        <div className="p-8 text-center bg-slate-900">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-black tracking-tighter flex items-center justify-center gap-2"
          >
            <div className="bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
              <Droplets size={24} className="text-white" />
            </div>
            <span>AGRI<span className="text-emerald-400">NATURE</span></span>
          </motion.h1>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {[
            { id: 'dashboard', icon: Home, label: 'Tableau de bord', active: true },
            { id: 'capteurs', icon: Activity, label: 'Moniteur Temps Réel' },
            { id: 'analyses', icon: Cpu, label: 'Diagnostics IA' },
            { id: 'iot', icon: Droplets, label: 'Contrôle IoT' }
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${item.active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <item.icon size={20} className={item.active ? 'text-white' : 'group-hover:text-emerald-400'} />
              <span className="font-semibold text-sm">{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">Statut Système</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">Serveur Flask Connecté</span>
            </div>
          </div>
          <p className="mt-6 text-[10px] text-slate-600 text-center uppercase tracking-widest font-bold">
            © 2026 EMSI INNOV • COMPETITION EDITION
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto scroll-smooth">
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 px-8 py-4 flex items-center justify-between border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Dashboard Intelligence Agricole</h2>
            <p className="text-sm text-slate-500">Surveillance et diagnostics en temps réel</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"><Settings size={20} /></button>
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <div className="bg-emerald-50 px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-100">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-tighter">Live Monitor</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">

          {/* Sensors Grid */}
          <div id="capteurs" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SensorCard
              icon={Droplets}
              label="Humidité"
              value={sensorsData.humidite}
              unit="%"
              color="blue"
              alert={sensorsData.humidite < 40 && sensorsData.humidite !== '--'}
            />
            <SensorCard
              icon={Thermometer}
              label="Température"
              value={sensorsData.temperature}
              unit="°C"
              color="orange"
              alert={sensorsData.temperature > 35 && sensorsData.temperature !== '--'}
            />
            <SensorCard icon={FlaskConical} label="pH du Sol" value={sensorsData.ph} unit="" color="purple" />
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Nutriments NPK</p>
              <div className="flex justify-between items-end h-16">
                {[
                  { l: 'N', v: sensorsData.N, c: 'bg-indigo-500' },
                  { l: 'P', v: sensorsData.P, c: 'bg-emerald-500' },
                  { l: 'K', v: sensorsData.K, c: 'bg-amber-500' }
                ].map((n, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 w-full">
                    <div className="text-[10px] font-bold text-slate-400">{n.l}</div>
                    <div className="w-8 bg-slate-100 rounded-full relative overflow-hidden" style={{ height: '40px' }}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.min(100, (n.v / 150) * 100)}%` }}
                        className={`absolute bottom-0 left-0 right-0 ${n.c}`}
                      />
                    </div>
                    <div className="text-xs font-black text-slate-700">{n.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
            {/* Chart Section */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 lg:col-span-2">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-slate-900">Activité du Sol</h3>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">7 derniers jours</span>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="humidite" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Image Analysis Zone */}
            <div id="analyses" className="relative group rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 hover:scale-[1.02]">
              <div className="absolute inset-0 bg-slate-900">
                <img
                  src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                  alt="Agriculture Background"
                  className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/90 to-slate-900/95"></div>
              </div>

              <div className="relative z-10 h-full p-8 flex flex-col items-center justify-center text-center text-white">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-6 border border-white/20 shadow-2xl"
                >
                  <Camera size={40} className="text-emerald-100" />
                </motion.div>

                <h3 className="text-2xl font-black mb-3 tracking-tight">Scanner de Santé IA</h3>
                <p className="text-emerald-100/70 text-sm mb-10 leading-relaxed max-w-[200px]">
                  Analyse instantanée par vision artificielle pour détecter les pathologies végétales.
                </p>

                <button
                  onClick={() => fileInputRef.current.click()}
                  className="w-full bg-white text-emerald-800 font-black px-8 py-4 rounded-2xl shadow-xl hover:bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Camera size={20} />
                  NOUVELLE ANALYSE
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*"
                />
              </div>
            </div>
          </div>

          {/* Analysis Results Display */}
          <AnimatePresence mode="wait">
            {selectedImage && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[40px] p-10 shadow-2xl border border-slate-200 relative overflow-hidden"
              >
                <div className="flex flex-col lg:flex-row gap-12">
                  {/* Image Preview with Scanning Animation */}
                  <div className="w-full lg:w-[400px] relative">
                    <div className="rounded-[32px] overflow-hidden border-8 border-slate-100 shadow-inner h-[400px] bg-slate-50 relative group">
                      <img src={selectedImage} alt="Analyse" className="w-full h-full object-cover" />

                      {isAnalyzing && (
                        <>
                          <motion.div
                            initial={{ top: '0%' }}
                            animate={{ top: '100%' }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20"
                          />
                          <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[2px] z-10 animate-pulse"></div>
                        </>
                      )}
                    </div>

                    <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-3">
                      <div className="bg-emerald-500 p-2 rounded-xl"><CheckCircle2 size={24} className="text-white" /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Image traitée</p>
                        <p className="text-xs font-black text-slate-700">Source: Mobile Upload</p>
                      </div>
                    </div>
                  </div>

                  {/* Results Side */}
                  <div className="flex-1 flex flex-col">
                    {isAnalyzing ? (
                      <div className="flex flex-col items-center justify-center h-full space-y-8 py-10">
                        <div className="relative">
                          <Loader2 className="animate-spin text-emerald-500" size={80} strokeWidth={1} />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl font-black text-emerald-600">{analysisStep + 1}</span>
                          </div>
                        </div>
                        <div className="text-center space-y-2">
                          <h4 className="text-2xl font-black text-slate-900 tracking-tight">{analysisSteps[analysisStep]}</h4>
                          <p className="text-slate-500 font-medium animate-pulse italic">Calcul des réseaux de neurones en cours...</p>
                        </div>
                      </div>
                    ) : analysisResult ? (
                      analysisResult.success === false ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="h-full flex flex-col items-center justify-center p-8 text-center"
                        >
                          <AlertTriangle size={64} className="text-rose-500 mb-6" />
                          <h3 className="text-2xl font-black text-slate-900 mb-4">Erreur d'Analyse</h3>
                          <p className="text-slate-600 font-medium mb-6">{analysisResult.message}</p>
                          <button onClick={() => setSelectedImage(null)} className="px-6 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-700 transition-colors">Réessayer</button>
                        </motion.div>
                      ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="h-full flex flex-col"
                      >
                        <div className="flex items-start justify-between mb-8">
                          <div>
                            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border-2 mb-4 ${analysisResult.is_healthy ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                              {analysisResult.is_healthy ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                              {analysisResult.plante} • {analysisResult.is_healthy ? 'Saine' : 'Malade'}
                            </span>
                            <h3 className="text-4xl font-black text-slate-900 tracking-tighter leading-tight">
                              {analysisResult.is_healthy ? `Feuille de ${analysisResult.plante} saine` : analysisResult.maladie}
                            </h3>
                            {analysisResult.score_confiance < 50 && (
                              <div className="mt-4 p-3 bg-amber-50 border-l-4 border-amber-400 text-amber-800 text-sm flex gap-3">
                                <AlertTriangle className="shrink-0" size={18} />
                                <p><strong>Diagnostic incertain ({analysisResult.score_confiance}%)</strong> : La qualité de l'image ou l'espèce de la plante pourrait ne pas être optimale pour l'IA.</p>
                              </div>
                            )}
                            <p className="text-emerald-600 font-bold mt-2 flex items-center gap-2">
                              <Info size={16} /> Espèce identifiée : {analysisResult.plante}
                            </p>
                          </div>

                          {/* Circular Confidence Gauge */}
                          <div className="relative w-28 h-28 flex items-center justify-center bg-slate-50 rounded-full border-4 border-white shadow-xl">
                            <svg className="w-24 h-24 transform -rotate-90">
                              <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                              <motion.circle
                                initial={{ strokeDasharray: "0 251" }}
                                animate={{ strokeDasharray: `${(analysisResult.score_confiance / 100) * 251} 251` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                                className={analysisResult.score_confiance > 80 ? "text-emerald-500" : "text-amber-500"}
                              />
                            </svg>
                            <div className="absolute text-center">
                              <span className="text-xl font-black text-slate-800">{analysisResult.score_confiance}%</span>
                              <p className="text-[8px] font-bold text-slate-400 uppercase">Indice IA</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-100 flex flex-col">
                            <h4 className="flex items-center gap-2 font-black text-slate-800 mb-4 uppercase text-xs tracking-widest">
                              <Info size={16} className="text-emerald-500" />
                              Description Pathologique
                            </h4>
                            <p className="text-sm text-slate-600 leading-relaxed flex-1">
                              {analysisResult.description}
                            </p>
                          </div>

                          <div className="bg-emerald-900 p-6 rounded-[28px] text-white flex flex-col shadow-xl shadow-emerald-900/20">
                            <h4 className="flex items-center gap-2 font-black text-emerald-400 mb-4 uppercase text-xs tracking-widest">
                              <Activity size={16} />
                              Protocole de Traitement
                            </h4>
                            <ul className="space-y-3 flex-1">
                              {analysisResult.solutions && analysisResult.solutions.map((sol, i) => (
                                <li key={i} className="text-sm font-medium flex items-start gap-3">
                                  <div className="mt-1 bg-emerald-400 p-0.5 rounded-full"><ChevronRight size={12} className="text-emerald-900" /></div>
                                  {sol}
                                </li>
                              ))}
                            </ul>
                            <div className="mt-6 flex gap-2">
                              <button onClick={handleDownloadPDF} className="flex-1 bg-white/10 hover:bg-white/20 transition py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                                <Download size={14} /> Rapport PDF
                              </button>
                              <button onClick={handleShare} className="flex-1 bg-emerald-500 hover:bg-emerald-400 transition py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                                <Share2 size={14} /> Partager
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                      )
                    ) : null}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* IoT Control Section */}
          <div id="iot" className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600"><Droplets size={24} /></div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Contrôle de l'Irrigation</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Mode de Fonctionnement</p>
                  <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
                    <button
                      onClick={() => togglePump('mode', 'manuel')}
                      className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'manuel' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      MANUEL
                    </button>
                    <button
                      onClick={() => togglePump('mode', 'auto')}
                      className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${pumpState.mode === 'auto' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      AUTOMATIQUE (IA)
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Commande Directe</p>
                  <button
                    disabled={pumpState.mode === 'auto'}
                    onClick={() => togglePump('isActive', !pumpState.isActive)}
                    className={`
                      w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-lg
                      ${pumpState.mode === 'auto' ? 'bg-slate-50 text-slate-300 cursor-not-allowed shadow-none' : 
                        pumpState.isActive ? 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600' : 'bg-emerald-500 text-white shadow-emerald-200 hover:bg-emerald-600'}
                    `}
                  >
                    <Power size={20} />
                    {pumpState.isActive ? "ARRÊTER LA POMPE" : "DÉMARRER LA POMPE"}
                  </button>
                  {pumpState.mode === 'auto' && (
                    <p className="mt-3 text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-2">
                      <Info size={12} /> L'IA gère actuellement l'arrosage selon l'humidité du sol.
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 rounded-[32px] p-8 border border-slate-100 flex flex-col items-center justify-center text-center">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${pumpState.isActive ? 'bg-emerald-500 text-white shadow-2xl shadow-emerald-500/50 animate-pulse' : 'bg-slate-200 text-slate-400'}`}>
                  <Droplets size={48} />
                </div>
                <h4 className="text-lg font-black text-slate-800 mb-1">
                  {pumpState.isActive ? "Pompe en cours d'utilisation" : "Pompe à l'arrêt"}
                </h4>
                <p className="text-sm text-slate-500 font-medium">
                  {pumpState.mode === 'auto' ? "Gestion intelligente activée" : "Mode manuel activé"}
                </p>
              </div>
            </div>
          </div>

          {/* Machine Learning Assistants Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AssistantCard
              title="Recommandation de Culture"
              description="Basé sur l'analyse multivariée (Random Forest) des nutriments et du climat."
              icon={Activity}
              color="emerald"
              loading={isLoadingCrop}
              result={cropRecommendation}
              onAction={handleRecommendCrop}
              actionLabel="Lancer la Prédiction"
            />
            <AssistantCard
              title="Optimisation NPK"
              description="Ajustement précis de la fertilisation pour maximiser le rendement."
              icon={FlaskConical}
              color="indigo"
              loading={isLoadingFertilizer}
              result={fertilizerRecommendation}
              onAction={handleRecommendFertilizer}
              actionLabel="Calculer les Besoins"
              isList={true}
            />
          </div>

          {/* Modal de Recadrage */}
          <AnimatePresence>
            {showCropModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="bg-white rounded-[32px] p-8 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Recadrer la feuille</h3>
                  <p className="text-slate-500 mb-6 text-sm">Aidez l'IA en centrant la feuille malade et en retirant un maximum d'arrière-plan.</p>
                  
                  <div className="flex-1 overflow-auto bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-4 flex items-center justify-center min-h-[300px]">
                    <ReactCrop
                      crop={crop}
                      onChange={c => setCrop(c)}
                      onComplete={c => setCompletedCrop(c)}
                      aspect={1}
                      className="max-h-[50vh]"
                    >
                      <img
                        ref={imgRef}
                        src={imageToCrop}
                        alt="Crop"
                        onLoad={onImageLoad}
                        className="max-h-[50vh] w-auto object-contain"
                      />
                    </ReactCrop>
                  </div>
                  
                  <div className="flex justify-end gap-4 mt-8">
                    <button
                      onClick={() => setShowCropModal(false)}
                      className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleCropComplete}
                      className="px-6 py-3 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2"
                    >
                      <CheckCircle2 size={20} />
                      Valider et Analyser
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* Floating Chatbot */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-20 right-0 w-80 md:w-96 bg-white rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[500px]"
            >
              {/* Chat Header */}
              <div className="bg-emerald-600 p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Activity size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm uppercase tracking-wider">AgriBot Expert</h4>
                    <p className="text-[10px] text-emerald-100 font-bold">IA Connectée • En ligne</p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
                {chatMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`
                      max-w-[85%] p-4 rounded-2xl text-sm font-medium shadow-sm
                      ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'}
                    `}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Posez votre question..."
                  className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Send size={20} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`
            w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300
            ${isChatOpen ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white'}
          `}
        >
          {isChatOpen ? <X size={28} /> : <MessageCircle size={28} />}
        </motion.button>
      </div>
    </div>
  );
}

// Sub-components for cleaner code
function SensorCard({ icon: Icon, label, value, unit, color, alert }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`bg-white rounded-3xl p-6 shadow-sm border transition-all duration-300 ${alert ? 'border-rose-300 bg-rose-50' : 'border-slate-200'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-4 rounded-2xl ${colors[color]} ${alert ? 'bg-rose-500 text-white animate-bounce' : ''}`}>
          <Icon size={32} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900">{value}</span>
            <span className="text-sm font-bold text-slate-400">{unit}</span>
          </div>
        </div>
      </div>
      {alert && (
        <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-rose-600 uppercase tracking-tighter">
          <AlertTriangle size={14} /> Attention: Seuil Critique
        </div>
      )}
    </motion.div>
  );
}

function AssistantCard({ title, description, icon: Icon, color, loading, result, onAction, actionLabel, isList }) {
  const colorSchemes = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-100', btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-900', border: 'border-indigo-100', btn: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' }
  };
  const theme = colorSchemes[color];

  return (
    <div className={`rounded-[32px] p-8 border ${theme.border} ${theme.bg} flex flex-col justify-between shadow-sm`}>
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className={`${theme.btn.split(' ')[0]} p-2 rounded-xl text-white`}><Icon size={20} /></div>
          <h4 className={`font-black text-lg ${theme.text}`}>{title}</h4>
        </div>
        <p className="text-sm text-slate-600 mb-8 leading-relaxed font-medium">{description}</p>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-6 rounded-2xl mb-8 border border-white shadow-xl shadow-slate-200/50"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">Résultat IA</p>
              {isList ? (
                <div className="space-y-2">
                  {result.map((r, i) => (
                    <div key={i} className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${theme.btn.split(' ')[0]}`}></div>
                      {r}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`text-2xl font-black text-center uppercase tracking-widest ${theme.text}`}>{result}</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={onAction}
        disabled={loading}
        className={`w-full ${theme.btn} text-white py-4 rounded-2xl font-black text-sm transition-all duration-300 shadow-lg active:scale-95 flex justify-center items-center gap-3`}
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : <Activity size={20} />}
        {actionLabel}
      </button>
    </div>
  );
}

export default App;
