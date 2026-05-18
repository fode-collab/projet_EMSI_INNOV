import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Home, Activity, Cpu, Camera, Droplets, Thermometer, FlaskConical, Menu, Loader2, Power, Settings, AlertTriangle, CheckCircle2, Info, ChevronRight, Share2, Download, MessageCircle, Send, X, Moon, Sun, Plus, MapPin, ChevronDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { jsPDF } from "jspdf";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Données fictives pour le graphique
const chartData = [
  { name: 'Lun', humidite: 45 },
  { name: 'Mar', humidite: 48 },
  { name: 'Mer', humidite: 42 },
  { name: 'Jeu', humidite: 55 },
  { name: 'Ven', humidite: 60 },
  { name: 'Sam', humidite: 58 },
  { name: 'Dim', humidite: 52 },
];

// --- Système de Traduction ---
const translations = {
  fr: {
    dashboard_title: "Dashboard Intelligence Agricole",
    dashboard_subtitle: "Surveillance et diagnostics en temps réel",
    live_monitor: "Live Monitor",
    sidebar: {
      dashboard: "Tableau de bord",
      monitor: "Moniteur Temps Réel",
      diagnostics: "Diagnostics IA",
      iot: "Contrôle IoT",
      status: "Statut Système",
      connected: "Serveur Flask Connecté"
    },
    sensors: {
      humidity: "Humidité",
      temperature: "Température",
      ph: "pH du Sol",
      npk: "Nutriments NPK",
      alert: "Attention: Seuil Critique"
    },
    charts: {
      soil_activity: "Activité du Sol",
      last_7_days: "7 derniers jours"
    },
    ai_scanner: {
      title: "Scanner de Santé IA",
      subtitle: "Analyse instantanée par vision artificielle pour détecter les pathologies végétales.",
      button: "NOUVELLE ANALYSE",
      steps: ["Téléchargement...", "Traitement IA...", "Identification...", "Finalisation..."],
      loading: "Calcul des réseaux de neurones...",
      error_title: "Erreur d'Analyse",
      retry: "Réessayer"
    },
    iot_control: {
      title: "Contrôle de l'Irrigation",
      mode: "Mode de Fonctionnement",
      manual: "MANUEL",
      auto: "AUTOMATIQUE (IA)",
      direct_command: "Commande Directe",
      start_pump: "DÉMARRER LA POMPE",
      stop_pump: "ARRÊTER LA POMPE",
      ia_managing: "L'IA gère actuellement l'arrosage.",
      pump_active: "Pompe en cours d'utilisation",
      pump_stopped: "Pompe à l'arrêt",
      auto_enabled: "Gestion intelligente activée",
      manual_enabled: "Mode manuel activé"
    },
    ml_assistants: {
      crop_title: "Recommandation de Culture",
      crop_desc: "Basé sur l'analyse multivariée (Random Forest) des nutriments et du climat.",
      crop_btn: "Lancer la Prédiction",
      fert_title: "Optimisation NPK",
      fert_desc: "Ajustement précis de la fertilisation pour maximiser le rendement.",
      fert_btn: "Calculer les Besoins",
      result_ia: "Résultat IA"
    },
    settings: {
      title: "Paramètres",
      dark_mode: "Mode Sombre",
      language: "Langue de l'interface",
      close: "Fermer"
    },
    chatbot: {
      greeting: "Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?",
      online: "IA Connectée • En ligne",
      placeholder: "Posez votre question...",
      error: "Désolé, j'ai une petite panne de connexion. Réessayez ?"
    },
    crop_modal: {
      title: "Recadrer la feuille",
      subtitle: "Aidez l'IA en centrant la feuille malade.",
      cancel: "Annuler",
      validate: "Valider et Analyser"
    }
  },
  en: {
    dashboard_title: "Agricultural Intelligence Dashboard",
    dashboard_subtitle: "Real-time monitoring and diagnostics",
    live_monitor: "Live Monitor",
    sidebar: {
      dashboard: "Dashboard",
      monitor: "Real-time Monitor",
      diagnostics: "AI Diagnostics",
      iot: "IoT Control",
      status: "System Status",
      connected: "Flask Server Connected"
    },
    sensors: {
      humidity: "Humidity",
      temperature: "Temperature",
      ph: "Soil pH",
      npk: "NPK Nutrients",
      alert: "Warning: Critical Threshold"
    },
    charts: {
      soil_activity: "Soil Activity",
      last_7_days: "Last 7 days"
    },
    ai_scanner: {
      title: "AI Health Scanner",
      subtitle: "Instant computer vision analysis to detect plant pathologies.",
      button: "NEW ANALYSIS",
      steps: ["Uploading...", "AI Processing...", "Identification...", "Finalizing..."],
      loading: "Neural network calculation...",
      error_title: "Analysis Error",
      retry: "Retry"
    },
    iot_control: {
      title: "Irrigation Control",
      mode: "Operating Mode",
      manual: "MANUAL",
      auto: "AUTOMATIC (AI)",
      direct_command: "Direct Command",
      start_pump: "START PUMP",
      stop_pump: "STOP PUMP",
      ia_managing: "AI is currently managing irrigation.",
      pump_active: "Pump in use",
      pump_stopped: "Pump stopped",
      auto_enabled: "Smart management enabled",
      manual_enabled: "Manual mode enabled"
    },
    ml_assistants: {
      crop_title: "Crop Recommendation",
      crop_desc: "Based on multivariate analysis (Random Forest) of nutrients and climate.",
      crop_btn: "Run Prediction",
      fert_title: "NPK Optimization",
      fert_desc: "Precise fertilizer adjustment to maximize yield.",
      fert_btn: "Calculate Needs",
      result_ia: "AI Result"
    },
    settings: {
      title: "Settings",
      dark_mode: "Dark Mode",
      language: "Interface Language",
      close: "Close"
    },
    chatbot: {
      greeting: "Hello! I am AgriBot, your agricultural expert. How can I help you?",
      online: "AI Connected • Online",
      placeholder: "Ask your question...",
      error: "Sorry, I have a connection problem. Try again?"
    },
    crop_modal: {
      title: "Crop leaf",
      subtitle: "Help the AI by centering the diseased leaf.",
      cancel: "Cancel",
      validate: "Validate & Analyze"
    }
  },
  ar: {
    dashboard_title: "لوحة تحكم الذكاء الزراعي",
    dashboard_subtitle: "المراقبة والتشخيص في الوقت الفعلي",
    live_monitor: "مراقبة مباشرة",
    sidebar: {
      dashboard: "لوحة التحكم",
      monitor: "المراقب المباشر",
      diagnostics: "تشخيصات الذكاء الاصطناعي",
      iot: "التحكم في إنترنت الأشياء",
      status: "حالة النظام",
      connected: "خادم Flask متصل"
    },
    sensors: {
      humidity: "الرطوبة",
      temperature: "الحرارة",
      ph: "حموضة التربة",
      npk: "المغذيات NPK",
      alert: "تحذير: عتبة حرجة"
    },
    charts: {
      soil_activity: "نشاط التربة",
      last_7_days: "آخر 7 أيام"
    },
    ai_scanner: {
      title: "ماسح الصحة بالذكاء الاصطناعي",
      subtitle: "تحليل فوري عبر الرؤية الحاسوبية للكشف عن أمراض النبات.",
      button: "تحليل جديد",
      steps: ["جاري الرفع...", "معالجة الذكاء الاصطناعي...", "تحديد الأعراض...", "اللمسات الأخيرة..."],
      loading: "جاري حساب الشبكات العصبية...",
      error_title: "خطأ في التحليل",
      retry: "إعادة المحاولة"
    },
    iot_control: {
      title: "التحكم في الري",
      mode: "وضع التشغيل",
      manual: "يدوي",
      auto: "تلقائي (ذكاء اصطناعي)",
      direct_command: "أمر مباشر",
      start_pump: "تشغيل المضخة",
      stop_pump: "إيقاف المضخة",
      ia_managing: "الذكاء الاصطناعي يدير الري حالياً.",
      pump_active: "المضخة قيد التشغيل",
      pump_stopped: "المضخة متوقفة",
      auto_enabled: "الإدارة الذكية مفعلة",
      manual_enabled: "الوضع اليدوي مفعل"
    },
    ml_assistants: {
      crop_title: "توصية المحاصيل",
      crop_desc: "بناءً على التحليل متعدد المتغيرات للمغذيات والمناخ.",
      crop_btn: "تشغيل التنبؤ",
      fert_title: "تحسين NPK",
      fert_desc: "تعديل دقيق للأسمدة لزيادة الإنتاج.",
      fert_btn: "حساب الاحتياجات",
      result_ia: "نتيجة الذكاء الاصطناعي"
    },
    settings: {
      title: "الإعدادات",
      dark_mode: "الوضع الداكن",
      language: "لغة الواجهة",
      close: "إغلاق"
    },
    chatbot: {
      greeting: "مرحباً! أنا AgriBot، خبيرك الزراعي. كيف يمكنني مساعدتك؟",
      online: "متصل بالذكاء الاصطناعي • نشط",
      placeholder: "اطرح سؤالك...",
      error: "عذراً، حدث خطأ في الاتصال. حاول مرة أخرى؟"
    },
    crop_modal: {
      title: "قص الورقة",
      subtitle: "ساعد الذكاء الاصطناعي بتركيز الورقة المصابة.",
      cancel: "إلغاء",
      validate: "تأكيد وتحليل"
    }
  }
};

function App() {
  // --- États persistants (localStorage) ---
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('agri_darkMode') === 'true';
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('agri_language') || 'fr';
  });

  const t = translations[language];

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
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  // Appliquer le mode sombre et la langue
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('agri_darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('agri_language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  // États pour le recadrage (Crop)
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [showAddZoneModal, setShowAddZoneModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [newZoneForm, setNewZoneForm] = useState({
    name: '',
    area: '',
    soilType: 'Argilo-limoneux',
    activeCrop: ''
  });

  // Nouveaux états pour le ML
  const [cropRecommendation, setCropRecommendation] = useState('');
  const [isLoadingCrop, setIsLoadingCrop] = useState(false);
  const [fertilizerRecommendation, setFertilizerRecommendation] = useState(null);
  const [isLoadingFertilizer, setIsLoadingFertilizer] = useState(false);
  const [mlConfidence, setMlConfidence] = useState(null);
  
  const [analysisHistory, setAnalysisHistory] = useState(() => {
    const saved = localStorage.getItem('agri_analysis_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Gestion des Zones
  const [zones, setZones] = useState(() => {
    const saved = localStorage.getItem('agri_zones');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'default',
        name: 'Ferme Principale (Kit Physique)',
        area: '12 ha',
        soilType: 'Argilo-limoneux',
        activeCrop: 'Maïs',
        sensorsData: { humidite: 45, temperature: 24, ph: 6.8, N: 40, P: 30, K: 50, rainfall: 12 },
        pumpState: { isActive: false, mode: 'manuel' }
      },
      {
        id: 'zone-2',
        name: 'Parcelle Nord (Simulée)',
        area: '8 ha',
        soilType: 'Sableux',
        activeCrop: 'Riz',
        sensorsData: { humidite: 70, temperature: 28, ph: 6.2, N: 100, P: 50, K: 40, rainfall: 200 },
        pumpState: { isActive: false, mode: 'manuel' }
      }
    ];
  });
  const [activeZoneId, setActiveZoneId] = useState(() => {
    const saved = localStorage.getItem('agri_active_zone_id');
    return saved || 'default';
  });

  // Sauvegarder les zones
  useEffect(() => {
    localStorage.setItem('agri_zones', JSON.stringify(zones));
    localStorage.setItem('agri_active_zone_id', activeZoneId);
  }, [zones, activeZoneId]);

  const activeZone = zones.find(z => z.id === activeZoneId) || zones[0];

  // Sauvegarder l'historique des analyses
  useEffect(() => {
    localStorage.setItem('agri_analysis_history', JSON.stringify(analysisHistory));
  }, [analysisHistory]);
  
  // États pour le Chatbot Multi-Sessions
  const [activeView, setActiveView] = useState('dashboard');
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('agribot_sessions');
    if (saved) return JSON.parse(saved);
    return [{
      id: Date.now(),
      title: 'Nouvelle Discussion',
      messages: [{ role: 'bot', text: 'Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?' }]
    }];
  });
  const [currentSessionId, setCurrentSessionId] = useState(() => {
    const saved = localStorage.getItem('agribot_sessions');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed[0].id;
    }
    return sessions[0].id;
  });
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const pumpStateRef = useRef(pumpState);

  // Synchroniser le Ref avec l'état
  useEffect(() => {
    pumpStateRef.current = pumpState;
  }, [pumpState]);

  // Sauvegarder les sessions
  useEffect(() => {
    localStorage.setItem('agribot_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const chatMessages = currentSession.messages;

  const handleNewChat = () => {
    const newSession = {
      id: Date.now(),
      title: 'Nouvelle Discussion',
      messages: [{ role: 'bot', text: 'Bonjour ! Je suis AgriBot, votre expert agricole. Comment puis-je vous aider ?' }]
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
    setActiveView('chat');
  };

  const handleDeleteChat = (id, e) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    if (filtered.length === 0) {
      handleNewChat();
    } else {
      setSessions(filtered);
      if (currentSessionId === id) {
        setCurrentSessionId(filtered[0].id);
      }
    }
  };

  const analysisSteps = [
    "Téléchargement de l'image...",
    "Traitement par l'IA...",
    "Identification des symptômes...",
    "Finalisation du diagnostic..."
  ];

  const togglePump = async (key, value) => {
    const newState = { ...pumpState, [key]: value };
    
    // 1. Mise à jour de l'état visuel LOCAL de la zone actuelle
    setPumpState(newState);
    setZones(prev => prev.map(z => 
      z.id === activeZoneId ? { ...z, pumpState: newState } : z
    ));

    // 2. Envoi de la requête au serveur avec l'ID de la zone
    try {
      await axios.post('http://127.0.0.1:5000/api/pump/toggle', {
        ...newState,
        zone_id: activeZoneId
      });
    } catch (error) {
      console.error("Erreur synchro pompe:", error);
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
    const res = await fetch(base64Image);
    const blob = await res.blob();
    const file = new File([blob], "cropped_leaf.jpg", { type: "image/jpeg" });
    
    processUpload(file, base64Image);
  };

  const processUpload = async (file, base64Image) => {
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
        const result = response.data.analyse;
        setAnalysisResult(result);
        
        // Ajouter à l'historique
        if (result.success !== false) {
          const historyItem = {
            id: Date.now(),
            date: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            image: base64Image,
            result: result
          };
          setAnalysisHistory(prev => [historyItem, ...prev]);
        }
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
      `✅ Statut : ${analysisResult.is_healthy ? 'Saine' : 'Malade'}\n` +
      (!analysisResult.is_healthy ? `⚠️ Maladie : ${analysisResult.maladie}\n` : '') +
      `🔍 Confiance : ${analysisResult.score_confiance}%\n\n` +
      `💡 Conseil : ${analysisResult.description.substring(0, 100)}...`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rapport Santé AgriNature',
          text: textToShare,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Erreur partage:', err);
      }
    } else {
      alert("Partage : \n\n" + textToShare);
    }
  };

  const handleGetCropRecommendation = async () => {
    setIsLoadingCrop(true);
    setCropRecommendation('');
    setMlConfidence(null);
    try {
      // Tentative sur les deux routes possibles pour être sûr
      const response = await axios.post('http://127.0.0.1:5000/api/recommend/crop', {
        N: sensorsData.N !== '--' ? sensorsData.N : 80,
        P: sensorsData.P !== '--' ? sensorsData.P : 45,
        K: sensorsData.K !== '--' ? sensorsData.K : 45,
        temperature: sensorsData.temperature !== '--' ? sensorsData.temperature : 25,
        humidity: sensorsData.humidite !== '--' ? sensorsData.humidite : 55,
        ph: sensorsData.ph !== '--' ? sensorsData.ph : 6.5,
        rainfall: sensorsData.rainfall !== '--' ? sensorsData.rainfall : 100
      });
      
      if (response.data) {
        // FORCE L'EXTRACTION DE LA CHAÎNE DE CARACTÈRES
        let finalCrop = "";
        let finalConf = 0;

        if (typeof response.data === 'string') {
          finalCrop = response.data;
        } else {
          finalCrop = response.data.prediction || response.data.culture_recommandee || "Inconnu";
          finalConf = response.data.confidence || response.data.confiance || 0;
        }

        // Si par malheur c'est encore un objet, on le transforme en texte
        if (typeof finalCrop === 'object') {
           finalCrop = finalCrop.prediction || "Plante Détectée";
        }

        setCropRecommendation(String(finalCrop));
        setMlConfidence(finalConf);
      }
    } catch (error) {
      console.error("Erreur de recommandation culture:", error);
      setCropRecommendation("Erreur Serveur");
    } finally {
      setIsLoadingCrop(false);
    }
  };

  const handleGetFertilizerRecommendation = async () => {
    setIsLoadingFertilizer(true);
    // On utilise la culture recommandée par l'IA en priorité
    const targetCrop = cropRecommendation || activeZone.activeCrop;
    
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/recommendation/fertilizer', {
        temperature: typeof sensorsData.temperature === 'number' ? sensorsData.temperature : 25,
        humidity: typeof sensorsData.humidite === 'number' ? sensorsData.humidite : 55,
        soil_type: activeZone.soilType,
        crop_type: targetCrop,
        N: sensorsData.N !== '--' ? sensorsData.N : 45,
        P: sensorsData.P !== '--' ? sensorsData.P : 43,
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

    const userText = inputMessage;
    const userMsg = { role: 'user', text: userText };
    
    // Mettre à jour les messages de la session actuelle
    const updatedSessions = sessions.map(s => {
      if (s.id === currentSessionId) {
        // Si c'est le premier message de l'utilisateur, on met à jour le titre
        const newTitle = s.messages.length === 1 ? userText.substring(0, 30) + (userText.length > 30 ? '...' : '') : s.title;
        return { ...s, title: newTitle, messages: [...s.messages, userMsg] };
      }
      return s;
    });
    
    setSessions(updatedSessions);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api/chat', { message: userText });
      const botMsg = { role: 'bot', text: response.data.response };
      
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages: [...s.messages, botMsg] } : s
      ));
    } catch (error) {
      const errorMsg = { role: 'bot', text: "Désolé, j'ai une petite panne de connexion. Réessayez ?" };
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages: [...s.messages, errorMsg] } : s
      ));
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (activeZone) {
      setSensorsData(activeZone.sensorsData);
      
      // On affiche l'état local du bouton pour cette zone
      if (activeZone.pumpState) {
        setPumpState(activeZone.pumpState);
      }
    }
  }, [activeZoneId]);

  useEffect(() => {
    const fetchSensorsData = async () => {
      // 1. Mettre à jour les zones simulées et synchroniser l'état local
      setZones(prevZones => {
        const nextZones = prevZones.map(z => {
          if (z.id === 'default') return z;
          const currentData = z.sensorsData || { humidite: 50, temperature: 25, ph: 6.5, N: 50, P: 40, K: 40 };
          
          // Utilisation de la pompe spécifique à CETTE zone pour la simulation
          const isPumpOn = z.pumpState?.isActive || false;
          const humChange = isPumpOn ? (8 + Math.random() * 4) : (-3 - Math.random() * 2);
          
          return {
            ...z,
            sensorsData: {
              ...currentData,
              humidite: Math.max(5, Math.min(95, (currentData.humidite || 50) + humChange)),
              // Variations plus visibles pour la démo
              temperature: Math.max(15, Math.min(40, (currentData.temperature || 25) + (Math.random() * 4 - 2))),
              ph: Math.max(5.5, Math.min(8.5, (currentData.ph || 6.5) + (Math.random() * 0.4 - 0.2))),
              N: Math.max(10, (currentData.N || 50) + Math.floor(Math.random() * 10 - 5)),
              P: Math.max(10, (currentData.P || 40) + Math.floor(Math.random() * 10 - 5)),
              K: Math.max(10, (currentData.K || 40) + Math.floor(Math.random() * 10 - 5)),
            }
          };
        });

        // Mise à jour immédiate de l'affichage pour la zone simulée active
        if (activeZoneId !== 'default') {
          const active = nextZones.find(z => z.id === activeZoneId);
          if (active) setSensorsData(active.sensorsData);
        }

        return nextZones;
      });

      // 2. Récupérer les données réelles pour la zone par défaut
      try {
        const [sensorsRes, pumpRes] = await Promise.all([
          axios.get('http://127.0.0.1:5000/api/sensors'),
          axios.get('http://127.0.0.1:5000/api/pump')
        ]);

        if (sensorsRes.data) {
          if (activeZoneId === 'default') {
            const cleanData = {
              humidite: sensorsRes.data.humidite,
              temperature: sensorsRes.data.temperature,
              ph: sensorsRes.data.ph || 6.5,
              N: sensorsRes.data.N || 80,
              P: sensorsRes.data.P || 40,
              K: sensorsRes.data.K || 40,
              rainfall: sensorsRes.data.rainfall || 0
            };
            setSensorsData(cleanData);
            setPumpState(pumpRes.data || pumpState);
          }
          
          setZones(prev => prev.map(z => 
            z.id === 'default' ? { ...z, sensorsData: sensorsRes.data } : z
          ));
        }
      } catch (error) {
        if (activeZoneId === 'default') {
          setSensorsData(prev => ({ ...prev, humidite: 45 }));
        }
      }
    };

    fetchSensorsData();
    const interval = setInterval(fetchSensorsData, 1000);
    return () => clearInterval(interval);
  }, [activeZoneId]);

  // Logique d'Irrigation Automatique Intelligente (Séparée pour plus de réactivité)
  useEffect(() => {
    if (pumpState.mode === 'auto') {
      const humidity = parseFloat(sensorsData.humidite);
      if (!isNaN(humidity)) {
        // --- INTELLIGENCE AGRONOMIQUE : Seuils adaptés à la culture ---
        const cropThresholds = {
          'rice': { min: 65, max: 80 },
          'riz': { min: 65, max: 80 },
          'maize': { min: 45, max: 60 },
          'maïs': { min: 45, max: 60 },
          'coffee': { min: 55, max: 75 },
          'café': { min: 55, max: 75 },
          'cotton': { min: 40, max: 55 },
          'coton': { min: 40, max: 55 },
          'wheat': { min: 42, max: 58 },
          'blé': { min: 42, max: 58 }
        };

        const activeCropKey = (activeZone.activeCrop || '').toLowerCase();
        const thresholds = cropThresholds[activeCropKey] || { min: 48, max: 55 }; // Par défaut

        if (humidity < thresholds.min && !pumpState.isActive) {
          console.log(`IA: Démarrage pour ${activeCropKey} (Humidité ${humidity}% < ${thresholds.min}%)`);
          togglePump('isActive', true);
        } else if (humidity > thresholds.max && pumpState.isActive) {
          console.log(`IA: Arrêt pour ${activeCropKey} (Humidité ${humidity}% > ${thresholds.max}%)`);
          togglePump('isActive', false);
        }
      }
    }
  }, [sensorsData.humidite, pumpState.mode, pumpState.isActive, activeZoneId, activeZone.activeCrop]);

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans overflow-hidden ${language === 'ar' ? 'font-arabic' : ''}`}>
      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                  <Settings className="text-emerald-500" />
                  {t.settings.title}
                </h3>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-8">
                {/* Dark Mode Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300">
                      {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                    </div>
                    <span className="font-bold">{t.settings.dark_mode}</span>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${darkMode ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <motion.div
                      animate={{ x: darkMode ? 24 : 0 }}
                      className="w-6 h-6 bg-white rounded-full shadow-md"
                    />
                  </button>
                </div>

                {/* Language Selector */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300">
                      <MessageCircle size={20} />
                    </div>
                    <span className="font-bold">{t.settings.language}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['fr', 'en', 'ar'].map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={`py-2 rounded-xl font-bold border-2 transition-all ${language === lang ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-100 dark:border-slate-800 hover:border-emerald-200'}`}
                      >
                        {lang.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="w-full mt-10 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black transition-transform active:scale-95"
              >
                {t.settings.close}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Mobile Toggle */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-50 bg-emerald-600 text-white p-4 rounded-full shadow-2xl"
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${language === 'ar' ? 'lg:border-l lg:border-slate-800' : 'lg:border-r lg:border-slate-800'}`}>
        <div className="p-8">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-black tracking-tighter flex items-center gap-3"
          >
            <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-500/20">
              <Cpu size={24} className="text-white" />
            </div>
            <span>AGRI<span className="text-emerald-400">NATURE</span></span>
          </motion.h1>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {[
            { id: 'dashboard', icon: Home, label: t.sidebar.dashboard },
            { id: 'zones', icon: MapPin, label: (language === 'ar' ? 'إدارة المناطق' : 'Gestion des Zones') },
            { id: 'history', icon: Activity, label: (language === 'ar' ? 'سجل التحليلات' : 'Historique Analyses') },
            { id: 'chat', icon: MessageCircle, label: (language === 'ar' ? 'خبير AgriBot' : 'AgriBot Expert') },
            { id: 'capteurs', icon: Activity, label: t.sidebar.monitor },
            { id: 'analyses', icon: Cpu, label: t.sidebar.diagnostics },
            { id: 'iot', icon: Droplets, label: t.sidebar.iot }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveView(item.id === 'chat' ? 'chat' : item.id === 'history' ? 'history' : item.id === 'zones' ? 'zones' : 'dashboard');
                if (item.id !== 'chat' && item.id !== 'history' && item.id !== 'zones' && item.id !== 'dashboard') {
                  const el = document.getElementById(item.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                (activeView === item.id || (activeView === 'dashboard' && item.id === 'dashboard')) 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} className={(activeView === item.id || (activeView === 'dashboard' && item.id === 'dashboard')) ? 'text-white' : 'group-hover:text-emerald-400'} />
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">{t.sidebar.status}</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">{t.sidebar.connected}</span>
            </div>
          </div>
          <p className="mt-6 text-[10px] text-slate-600 text-center uppercase tracking-widest font-bold">
            © 2026 EMSI INNOV • COMPETITION EDITION
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto scroll-smooth">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-8 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeView === 'chat' ? (t.sidebar.diagnostics) : 
                 activeView === 'history' ? (t.sidebar.monitor) : 
                 activeView === 'zones' ? (t.sidebar.dashboard) : 
                 t.dashboard_title}
              </h2>
              <p className="text-sm text-slate-500">
                {activeView === 'dashboard' ? `${t.dashboard_subtitle} : ${activeZone.name}` : t.dashboard_subtitle}
              </p>
            </div>

            {/* Zone Selector (Quick Switch) */}
            {activeView === 'dashboard' && (
              <div className="hidden lg:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="bg-emerald-600 text-white p-2 rounded-xl">
                  <MapPin size={16} />
                </div>
                <select
                  value={activeZoneId}
                  onChange={(e) => setActiveZoneId(e.target.value)}
                  className="bg-transparent border-none text-sm font-black text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer pr-8"
                >
                  {zones.map(z => (
                    <option key={z.id} value={z.id} className="dark:bg-slate-900">{z.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Quick Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              <Settings size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-2"></div>
            <div className="bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-100 dark:border-emerald-800">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-tighter">{t.live_monitor}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {activeView === 'dashboard' ? (
            <>
              {/* Active Zone Info Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-emerald-900 dark:bg-emerald-950 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between border border-emerald-800">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-white/10 p-2 rounded-xl"><MapPin size={20} /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{language === 'ar' ? 'المنطقة النشطة' : 'Zone Active'}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-black truncate">{activeZone.name}</h3>
                    <p className="text-[10px] font-bold text-emerald-400 mt-1">{activeZone.area} • {activeZone.soilType}</p>
                  </div>
                </div>
                <NPKCard n={sensorsData.N} p={sensorsData.P} k={sensorsData.K} t={t} />
                <SensorCard
                  icon={Droplets}
                  label={t.sensors.humidity}
                  value={sensorsData.humidite}
                  unit="%"
                  color="blue"
                  alert={sensorsData.humidite < 40 && sensorsData.humidite !== '--'}
                  t={t}
                />
                <SensorCard
                  icon={Thermometer}
                  label={t.sensors.temperature}
                  value={sensorsData.temperature}
                  unit="°C"
                  color="orange"
                  alert={sensorsData.temperature > 35 && sensorsData.temperature !== '--'}
                  t={t}
                />
                <SensorCard icon={FlaskConical} label={t.sensors.ph} value={sensorsData.ph} unit="" color="purple" t={t} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                {/* Chart Section */}
                <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 lg:col-span-2">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.charts.soil_activity}</h3>
                    <div className="flex gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-100 dark:border-slate-700">{t.charts.last_7_days}</span>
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

                    <h3 className="text-2xl font-black mb-3 tracking-tight">{t.ai_scanner.title}</h3>
                    <p className="text-emerald-100/70 text-sm mb-10 leading-relaxed max-w-[200px]">
                      {t.ai_scanner.subtitle}
                    </p>

                    <button
                      onClick={() => fileInputRef.current.click()}
                      className="w-full bg-white text-emerald-800 font-black px-8 py-4 rounded-2xl shadow-xl hover:bg-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      <Camera size={20} />
                      {t.ai_scanner.button}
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

              {/* IoT Control Section */}
              <div id="iot" className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-8">
                  <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400"><Droplets size={24} /></div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.iot_control.title}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.iot_control.mode}</p>
                      <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                        {['manuel', 'auto'].map((m) => (
                          <button
                            key={m}
                            onClick={() => togglePump('mode', m)}
                            className={`flex-1 py-3 rounded-xl font-black text-sm transition-all ${pumpState.mode === m ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-md' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                          >
                            {m === 'manuel' ? t.iot_control.manual : t.iot_control.auto}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${pumpState.isActive ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                            <Power size={20} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Statut Pompe</p>
                            <p className={`text-sm font-black ${pumpState.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                              {pumpState.isActive ? t.iot_control.pump_active : t.iot_control.pump_stopped}
                            </p>
                          </div>
                        </div>
                        {pumpState.mode === 'auto' && (
                          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-full border border-emerald-100 dark:border-emerald-800">IA ACTIVE</span>
                        )}
                      </div>

                      <button
                        disabled={pumpState.mode === 'auto'}
                        onClick={() => togglePump('isActive', !pumpState.isActive)}
                        className={`w-full py-4 rounded-2xl font-black transition-all flex items-center justify-center gap-3 ${pumpState.mode === 'auto' ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50' : pumpState.isActive ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 hover:bg-rose-100' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500'}`}
                      >
                        <Power size={20} />
                        {pumpState.isActive ? t.iot_control.stop_pump : t.iot_control.start_pump}
                      </button>
                    </div>
                  </div>

                  <div className="bg-emerald-900 dark:bg-emerald-950 p-8 rounded-[40px] text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                      <Activity size={120} />
                    </div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div>
                        <h4 className="text-xl font-black mb-2">Diagnostic Système</h4>
                        <p className="text-emerald-100/60 text-sm leading-relaxed">
                          {pumpState.mode === 'auto' ? t.iot_control.ia_managing : t.iot_control.manual_enabled}
                        </p>
                      </div>
                      <div className="mt-8 pt-8 border-t border-white/10 space-y-4">
                        <div className="flex justify-between text-xs font-bold text-emerald-400">
                          <span>Connectivité</span>
                          <span>98% Stable</span>
                        </div>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: '98%' }} className="h-full bg-emerald-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ML Assistants Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative group">
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-xl text-indigo-600 dark:text-indigo-400"><Info size={24} /></div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.ml_assistants.crop_title}</h3>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed max-w-md">{t.ml_assistants.crop_desc}</p>
                    <button onClick={handleGetCropRecommendation} disabled={isLoadingCrop} className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black hover:bg-indigo-500 transition-all flex items-center gap-3 shadow-lg shadow-indigo-600/20">
                      {isLoadingCrop ? <Loader2 className="animate-spin" size={20} /> : <Cpu size={20} />}
                      {t.ml_assistants.crop_btn}
                    </button>
                    {cropRecommendation && (
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 p-6 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/10 rounded-3xl border border-indigo-100 dark:border-indigo-800 shadow-inner">
                        <div className="flex items-center justify-between mb-4">
                           <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{t.ml_assistants.result_ia}</p>
                           {mlConfidence && (
                             <div className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1 rounded-full shadow-lg shadow-indigo-600/20">
                               <div className="w-1 h-1 rounded-full bg-white animate-pulse" />
                               <span className="text-[10px] font-black">{mlConfidence}% {language === 'ar' ? 'ثقة' : 'Confiance'}</span>
                             </div>
                           )}
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl">
                            {cropRecommendation.toLowerCase().includes('rice') || cropRecommendation.toLowerCase().includes('riz') ? '🌾' : 
                             cropRecommendation.toLowerCase().includes('maize') || cropRecommendation.toLowerCase().includes('maïs') ? '🌽' : 
                             cropRecommendation.toLowerCase().includes('coffee') || cropRecommendation.toLowerCase().includes('café') ? '☕' : '🌱'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{language === 'ar' ? 'الزراعة الموصى بها' : 'Culture recommandée'}</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white capitalize tracking-tight">{cropRecommendation}</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative group">
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400"><FlaskConical size={24} /></div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.ml_assistants.fert_title}</h3>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed max-w-md">{t.ml_assistants.fert_desc}</p>
                    <button onClick={handleGetFertilizerRecommendation} disabled={isLoadingFertilizer} className="bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black hover:bg-emerald-500 transition-all flex items-center gap-3 shadow-lg shadow-emerald-600/20">
                      {isLoadingFertilizer ? <Loader2 className="animate-spin" size={20} /> : <Activity size={20} />}
                      {t.ml_assistants.fert_btn}
                    </button>
                    {fertilizerRecommendation && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-6 glass-card rounded-3xl border-emerald-500/30">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase mb-3 glow-text">{t.ml_assistants.result_ia}</p>
                        <div className="space-y-2">
                           {Array.isArray(fertilizerRecommendation) ? fertilizerRecommendation.map((rec, i) => (
                             <div key={i} className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                               <CheckCircle2 size={16} className="text-emerald-500" />
                               <span className="text-sm font-bold">{rec}</span>
                             </div>
                           )) : <p className="text-sm font-bold">{fertilizerRecommendation}</p>}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : activeView === 'zones' ? (
            <div className="bg-white dark:bg-slate-900 rounded-[40px] p-10 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{language === 'ar' ? 'إدارة المناطق' : 'Gestion des Exploitations'}</h3>
                  <p className="text-slate-500 font-medium">{language === 'ar' ? 'أضف وتحكم في مزارعك المختلفة' : 'Ajoutez et pilotez vos différentes zones de culture.'}</p>
                </div>
                <button 
                  onClick={() => setShowAddZoneModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-3 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Plus size={20} />
                  {language === 'ar' ? 'إضافة منطقة' : 'Ajouter une Zone'}
                </button>
              </div>

              {/* Add Zone Modal */}
              <AnimatePresence>
                {showAddZoneModal && (
                  <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white dark:bg-slate-900 rounded-[40px] p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
                      <div className="mb-6 flex justify-between items-center">
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">Nouvelle Exploitation</h3>
                        <button onClick={() => setShowAddZoneModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><X size={24} /></button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase mb-2 block">Nom de la Zone</label>
                          <input 
                            type="text" 
                            placeholder="Ex: Parcelle Nord"
                            className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500"
                            value={newZoneForm.name}
                            onChange={(e) => setNewZoneForm({...newZoneForm, name: e.target.value})}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-black text-slate-400 uppercase mb-2 block">Superficie (ha)</label>
                            <input 
                              type="text" 
                              placeholder="Ex: 5"
                              className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500"
                              value={newZoneForm.area}
                              onChange={(e) => setNewZoneForm({...newZoneForm, area: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-black text-slate-400 uppercase mb-2 block">Type de Sol</label>
                            <select 
                              className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500"
                              value={newZoneForm.soilType}
                              onChange={(e) => setNewZoneForm({...newZoneForm, soilType: e.target.value})}
                            >
                              <option>Argilo-limoneux</option>
                              <option>Sableux</option>
                              <option>Calcaire</option>
                              <option>Humifère</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase mb-2 block">Culture Actuelle</label>
                          <input 
                            type="text" 
                            placeholder="Ex: Blé, Maïs..."
                            className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-emerald-500"
                            value={newZoneForm.activeCrop}
                            onChange={(e) => setNewZoneForm({...newZoneForm, activeCrop: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="mt-8 flex gap-4">
                        <button 
                          onClick={() => {
                            if (!newZoneForm.name || !newZoneForm.activeCrop) return;
                            const newZone = {
                              id: `zone-${Date.now()}`,
                              name: newZoneForm.name,
                              area: `${newZoneForm.area} ha`,
                              soilType: newZoneForm.soilType,
                              activeCrop: newZoneForm.activeCrop,
                              // Valeurs de départ aléatoires pour que chaque zone soit unique
                              sensorsData: { 
                                humidite: Math.floor(Math.random() * 40 + 30), 
                                temperature: Math.floor(Math.random() * 10 + 20), 
                                ph: parseFloat((Math.random() * 2 + 5.5).toFixed(1)), 
                                N: Math.floor(Math.random() * 60 + 40), 
                                P: Math.floor(Math.random() * 40 + 20), 
                                K: Math.floor(Math.random() * 40 + 20) 
                              },
                              pumpState: { isActive: false, mode: 'manuel' }
                            };
                            setZones([...zones, newZone]);
                            setShowAddZoneModal(false);
                            setNewZoneForm({ name: '', area: '', soilType: 'Argilo-limoneux', activeCrop: '' });
                          }}
                          className="w-full py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
                        >
                          Créer l'Exploitation
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {zones.map(zone => (
                  <div 
                    key={zone.id}
                    className={`p-6 rounded-[32px] border-2 transition-all cursor-pointer ${activeZoneId === zone.id ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-200'}`}
                    onClick={() => {
                      setActiveZoneId(zone.id);
                      setActiveView('dashboard');
                    }}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-3 rounded-2xl ${activeZoneId === zone.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                        <MapPin size={24} />
                      </div>
                      {zone.id !== 'default' && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setZones(zones.filter(z => z.id !== zone.id));
                            if (activeZoneId === zone.id) setActiveZoneId('default');
                          }}
                          className="text-slate-300 hover:text-rose-500 transition-colors"
                        >
                          <X size={20} />
                        </button>
                      )}
                    </div>
                    <h4 className="text-xl font-black text-slate-900 dark:text-white mb-1">{zone.name}</h4>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{zone.area} • {zone.soilType}</p>
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      <Activity size={16} />
                      {zone.activeCrop}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeView === 'history' ? (
            <div className="bg-white dark:bg-slate-900 rounded-[40px] p-10 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="mb-10">
                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{language === 'ar' ? 'سجل التحليلات' : 'Historique des Analyses'}</h3>
                <p className="text-slate-500 font-medium">{language === 'ar' ? 'تتبع صحة نباتاتك بمرور الوقت' : 'Retrouvez tous vos scans passés et suivez l\'évolution de vos cultures.'}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {analysisHistory.map((item) => (
                  <div key={item.id} className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all group">
                    <div className="h-40 relative">
                      <img src={item.image} alt="Scan" className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 dark:bg-slate-900/90 rounded-full text-[10px] font-black">{item.date}</div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`w-2 h-2 rounded-full ${item.result.is_healthy ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        <p className="text-xs font-black text-slate-700 dark:text-slate-200">{item.result.plante}</p>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.result.is_healthy ? 'Saine' : item.result.maladie}</p>
                      <button 
                        onClick={() => {
                          setSelectedImage(item.image);
                          setAnalysisResult(item.result);
                          setActiveView('dashboard');
                          setTimeout(() => {
                            const el = document.getElementById('analyses');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                          }, 100);
                        }}
                        className="w-full mt-4 py-2 bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-xl border border-emerald-100 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        Voir détails
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeView === 'chat' ? (
            <div className="h-full flex gap-6">
              {/* Sidebar Sessions */}
              <div className="w-72 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 flex flex-col hidden lg:flex overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={handleNewChat} className="w-full bg-emerald-600 text-white py-3 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20">
                    <Plus size={18} /> Nouvelle Discussion
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {sessions.map(s => (
                    <div 
                      key={s.id} 
                      onClick={() => setCurrentSessionId(s.id)}
                      className={`p-4 rounded-2xl cursor-pointer group relative transition-all ${currentSessionId === s.id ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      <div className="flex items-center gap-3">
                        <MessageCircle size={18} />
                        <span className="text-xs font-black truncate pr-6">{s.title}</span>
                      </div>
                      <button onClick={(e) => handleDeleteChat(s.id, e)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all p-1">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Window */}
              <div className="flex-1 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden relative">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <MessageCircle size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white">{t.chatbot.online.split(' • ')[0]}</h3>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{t.chatbot.online.split(' • ')[1]}</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-6">
                  {chatMessages.map((msg, i) => (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-4 rounded-3xl ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700'}`}>
                        <div className="prose prose-sm prose-emerald dark:prose-invert max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl rounded-tl-none border border-slate-100 dark:border-slate-700">
                        <div className="flex gap-1.5">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-6 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
                  <form onSubmit={handleSendMessage} className="relative">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder={t.chatbot.placeholder}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-6 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:text-white"
                    />
                    <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20">
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : null}

          {/* Analysis Results Display */}
          <AnimatePresence mode="wait">
            {selectedImage && analysisResult && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-slate-900 rounded-[40px] p-10 shadow-2xl border border-slate-200 dark:border-slate-800 relative overflow-hidden"
              >
                <div className="flex flex-col lg:flex-row gap-12">
                  {/* Image Preview with Scanning Animation */}
                  <div className="w-full lg:w-[400px] relative">
                    <div className="rounded-[32px] overflow-hidden border-8 border-slate-100 dark:border-slate-800 shadow-inner h-[400px] bg-slate-50 dark:bg-slate-800 relative group">
                      <img src={selectedImage} alt="Analyse" className="w-full h-full object-cover" />
                      {isAnalyzing && (
                        <>
                          <motion.div initial={{ top: '0%' }} animate={{ top: '100%' }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20" />
                          <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[2px] z-10 animate-pulse"></div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-8">
                      <div>
                        <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border-2 mb-4 ${analysisResult.is_healthy ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                          {analysisResult.is_healthy ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                          {analysisResult.plante} • {analysisResult.is_healthy ? (language === 'ar' ? 'سليم' : 'Saine') : (language === 'ar' ? 'مريض' : 'Malade')}
                        </span>
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">
                          {analysisResult.is_healthy ? (language === 'ar' ? `ورقة ${analysisResult.plante} سليمة` : `Feuille de ${analysisResult.plante} saine`) : analysisResult.maladie}
                        </h3>
                        {analysisResult.score_confiance < 50 && (
                          <div className="mt-4 p-3 bg-amber-50 border-l-4 border-amber-400 text-amber-800 text-sm flex gap-3">
                            <AlertTriangle className="shrink-0" size={18} />
                            <p><strong>Diagnostic incertain ({analysisResult.score_confiance}%)</strong> : La qualité de l'image ou l'espèce de la plante pourrait ne pas être optimale.</p>
                          </div>
                        )}
                      </div>
                      <div className="relative w-28 h-28 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-full border-4 border-white dark:border-slate-700 shadow-xl">
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200 dark:text-slate-700" />
                          <motion.circle initial={{ strokeDasharray: "0 251" }} animate={{ strokeDasharray: `${(analysisResult.score_confiance / 100) * 251} 251` }} transition={{ duration: 1.5, ease: "easeOut" }} cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className={analysisResult.score_confiance > 80 ? "text-emerald-500" : "text-amber-500"} />
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-xl font-black text-slate-800 dark:text-white">{analysisResult.score_confiance}%</span>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">Indice IA</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[28px] border border-slate-100 dark:border-slate-700 flex flex-col">
                        <h4 className="flex items-center gap-2 font-black text-slate-800 dark:text-slate-200 mb-4 uppercase text-xs tracking-widest"><Info size={16} className="text-emerald-500" /> Description</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{analysisResult.description}</p>
                      </div>
                      <div className="bg-emerald-900 dark:bg-emerald-950 p-6 rounded-[28px] text-white flex flex-col shadow-xl">
                        <h4 className="flex items-center gap-2 font-black text-emerald-400 mb-4 uppercase text-xs tracking-widest"><Activity size={16} /> Protocole</h4>
                        <ul className="space-y-3 flex-1">
                          {analysisResult.solutions && analysisResult.solutions.map((sol, i) => (
                            <li key={i} className="text-sm font-medium flex items-start gap-3">
                              <div className="mt-1 bg-emerald-400 p-0.5 rounded-full"><ChevronRight size={12} className="text-emerald-900" /></div>
                              {sol}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-6 flex gap-2">
                          <button onClick={handleDownloadPDF} className="flex-1 bg-white/10 hover:bg-white/20 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"><Download size={14} /> PDF</button>
                          <button onClick={handleShare} className="flex-1 bg-emerald-500 hover:bg-emerald-400 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"><Share2 size={14} /> Partager</button>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { setSelectedImage(null); setAnalysisResult(null); }} className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={24} /></button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Crop Modal */}
      <AnimatePresence>
        {showCropModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white dark:bg-slate-900 rounded-[40px] p-8 max-w-4xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
              <div className="mb-8 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">{t.crop_modal.title}</h3>
                  <p className="text-slate-500">{t.crop_modal.subtitle}</p>
                </div>
                <button onClick={() => setShowCropModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><X size={24} /></button>
              </div>
              <div className="max-h-[500px] overflow-hidden rounded-[32px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <ReactCrop crop={crop} onChange={c => setCrop(c)} onComplete={c => setCompletedCrop(c)} aspect={1}>
                  <img ref={imgRef} src={imageToCrop} onLoad={onImageLoad} alt="Crop" className="max-h-[500px] w-auto" />
                </ReactCrop>
              </div>
              <div className="mt-8 flex gap-4">
                <button onClick={() => setShowCropModal(false)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-2xl">{t.crop_modal.cancel}</button>
                <button onClick={handleCropComplete} className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-lg shadow-emerald-600/20">{t.crop_modal.validate}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Composants Réutilisables ---
function SensorCard({ icon: Icon, label, value, unit, color, alert, t }) {
  const colors = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    orange: 'text-orange-600 bg-orange-50 border-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
    purple: 'text-purple-600 bg-purple-50 border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800',
  };

  return (
    <motion.div whileHover={{ y: -5 }} className={`glass-card glass-card-hover rounded-3xl p-6 relative overflow-hidden group`}>
      {alert && <div className="absolute top-0 right-0 p-2"><div className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></div></div>}
      <div className={`p-3 rounded-2xl w-fit mb-4 ${colors[color]} shadow-lg shadow-current/10`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <div className="flex items-end gap-1">
          <span className="text-2xl font-black text-slate-900 dark:text-white glow-text">
            {typeof value === 'number' ? value.toFixed(1) : value}
          </span>
          <span className="text-sm font-bold text-slate-400 mb-1">{unit}</span>
        </div>
      </div>
      {alert && <p className="mt-3 text-[10px] font-black text-rose-500 uppercase flex items-center gap-1"><AlertTriangle size={12} /> {t?.sensors?.alert || 'Seuil Critique'}</p>}
    </motion.div>
  );
}

function NPKCard({ n, p, k, t }) {
  return (
    <motion.div whileHover={{ y: -5 }} className="glass-card glass-card-hover rounded-3xl p-6 relative overflow-hidden group">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
         <FlaskConical size={14} className="text-emerald-500" />
         {t.sensors.npk}
      </p>
      <div className="flex justify-between items-end h-24">
        {[
          { label: 'N', value: n, color: 'bg-indigo-500', glow: 'shadow-indigo-500/50' },
          { label: 'P', value: p, color: 'bg-emerald-500', glow: 'shadow-emerald-500/50' },
          { label: 'K', value: k, color: 'bg-amber-500', glow: 'shadow-amber-500/50' }
        ].map((nut, i) => (
          <div key={i} className="flex flex-col items-center gap-2 h-full justify-end">
            <div className="relative w-8 bg-slate-100 dark:bg-slate-800 rounded-full h-16 overflow-hidden">
               <motion.div 
                 initial={{ height: 0 }}
                 animate={{ height: `${Math.min(100, nut.value)}%` }}
                 className={`absolute bottom-0 w-full ${nut.color} shadow-[0_0_10px_rgba(0,0,0,0.2)] ${nut.glow} transition-all duration-1000`}
               />
            </div>
            <span className="text-[10px] font-black text-slate-500">{nut.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default App;
